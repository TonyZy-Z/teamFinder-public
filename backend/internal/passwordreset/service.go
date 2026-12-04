package passwordreset

import (
	"context"
	"errors"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// Coordinates the password-reset workflow
type Service struct {
	pool	*pgxpool.Pool
	secret	[]byte
	sender	CodeSender
}

// Identify the reset attempt without exposing its code
type RequestResult struct {
	ChallengeID string
}

// Create a reset workflow using supplied dependencies
func NewService(
	pool *pgxpool.Pool,
	secret []byte,
	sender CodeSender,
) *Service {
	return &Service{
		pool: pool,
		secret: secret,
		sender: sender,
	}
}

// It coordinates helpers we've already built
func (s *Service) RequestCode(
	ctx context.Context,
	email string,
) (RequestResult, error) {
	challenge, err := GenerateChallenge(s.secret)
	if err != nil {
		return RequestResult{}, err
	}

	result := RequestResult{ChallengeID: challenge.ID}
	normalizedEmail := strings.ToLower(strings.TrimSpace(email))

	userID, err := FindUserIDByEmail(ctx, s.pool, normalizedEmail)
	if errors.Is(err, pgx.ErrNoRows) {
		return result, nil
	}
	if err != nil {
		return RequestResult{}, err
	}

	err = StoreChallenge(ctx, s.pool, ChallengeRecord{
		ID: challenge.ID,
		UserID: userID,
		Verifier: challenge.Verifier,
		ExpiresAt: time.Now().Add(10 * time.Minute),
	})
	if err != nil {
		return RequestResult{}, err
	}

	err = s.sender.SendResetCode(ctx, normalizedEmail, challenge.Code)
	if err != nil {
		return result, err
	}

	return result, nil
}