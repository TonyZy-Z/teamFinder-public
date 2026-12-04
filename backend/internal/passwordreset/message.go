package passwordreset

import (
	"fmt"
	"net/mail"
)

// reset email construction 

// Formats a plain-text reset email
func BuildResetMessage(from, to, code string) ([]byte, error) {
	sender, err := mail.ParseAddress(from)
	if err != nil {
		return nil, err
	}

	recipient, err := mail.ParseAddress(to)
	if err != nil {
		return nil, err
	}

	message := fmt.Sprintf(
		"From: %s\r\n"+
			"To: %s\r\n"+
			"Subject: Your teamFinder password reset code\r\n"+
			"Content-Type: text/plain; charset=UTF-8\r\n"+
			"\r\n"+
			"Your password reset code is: %s\r\n"+
			"This code expires in 10 minutes\r\n",
		sender.Address,
		recipient.Address,
		code,
	)

	return []byte(message), nil
}