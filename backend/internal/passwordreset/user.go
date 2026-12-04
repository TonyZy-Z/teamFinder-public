package passwordreset

import (
	"context"
	"strings"

	"github.com/jackc/pgx/v5/pgxpool"
)

// Looks up an account using normalized email
func FindUserIDByEmail(
	ctx context.Context,
	pool *pgxpool.Pool,
	email string,
) (int64, error) {
	normalizedEmail := strings.ToLower(strings.TrimSpace(email))

	var userID int64
	err := pool.QueryRow(
		ctx,
		`SELECT id FROM users WHERE email = $1`,
		normalizedEmail,
	).Scan(&userID)
	if err != nil {
		return 0, err
	}
	
	return userID, nil
}