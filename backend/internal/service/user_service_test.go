// Package service implements SpendGrid's business logic for users and expenses.
package service

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/Shivraj1712/SpendGrid.git/internal/auth"
	"github.com/Shivraj1712/SpendGrid.git/internal/mocks"
	"github.com/Shivraj1712/SpendGrid.git/internal/models"
	"github.com/gofiber/fiber/v3"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
	"github.com/stretchr/testify/require"
)

func TestNewUserService(t *testing.T) {
	userRepo := mocks.NewUserRepoInterface(t)
	expenseRepo := mocks.NewExpenseRepoInterface(t)
	token := mocks.NewTokenInterface(t)

	serv := NewUserService(userRepo, expenseRepo, token)
	require.NotNil(t, serv)
}

func Test_userServiceHandler_LoginService(t *testing.T) {
	ctx := context.Background()

	t.Run("authenticates valid credentials and issues refresh token", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)

		hash, err := auth.GenerateHash("Password123")
		require.NoError(t, err)
		userID := uuid.New()
		createdAt := time.Now()
		storedUser := models.User{
			ID:           userID,
			Name:         "Aarav",
			Email:        "aarav@example.com",
			PasswordHash: hash,
			CreatedAt:    createdAt,
		}

		userRepo.On("GetUserByEmail", ctx, "aarav@example.com").Return(storedUser, nil).Once()
		token.On("GenerateToken", userID, true).Return("signed-refresh-token", nil).Once()

		got, err := serv.LoginService(ctx, "aarav@example.com", "Password123")
		require.NoError(t, err)

		res, ok := got.(map[string]any)
		require.True(t, ok)
		assert.Equal(t, "signed-refresh-token", res["token"])

		userMap, ok := res["user"].(map[string]any)
		require.True(t, ok)
		assert.Equal(t, userID, userMap["id"])
		assert.Equal(t, "aarav@example.com", userMap["email"])
		assert.Equal(t, "Aarav", userMap["name"])
		assert.Equal(t, createdAt, userMap["created_at"])
	})

	t.Run("returns ErrNotFound when user email does not exist", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)

		userRepo.On("GetUserByEmail", ctx, "missing@example.com").Return(models.User{}, pgx.ErrNoRows).Once()

		got, err := serv.LoginService(ctx, "missing@example.com", "Password123")
		require.ErrorIs(t, err, fiber.ErrNotFound)
		assert.Nil(t, got)
	})

	t.Run("returns ErrInternalServerError on unexpected DB error", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)

		userRepo.On("GetUserByEmail", ctx, "aarav@example.com").Return(models.User{}, errors.New("db down")).Once()

		got, err := serv.LoginService(ctx, "aarav@example.com", "Password123")
		require.ErrorIs(t, err, fiber.ErrInternalServerError)
		assert.Nil(t, got)
	})

	t.Run("returns ErrBadRequest when password does not match", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)

		hash, err := auth.GenerateHash("CorrectPass123")
		require.NoError(t, err)
		storedUser := models.User{
			ID:           uuid.New(),
			Email:        "aarav@example.com",
			PasswordHash: hash,
		}

		userRepo.On("GetUserByEmail", ctx, "aarav@example.com").Return(storedUser, nil).Once()

		got, err := serv.LoginService(ctx, "aarav@example.com", "WrongPass123")
		require.ErrorIs(t, err, fiber.ErrBadRequest)
		assert.Nil(t, got)
		token.AssertNotCalled(t, "GenerateToken", mock.Anything, mock.Anything)
	})

	t.Run("propagates error when token generation fails", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)

		hash, err := auth.GenerateHash("Password123")
		require.NoError(t, err)
		userID := uuid.New()
		storedUser := models.User{
			ID:           userID,
			Email:        "aarav@example.com",
			PasswordHash: hash,
		}
		tokenErr := errors.New("signing error")

		userRepo.On("GetUserByEmail", ctx, "aarav@example.com").Return(storedUser, nil).Once()
		token.On("GenerateToken", userID, true).Return("", tokenErr).Once()

		got, err := serv.LoginService(ctx, "aarav@example.com", "Password123")
		require.ErrorIs(t, err, tokenErr)
		assert.Nil(t, got)
	})
}

func Test_userServiceHandler_SignUpService(t *testing.T) {
	ctx := context.Background()

	t.Run("creates user with hashed password and issues refresh token", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)

		var createdUserID uuid.UUID
		userRepo.On("GetUserByEmail", ctx, "new@example.com").Return(models.User{}, pgx.ErrNoRows).Once()
		userRepo.On("CreateUser", ctx, mock.MatchedBy(func(u models.User) bool {
			createdUserID = u.ID
			return u.ID != uuid.Nil &&
				u.Name == "Meera" &&
				u.Email == "new@example.com" &&
				auth.VerifyPassword("SecurePass123", u.PasswordHash) == nil
		})).Return(nil).Once()
		token.On("GenerateToken", mock.MatchedBy(func(id uuid.UUID) bool {
			return id != uuid.Nil && id == createdUserID
		}), true).Return("signup-refresh-token", nil).Once()

		got, err := serv.SignUpService(ctx, "Meera", "new@example.com", "SecurePass123")
		require.NoError(t, err)

		res, ok := got.(map[string]any)
		require.True(t, ok)
		assert.Equal(t, "signup-refresh-token", res["token"])

		userMap, ok := res["user"].(map[string]any)
		require.True(t, ok)
		assert.Equal(t, createdUserID, userMap["id"])
		assert.Equal(t, "Meera", userMap["name"])
		assert.Equal(t, "new@example.com", userMap["email"])
	})

	t.Run("returns ErrConflict when email is already registered", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)

		userRepo.On("GetUserByEmail", ctx, "taken@example.com").Return(models.User{ID: uuid.New()}, nil).Once()

		got, err := serv.SignUpService(ctx, "Meera", "taken@example.com", "SecurePass123")
		require.ErrorIs(t, err, fiber.ErrConflict)
		assert.Nil(t, got)
	})

	t.Run("propagates unexpected lookup error", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)
		dbErr := errors.New("connection timeout")

		userRepo.On("GetUserByEmail", ctx, "new@example.com").Return(models.User{}, dbErr).Once()

		got, err := serv.SignUpService(ctx, "Meera", "new@example.com", "SecurePass123")
		require.ErrorIs(t, err, dbErr)
		assert.Nil(t, got)
	})

	t.Run("propagates CreateUser error", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)
		insertErr := errors.New("insert error")

		userRepo.On("GetUserByEmail", ctx, "new@example.com").Return(models.User{}, pgx.ErrNoRows).Once()
		userRepo.On("CreateUser", ctx, mock.AnythingOfType("models.User")).Return(insertErr).Once()

		got, err := serv.SignUpService(ctx, "Meera", "new@example.com", "SecurePass123")
		require.ErrorIs(t, err, insertErr)
		assert.Nil(t, got)
	})
}

func Test_userServiceHandler_GetProfile(t *testing.T) {
	ctx := context.Background()
	userID := uuid.New()

	t.Run("aggregates profile details and spending stats", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)

		user := models.User{
			ID:        userID,
			Name:      "Riya",
			Email:     "riya@example.com",
			CreatedAt: time.Now(),
		}
		totalStats := models.TotalStats{TotalAmount: 4200, NoOfExpenses: 3}
		categoryStats := []models.ExpenseStatsByCategory{
			{Category: "food", Amount: 2400},
			{Category: "transport", Amount: 1800},
		}

		userRepo.On("GetUserByID", ctx, userID).Return(user, nil).Once()
		expenseRepo.On("GetOverallStats", ctx, userID).Return(totalStats, nil).Once()
		expenseRepo.On("GetStatsByCategory", ctx, userID).Return(categoryStats, nil).Once()

		got, err := serv.GetProfile(ctx, userID)
		require.NoError(t, err)

		profile, ok := got.(map[string]any)
		require.True(t, ok)
		assert.Equal(t, userID, profile["id"])
		assert.Equal(t, "Riya", profile["name"])
		assert.Equal(t, "riya@example.com", profile["email"])
		assert.Equal(t, totalStats, profile["total_stats"])
		assert.Equal(t, categoryStats, profile["category_stats"])
	})

	t.Run("returns error when user lookup fails", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)

		userRepo.On("GetUserByID", ctx, userID).Return(models.User{}, pgx.ErrNoRows).Once()

		got, err := serv.GetProfile(ctx, userID)
		require.ErrorIs(t, err, pgx.ErrNoRows)
		assert.Nil(t, got)
	})

	t.Run("returns error when overall stats query fails", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)
		statsErr := errors.New("stats failed")

		userRepo.On("GetUserByID", ctx, userID).Return(models.User{ID: userID}, nil).Once()
		expenseRepo.On("GetOverallStats", ctx, userID).Return(models.TotalStats{}, statsErr).Once()

		got, err := serv.GetProfile(ctx, userID)
		require.ErrorIs(t, err, statsErr)
		assert.Nil(t, got)
	})

	t.Run("returns error when category stats query fails", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)
		catErr := errors.New("category stats failed")

		userRepo.On("GetUserByID", ctx, userID).Return(models.User{ID: userID}, nil).Once()
		expenseRepo.On("GetOverallStats", ctx, userID).Return(models.TotalStats{}, nil).Once()
		expenseRepo.On("GetStatsByCategory", ctx, userID).Return(nil, catErr).Once()

		got, err := serv.GetProfile(ctx, userID)
		require.ErrorIs(t, err, catErr)
		assert.Nil(t, got)
	})
}

func Test_userServiceHandler_UpdatePasswordService(t *testing.T) {
	ctx := context.Background()
	userID := uuid.New()

	t.Run("hashes new password before saving", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)

		userRepo.On("UpdateUserPassword", ctx, userID, mock.MatchedBy(func(hash string) bool {
			return hash != "NewSecret@123" && auth.VerifyPassword("NewSecret@123", hash) == nil
		})).Return(nil).Once()

		err := serv.UpdatePasswordService(ctx, userID, "NewSecret@123")
		require.NoError(t, err)
	})

	t.Run("propagates repository error", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)
		dbErr := errors.New("update password error")

		userRepo.On("UpdateUserPassword", ctx, userID, mock.AnythingOfType("string")).Return(dbErr).Once()

		err := serv.UpdatePasswordService(ctx, userID, "NewSecret@123")
		require.ErrorIs(t, err, dbErr)
	})
}

func Test_userServiceHandler_UpdateDetailsService(t *testing.T) {
	ctx := context.Background()
	userID := uuid.New()

	t.Run("returns ErrBadRequest when both name and email are empty", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)

		got, err := serv.UpdateDetailsService(ctx, userID, "", "")
		require.ErrorIs(t, err, fiber.ErrBadRequest)
		assert.Nil(t, got)
	})

	t.Run("passes nil email pointer when only name is provided", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)

		userRepo.On("UpdateUserDetails", ctx, userID,
			mock.MatchedBy(func(name *string) bool { return name != nil && *name == "Updated Name" }),
			(*string)(nil),
		).Return(models.User{Name: "Updated Name", Email: "existing@example.com"}, nil).Once()

		got, err := serv.UpdateDetailsService(ctx, userID, "Updated Name", "")
		require.NoError(t, err)
		assert.Equal(t, map[string]any{
			"name":  "Updated Name",
			"email": "existing@example.com",
		}, got)
	})

	t.Run("passes both pointers when name and email are provided", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)

		userRepo.On("UpdateUserDetails", ctx, userID,
			mock.MatchedBy(func(name *string) bool { return name != nil && *name == "Kiran" }),
			mock.MatchedBy(func(email *string) bool { return email != nil && *email == "kiran@example.com" }),
		).Return(models.User{Name: "Kiran", Email: "kiran@example.com"}, nil).Once()

		got, err := serv.UpdateDetailsService(ctx, userID, "Kiran", "kiran@example.com")
		require.NoError(t, err)
		assert.Equal(t, map[string]any{
			"name":  "Kiran",
			"email": "kiran@example.com",
		}, got)
	})

	t.Run("propagates repository error", func(t *testing.T) {
		userRepo := mocks.NewUserRepoInterface(t)
		expenseRepo := mocks.NewExpenseRepoInterface(t)
		token := mocks.NewTokenInterface(t)
		serv := NewUserService(userRepo, expenseRepo, token)
		dbErr := errors.New("update details error")

		userRepo.On("UpdateUserDetails", ctx, userID, mock.Anything, mock.Anything).Return(models.User{}, dbErr).Once()

		got, err := serv.UpdateDetailsService(ctx, userID, "Kiran", "kiran@example.com")
		require.ErrorIs(t, err, dbErr)
		assert.Nil(t, got)
	})
}
