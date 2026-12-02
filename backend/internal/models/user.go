// Package models defines SpendGrid's domain structs and response aggregates.
package models

import (
	"time"

	"github.com/google/uuid"
)

// User maps to a row in the "users" table; PasswordHash is excluded from JSON serialization.
type User struct {
	ID           uuid.UUID  `json:"user_id"`
	Name         string     `json:"name"`
	Email        string     `json:"email"`
	PasswordHash string     `json:"-"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    *time.Time `json:"updated_at"`
}

func NewUser(name, email, password string) User {
	return User{
		ID:           uuid.New(),
		Name:         name,
		Email:        email,
		PasswordHash: password,
		CreatedAt:    time.Now(),
		UpdatedAt:    nil,
	}
}
