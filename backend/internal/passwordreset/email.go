package passwordreset

import (
	"context"
)

// Delivers a password-reset code to an email address
type CodeSender interface {
	SendResetCode(
		ctx context.Context,
		email string,
		code string,
	) error
}