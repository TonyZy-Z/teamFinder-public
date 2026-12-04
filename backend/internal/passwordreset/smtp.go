package passwordreset

import (
	"context"
	"net"
	"net/smtp"
	"net/mail"
	"time"
)

// The local SMTP sender that implements CodeSender

// SMTPSender delivers reset emails through an SMTP server
type SMTPSender struct {
	address string
	from string
}

func NewSMTPSender(address string, from string) *SMTPSender {
	return &SMTPSender{
		address: address,
		from: from,
	}
}

// Opens a TCP connection to the configured SMTP server
func (s *SMTPSender) connect(ctx context.Context) (net.Conn, error) {
	dialer := net.Dialer{
		Timeout: 5 * time.Second,
	}

	return dialer.DialContext(ctx, "tcp", s.address)
}

func (s *SMTPSender) SendResetCode(
	ctx context.Context,
	email string,
	code string,
) error {
	// Specify the SMTP sender and recipient
	sender, err := mail.ParseAddress(s.from)
	if err != nil {
		return err
	}

	recipient, err := mail.ParseAddress(email)
	if err != nil {
		return err
	}

	// Establish TCP connection with 10 seconds lifecycle after the establishment
	conn, err := s.connect(ctx)
	if err != nil {
		return err
	}
	defer conn.Close()

	deadline := time.Now().Add(10 * time.Second)
	if requestDeadline, ok := ctx.Deadline(); ok &&
		requestDeadline.Before(deadline) {
			deadline = requestDeadline
		}
	if err := conn.SetDeadline(deadline); err != nil {
		return err
	}

	stop := context.AfterFunc(ctx, func() {
		_ = conn.Close()
	})
	defer stop()

	// Initialize an SMTP client over the existing TCP connection
	host, _, err := net.SplitHostPort(s.address)
	if err != nil {
		return err
	}

	client, err := smtp.NewClient(conn, host)
	if err != nil {
		return err
	}
	defer client.Close()

	if err := client.Mail(sender.Address); err != nil {
		return err
	}

	if err := client.Rcpt(recipient.Address); err != nil {
		return err
	}

	// Message construction and SMTP submission go here
	message, err := BuildResetMessage(
		sender.Address,
		recipient.Address,
		code,
	)
	if err != nil {
		return err
	}

	// Ask the SMTP server to accept message content
	writer, err := client.Data()
	if err != nil {
		return err
	}
	
	// Send those bytes
	if _, err := writer.Write(message); err != nil {
		return err
	}

	// Finish the message and checks the server's acceptance response
	if err := writer.Close(); err != nil {
		return err
	}

	// End SMTP conversation
	_ = client.Quit()
 	return nil
}