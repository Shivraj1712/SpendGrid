// Package auth handles JWT issuance/verification and password hashing for SpendGrid.
package auth

import (
	"time"

	"github.com/gofiber/fiber/v3"
	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

// TokenInterface abstracts JWT generation and validation for SpendGrid auth services and middleware.
type TokenInterface interface {
	GenerateToken(userID uuid.UUID, isRefresh bool) (string, error)
	VerifyToken(tokenStr string, isRefresh bool) (uuid.UUID, error)
}

type tokenProvider struct {
	AccessSecret  string
	RefreshSecret string
}

func NewtokenProvider(accessSecret, refreshSecret string) TokenInterface {
	return &tokenProvider{
		AccessSecret:  accessSecret,
		RefreshSecret: refreshSecret,
	}
}

// GenerateToken signs either a short-lived access token (15m) or a refresh token (72h).
func (r *tokenProvider) GenerateToken(userID uuid.UUID, isRefresh bool) (string, error) {
	expiryTime := 15 * time.Minute
	if isRefresh {
		expiryTime = 72 * time.Hour
	}

	claims := jwt.MapClaims{
		"sub": userID.String(),
		"exp": time.Now().Add(expiryTime).Unix(),
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	if isRefresh {
		return token.SignedString([]byte(r.RefreshSecret))
	} else {
		return token.SignedString([]byte(r.AccessSecret))
	}
}

// VerifyToken validates the token signature and returns the subject user UUID.
func (r *tokenProvider) VerifyToken(tokenStr string, isRefresh bool) (uuid.UUID, error) {
	claims := jwt.MapClaims{}
	token, err := jwt.ParseWithClaims(tokenStr, claims, func(t *jwt.Token) (interface{}, error) {
		// Reject unexpected signing algorithms to guard against alg-confusion attacks.
		if _, check := t.Method.(*jwt.SigningMethodHMAC); !check {
			return nil, fiber.ErrUnavailableForLegalReasons
		}
		if isRefresh {
			return []byte(r.RefreshSecret), nil
		} else {
			return []byte(r.AccessSecret), nil
		}
	})
	if err != nil || !token.Valid {
		return uuid.Nil, fiber.ErrUnauthorized
	}

	userIDStr, Ok := claims["sub"].(string)
	if !Ok {
		return uuid.Nil, fiber.ErrUnauthorized
	}

	userID, err := uuid.Parse(userIDStr)
	if err != nil {
		return uuid.Nil, fiber.ErrUnauthorized
	}
	return userID, nil
}
