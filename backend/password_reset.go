package main

import (
	"encoding/json"
	"errors"
	"net/http"
	"net/mail"
	"strings"
	"context"
	"log"
	"time"

	"github.com/TonyZy-Z/teamFinder/backend/internal/passwordreset"
)

// Describe the reset-code request body
type passwordResetRequest struct {
	Email string `json:"email"`
}

type passwordResetVerifyRequest struct {
	ChallengeID string `json:"challenge_id"`
	Code string `json:"code"`
}

// Client's input for passwordreset after vericiation code is confirmed valid
type passwordResetCompleteRequest struct {
	ResetToken string `json:"reset_token"`
	NewPassword string `json:"new_password"`
}

// Handle client's request to send passwordreset email to associated email
func newPasswordResetRequestHandler(
	service *passwordreset.Service,
) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		r.Body = http.MaxBytesReader(w, r.Body, 4096)
		defer r.Body.Close()

		var input passwordResetRequest
		decoder := json.NewDecoder(r.Body)
		decoder.DisallowUnknownFields()

		if err := decoder.Decode(&input); err != nil {
			http.Error(w, "Invalid reset request",
				http.StatusBadRequest)
				return
		}

		// Email validation and service invocation will go here
		input.Email = strings.ToLower(strings.TrimSpace(input.Email))
		if input.Email == "" {
			http.Error(w, "Email is required", http.StatusBadRequest)
			return
		}

		address, err := mail.ParseAddress(input.Email)
		if err != nil || address.Address != input.Email {
			http.Error(w, "Invalid email address", http.StatusBadRequest)
			return
		}
		
		ctx, cancel := context.WithTimeout(r.Context(), 20*time.Second)
		defer cancel()

		result, err := service.RequestCode(ctx, input.Email)
		if err != nil {
			log.Printf("Password reset request failed: %v", err)

			if result.ChallengeID == "" {
				http.Error(
					w,
					"Unable to process reset request",
					http.StatusInternalServerError,
				)
				return
			}
		}
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "no-store")
		w.WriteHeader(http.StatusAccepted)

		if err := json.NewEncoder(w).Encode(map[string]string{
			"challenge_id": result.ChallengeID,
			"message": "If an account exists for this email, a reset code will be sent",
		}); err != nil {
			log.Printf("Password reset response failed: %v", err)
		}
	}
}

// Handle client's request to verify the code they received from the inital passwordreset email
func newPasswordResetVerifyHandler(
	service *passwordreset.Service,
) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		r.Body = http.MaxBytesReader(w, r.Body, 4096)
		defer r.Body.Close()

		var input passwordResetVerifyRequest
		decoder := json.NewDecoder(r.Body)
		decoder.DisallowUnknownFields()

		if err := decoder.Decode(&input); err != nil {
			http.Error(
				w,
				"invalid verification request",
				http.StatusBadRequest,
			)
			return
		}

		// Normalize input
		input.ChallengeID = strings.TrimSpace(input.ChallengeID)
		input.Code = strings.TrimSpace(input.Code)

		// Input validation 
		if input.ChallengeID == "" {
			http.Error(w, "Challenge ID is required", http.StatusBadRequest)
			return
		}

		if len(input.Code) != 6 {
			http.Error(w, "Code must contain six digits", http.StatusBadRequest)
			return
		}

		for _, digit := range input.Code {
			if digit < '0' || digit > '9' {
				http.Error(w, "Code must contain six digits", http.StatusBadRequest)
				return
			}
		}

		// service call
		ctx, cancel := context.WithTimeout(r.Context(), 10*time.Second)
		defer cancel()
		
		result, err := service.VerifyCode(
			ctx,
			input.ChallengeID,
			input.Code,
		)

		if errors.Is(err, passwordreset.ErrInvalidChallenge) {
			http.Error(
				w,
				"Invalid or expired reset code",
				http.StatusBadRequest,
			)
			return
		}
		if err != nil {
			log.Printf("Password reset verification failed: %v", err)
			http.Error(
				w,
				"Unable to verify reset code",
				http.StatusInternalServerError,
			)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "no-store")

		if err := json.NewEncoder(w).Encode(map[string]string{
			"reset_token": result.ResetToken,
		}); err != nil {
				log.Printf("Password reset verification response failed: %v", err)
		}
	}
}

// Handler for client's request to reset password with reset token and new password
func newPasswordResetCompleteHandler(
	service *passwordreset.Service,
) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		r.Body = http.MaxBytesReader(w, r.Body, 4096)
		defer r.Body.Close()

		var input passwordResetCompleteRequest
		decoder := json.NewDecoder(r.Body)
		decoder.DisallowUnknownFields()

		if err := decoder.Decode(&input); err != nil {
			http.Error(
				w,
				"Invalid password reset request",
				http.StatusBadRequest,
			)
			return
		}

		// Call Redeem and translate its result into an HTTP response
		w.Header().Set("Cache-Control", "no-store")

		ctx, cancel := context.WithTimeout(r.Context(), 10*time.Second)
		defer cancel()

		err := service.Redeem(ctx, input.ResetToken, input.NewPassword)

		if errors.Is(err, passwordreset.ErrInvalidPassword) {
			http.Error(
				w,
				"Password must be 8–14 characters",
				http.StatusBadRequest,
			)
			return
		}
		if errors.Is(err, passwordreset.ErrInvalidResetToken) {
			http.Error(
				w,
				"Invalid or expired reset token",
				http.StatusBadRequest,
			)
			return
		}
		if err != nil {
			log.Printf("Password reset completion failed: %v", err)
			http.Error(
				w,
				"Unable to reset password",
				http.StatusInternalServerError,
			)
			return
		}

		w.WriteHeader(http.StatusNoContent)

	}
}