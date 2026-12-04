package passwordreset

import (
	"crypto/hmac"
	"crypto/sha256"
)

// CodeVerifier calculates the verifier for one challenge and code
func CodeVerifier(secret []byte, challengeID string, code string) []byte {
	mac := hmac.New(sha256.New, secret)
	mac.Write([]byte("password-reset:" + challengeID + ":" + code))

	return mac.Sum(nil)
}

// CodeMatches checks a submitted code against the stored verifier
func CodeMatches(
	secret []byte,
	challengeID string,
	code string,
	storedVerifier []byte,
) bool {
	candidate := CodeVerifier(secret, challengeID, code)
	return hmac.Equal(candidate, storedVerifier)
}