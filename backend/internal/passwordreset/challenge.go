package passwordreset

import "github.com/google/uuid"

// Contains generated values before storage and email delivery
type NewChallenge struct {
	ID	string
	Code string
	Verifier []byte
}

// Creates values for storage and email delivery
func GenerateChallenge(secret []byte) (NewChallenge, error) {
	id, err := uuid.NewRandom()
	if err != nil {
		return NewChallenge{}, err
	}

	code, err := GenerateCode()
	if err != nil {
		return NewChallenge{}, err
	}

	challengeID := id.String()

	return NewChallenge{
		ID:	challengeID,
		Code: code,
		Verifier: CodeVerifier(secret, challengeID, code),
	}, nil
}