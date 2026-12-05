/**
The app submits its reset token and a new password. 
The backend must update the password and mark the grant used in one transaction,
so either both changes succeed or neither does
**/

package passwordreset

import (
	"context"
	"errors"
	"unicode/utf8"
	"crypto/sha256"
	"encoding/hex"
	"time"
	"github.com/jackc/pgx/v5"
	"github.com/alexedwards/argon2id"
)

var ErrInvalidResetToken = errors.New("invalid or expired reset token")

var ErrInvalidPassword = errors.New("password must be 8–14 characters")

func (s *Service) Redeem(
	ctx context.Context,
	resetToken string,
	newPassword string,
) error {
	// password validation
	passwordLength := utf8.RuneCountInString(newPassword)
	if passwordLength < 8 || passwordLength > 14 {
		return ErrInvalidPassword
	}

	// Token validation
	if len(resetToken) != 64 {
		return ErrInvalidResetToken
	}

	if _, err := hex.DecodeString(resetToken); err != nil {
		return ErrInvalidResetToken
	}

	tokenHash := sha256.Sum256([]byte(resetToken))

	// Transaction Begin
	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return err
	}

	defer func() {
		cleanupCtx, cancel := context.WithTimeout(
			context.Background(),
			5*time.Second,
		)
		defer cancel()
		_ = tx.Rollback(cleanupCtx)
	}()
	
	// User lock and grant validation
	var userID int64

	err = tx.QueryRow(
		ctx,
		`SELECT u.id
		FROM users AS u
		JOIN password_reset_challenges AS c ON c.user_id = u.id
		JOIN password_reset_grants AS g ON g.challenge_id = c.id
		WHERE g.token_hash = $1
		FOR UPDATE OF u`,
		tokenHash[:],
	).Scan(&userID)

	if errors.Is(err, pgx.ErrNoRows) {
		return ErrInvalidResetToken
	}
	if err != nil {
		return err
	}

	// Lock the challenge and grant, then check their state
	// We reject the grant if its challenge was never verified, its challenge was invalidated, or the grant wsa already used.
	var verified, invalidated, used bool

	err = tx.QueryRow(
		ctx,
		`SELECT
			c.verified_at IS NOT NULL,
			c.invalidated_at IS NOT NULL,
			g.used_at IS NOT NULL
		FROM password_reset_grants AS g
		JOIN password_reset_challenges AS c ON c.id = g.challenge_id
		WHERE g.token_hash = $1 AND c.user_id = $2
		FOR UPDATE OF c, g`,
		tokenHash[:],
		userID,
	).Scan(&verified, &invalidated, &used)

	if errors.Is(err, pgx.ErrNoRows) {
		return ErrInvalidResetToken
	}
	if err != nil {
		return err
	}

	if !verified || invalidated || used {
		return ErrInvalidResetToken
	}

	// Then check whether the grant has expired
	var expired bool

	err = tx.QueryRow(
		ctx,
		`SELECT expires_at <= clock_timestamp()
		FROM password_reset_grants
		WHERE token_hash = $1`,
		tokenHash[:],
	).Scan(&expired)
	if err != nil {
		return err
	}

	if expired {
		return ErrInvalidResetToken
	}

	// Hash the new password using the same Argon2id setting as signup.
	// Only the hash will be stored in users
	passwordHash, err := argon2id.CreateHash(
		newPassword,
		argon2id.DefaultParams,
	)
	if err != nil {
		return err
	}

	// Update password and mark the grant used within the same transaction
	// If either update fails, deferred rollback attempts to undo both
	// If commit succeeds, the new password and the grant's used status are saved together
	_, err = tx.Exec(
		ctx,
		`UPDATE users
		SET password_hash = $1
		WHERE id = $2`,
		passwordHash,
		userID,
	)
	if err != nil {
		return err
	}

	_, err = tx.Exec(
		ctx,
		`UPDATE password_reset_grants
		SET used_at = clock_timestamp()
		WHERE token_hash = $1`,
		tokenHash[:],
	)
	if err != nil {
		return err
	}

	return tx.Commit(ctx)

}
