package passwordreset

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
)

// Returns a readable token and its storage hash
func GenerateResetToken() (string, []byte, error) {
	raw := make([]byte, 32)
	if _, err := rand.Read(raw); err != nil {
		return "", nil, err
	}

	token := hex.EncodeToString(raw)
	tokenHash := sha256.Sum256([]byte(token))

	return token, tokenHash[:], nil
}