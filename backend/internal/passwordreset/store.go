package passwordreset

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

// Contains only the values persisted for a new challenge
type ChallengeRecord struct {
	ID	string
	UserID int64
	Verifier []byte
	ExpiresAt time.Time
}

// Storage transaction function that performs the lock, invalidation, and insert together
func StoreChallenge(
	ctx context.Context,
	pool *pgxpool.Pool,
	record ChallengeRecord,
) error {
	tx, err := pool.Begin(ctx)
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

	// User row lock
	var lockedUserID int64
	err = tx.QueryRow(
		ctx,
		`SELECT id FROM users WHERE id = $1 FOR UPDATE`,
		record.UserID,
	).Scan(&lockedUserID)
	if err != nil {
		return err
	}
	// Previous challenge invalidaiton 
	_, err = tx.Exec(
		ctx,
		`UPDATE password_reset_challenges
		 SET invalidated_at = CURRENT_TIMESTAMP
		 WHERE user_id = $1 AND invalidated_at IS NULL`,
		 record.UserID,
	)
	if err != nil {
		return err
	}
	// New challenge insertion
	_, err = tx.Exec(
		ctx,
		`INSERT INTO password_reset_challenges (
		id, user_id, code_verifier, expires_at) VALUES ($1, $2, $3, $4)`,
		record.ID,
		record.UserID,
		record.Verifier,
		record.ExpiresAt,
	)
	if err != nil {
		return err
	}

	return tx.Commit(ctx)
}