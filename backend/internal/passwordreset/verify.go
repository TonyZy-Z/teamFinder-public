package passwordreset

import (
    "context"
    "errors"
    "time"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

const maxFailedAttempts = 5

var ErrInvalidChallenge = errors.New("invalid or expired reset code")

// Only successful verification returns a readable reset token
type VerificationResult struct {
	ResetToken string
}

func (s *Service) VerifyCode(
	ctx context.Context,
	challengeID string,
	code string,
) (VerificationResult, error) {
	// Normalize challengeID as a UUID
	id, err := uuid.Parse(challengeID)
	if err != nil {
		return VerificationResult{}, ErrInvalidChallenge
	}
	challengeID = id.String()
	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return VerificationResult{}, err
	}

	defer func() {
		cleanupCtx, cancel := context.WithTimeout(
			context.Background(),
			5*time.Second,
		)
		defer cancel()

		_ = tx.Rollback(cleanupCtx)
	}()

	// User lock, challenge checks, and grant issuance go here
	var userID int64

	// Acquire lock on the selected user row for this transaction
	err = tx.QueryRow(
		ctx,
		`SELECT u.id
		 FROM users AS u
		 JOIN password_reset_challenges AS c ON c.user_id = u.id
		 WHERE c.id = $1
		 FOR UPDATE of u`,
		challengeID,
	).Scan(&userID)
	if errors.Is(err, pgx.ErrNoRows) {
		return VerificationResult{}, ErrInvalidChallenge
	}
	if err != nil {
		return VerificationResult{}, err
	}

	// Challenge-state query
	var storedVerifier []byte
	var failedAttempts int
	var verified, invalidated bool

	err = tx.QueryRow(
		ctx,
		`SELECT code_verifier, failed_attempts,
				verified_at IS NOT NULL,
				invalidated_at IS NOT NULL
		 FROM password_reset_challenges
		 WHERE id = $1 AND user_id = $2
		 FOR UPDATE`,
		challengeID,
		userID,
	).Scan(
		&storedVerifier,
		&failedAttempts,
		&verified,
		&invalidated,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return VerificationResult{}, ErrInvalidChallenge
	}
	if err != nil {
		return VerificationResult{}, err
	}

	if verified || invalidated || failedAttempts >= maxFailedAttempts {
		return VerificationResult{}, ErrInvalidChallenge
	}


	// Eligibility checks
	var expired bool

	err = tx.QueryRow(
		ctx,
		`SELECT expires_at <= clock_timestamp()
		 FROM password_reset_challenges
		 WHERE id = $1`,
		challengeID,
	).Scan(&expired)
	if err != nil {
		return VerificationResult{}, err
	}

	if expired {
		return VerificationResult{}, ErrInvalidChallenge
	}

	// Wrong code branch: increment failed_attempts
	if !CodeMatches(s.secret, challengeID, code, storedVerifier) {
		_, err = tx.Exec(
			ctx,
			`UPDATE password_reset_challenges
			 SET failed_attempts = failed_attempts + 1
			 WHERE id = $1`,
			challengeID,
		)
		if err != nil {
			return VerificationResult{}, err
		}
		if err := tx.Commit(ctx); err != nil {
			return VerificationResult{}, err
		}

		return VerificationResult{}, ErrInvalidChallenge
	}

	// Success path
	token, tokenHash, err := GenerateResetToken()
	if err != nil {
		return VerificationResult{}, err
	}

	_, err = tx.Exec(
		ctx,
		`UPDATE password_reset_challenges
		SET verified_at = clock_timestamp()
		WHERE id = $1`,
		challengeID,
	)
	if err != nil {
		return VerificationResult{}, err
	}

	_, err = tx.Exec(
		ctx,
		`INSERT INTO password_reset_grants (
			token_hash, challenge_id, expires_at
		) VALUES ($1, $2, clock_timestamp() + INTERVAL '10 minutes')`,
		tokenHash,
		challengeID,
	)
	if err != nil {
		return VerificationResult{}, err
	}

	if err := tx.Commit(ctx); err != nil {
		return VerificationResult{}, err
	}

	return VerificationResult{ResetToken: token}, nil

}