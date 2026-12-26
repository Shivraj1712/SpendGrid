// Package repository implements PostgreSQL persistence for SpendGrid users and expenses.
package repository

import (
	"context"
	"testing"

	"github.com/gofiber/fiber/v3"
	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestNewUserRepository(t *testing.T) {
	repo := NewUserRepository(nil)
	require.NotNil(t, repo)
}

func Test_userRepoHandler_CreateUser(t *testing.T) {
	t.Skip("requires live PostgreSQL pool; covered by repository integration tests")
}

func Test_userRepoHandler_GetUserByEmail(t *testing.T) {
	t.Skip("requires live PostgreSQL pool; covered by repository integration tests")
}

func Test_userRepoHandler_GetUserByID(t *testing.T) {
	t.Skip("requires live PostgreSQL pool; covered by repository integration tests")
}

func Test_userRepoHandler_UpdateUserDetails(t *testing.T) {
	t.Run("returns ErrBadRequest when both name and email are nil", func(t *testing.T) {
		repo := &userRepoHandler{db: nil}
		got, err := repo.UpdateUserDetails(context.Background(), uuid.New(), nil, nil)
		require.ErrorIs(t, err, fiber.ErrBadRequest)
		assert.Equal(t, uuid.Nil, got.ID)
	})
}

func Test_userRepoHandler_UpdateUserPassword(t *testing.T) {
	t.Skip("requires live PostgreSQL pool; covered by repository integration tests")
}
