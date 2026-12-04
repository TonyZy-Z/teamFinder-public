package passwordreset

import (
	"crypto/rand"
	"fmt"
	"math/big"
)

// Generate returns a cryptographically random six digit code
func GenerateCode() (string, error) {
	number, err := rand.Int(rand.Reader, big.NewInt(1_000_000))
	if err != nil {
		return "", err
	}

	return fmt.Sprintf("%06d", number.Int64()), nil
}