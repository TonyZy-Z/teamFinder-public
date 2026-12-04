package passwordreset

import (
	"bytes"
	"encoding/hex"
	"testing"
)

func TestCodeVerifier(t *testing.T) {
	secret := []byte("test-only-reset-secret")
	baseline := CodeVerifier(secret, "challenge-A", "000731")

	t.Run("same inputs produce matching verifiers", func(t *testing.T) {
		if !bytes.Equal(baseline, CodeVerifier(secret, "challenge-A", "000731")) {
			t.Fatal("identical inputs produced different verifiers")
		}
	})
	t.Run("changed code changes verifier", func(t *testing.T) {
		if bytes.Equal(baseline, CodeVerifier(secret, "challenge-A", "000732")) {
			t.Fatal("changed code produced the same verifier")
		}
	})
	t.Run("changed challenge ID changes verifier", func(t *testing.T) {
		if bytes.Equal(baseline, CodeVerifier(secret, "challenge-B", "000731")) {
			t.Fatal("changed challenge ID produced the same verifier")
		}
	})
	t.Run("changed secret changes verifier", func(t *testing.T) {
		if bytes.Equal(baseline, CodeVerifier([]byte("different-test-secret"), "challenge-A", "000731")) {
			t.Fatal("changed secret produced the same verifier")
		}
	})
	t.Run("output is 32 bytes", func(t *testing.T) {
		if len(baseline) != 32 {
			t.Fatalf("got %d bytes, want 32", len(baseline))
		}
	})
	t.Run("matches independent Python HMAC reference", func(t *testing.T) {
		const expected = "a316873016349e78860c21ebfca84d583b733e7f7f729805b2370439ceaf1a8f"
		if hex.EncodeToString(baseline) != expected {
			t.Fatal("verifier differs from independent reference")
		}
	})
}
