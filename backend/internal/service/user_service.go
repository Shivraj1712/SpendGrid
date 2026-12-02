// Package service implements SpendGrid's business logic for users and expenses.
package service

import (
	"context"
	"errors"

	"github.com/Shivraj1712/SpendGrid.git/internal/auth"
	"github.com/Shivraj1712/SpendGrid.git/internal/models"
	"github.com/Shivraj1712/SpendGrid.git/internal/repository"
	"github.com/gofiber/fiber/v3"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

// UserServInterface defines business operations for authentication, profile stats, and account updates.
type UserServInterface interface {
	LoginService(ctx context.Context, email, password string) (any, error)
	SignUpService(ctx context.Context, name, email, password string) (any, error)
	GetProfile(ctx context.Context, userID uuid.UUID) (any, error)
	UpdatePasswordService(ctx context.Context, userID uuid.UUID, password string) error
	UpdateDetailsService(ctx context.Context, userID uuid.UUID, name, email string) (any, error)
}

type userServiceHandler struct {
	userRepo    repository.UserRepoInterface
	expenseRepo repository.ExpenseRepoInterface
	token       auth.TokenInterface
}

func NewUserService(UserRepo repository.UserRepoInterface, Expense repository.ExpenseRepoInterface, Token auth.TokenInterface) UserServInterface {
	return &userServiceHandler{
		userRepo:    UserRepo,
		expenseRepo: Expense,
		token:       Token,
	}
}

func (r *userServiceHandler) LoginService(ctx context.Context, email, password string) (any, error) {
	user, err := r.userRepo.GetUserByEmail(ctx, email)
	if err != nil {
		// User does not exist or DB lookup failed
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, fiber.ErrNotFound
		} else {
			return nil, fiber.ErrInternalServerError
		}
	}
	err = auth.VerifyPassword(password, user.PasswordHash)
	if err != nil {
		// Wrong password
		return nil, fiber.ErrBadRequest
	}
	token, err := r.token.GenerateToken(user.ID, true)
	if err != nil {
		// Failed to generate the token
		return nil, err
	}
	return map[string]any{
		"token": token,
		"user": map[string]any{
			"id":         user.ID,
			"email":      user.Email,
			"name":       user.Name,
			"created_at": user.CreatedAt,
			"updated_at": user.UpdatedAt,
		},
	}, nil
}

func (r *userServiceHandler) SignUpService(ctx context.Context, name, email, password string) (any, error) {
	_, err := r.userRepo.GetUserByEmail(ctx, email)
	if err == nil {
		// User already exists
		return nil, fiber.ErrConflict
	}
	// Only proceed if the lookup missed; bubble up unexpected database errors.
	if !errors.Is(err, pgx.ErrNoRows) {
		return nil, err
	}
	user_password, err := auth.GenerateHash(password)
	if err != nil {
		// Failed to hash the entered password
		return nil, fiber.ErrInternalServerError
	}
	user := models.NewUser(name, email, user_password)
	err = r.userRepo.CreateUser(ctx, user)
	if err != nil {
		// Failed to create a new row for the user
		return nil, err
	}

	token, err := r.token.GenerateToken(user.ID, true)
	if err != nil {
		// Failed to generate the token
		return nil, err
	}
	return map[string]any{
		"token": token,
		"user": map[string]any{
			"id":         user.ID,
			"email":      user.Email,
			"name":       user.Name,
			"created_at": user.CreatedAt,
			"updated_at": user.UpdatedAt,
		},
	}, nil
}

// GetProfile combines basic account details with the user's lifetime and per-category spend stats.
func (r *userServiceHandler) GetProfile(ctx context.Context, userID uuid.UUID) (any, error) {
	user, err := r.userRepo.GetUserByID(ctx, userID)
	if err != nil {
		return nil, err
	}
	totalStats, err := r.expenseRepo.GetOverallStats(ctx, userID)
	if err != nil {
		return nil, err
	}
	categoryStats, err := r.expenseRepo.GetStatsByCategory(ctx, userID)
	if err != nil {
		return nil, err
	}
	return map[string]any{
		"id":             user.ID,
		"email":          user.Email,
		"name":           user.Name,
		"created_at":     user.CreatedAt,
		"updated_at":     user.UpdatedAt,
		"total_stats":    totalStats,
		"category_stats": categoryStats,
	}, nil
}

func (r *userServiceHandler) UpdatePasswordService(ctx context.Context, userID uuid.UUID, password string) error {
	passwordHash, err := auth.GenerateHash(password)
	if err != nil {
		return fiber.ErrInternalServerError
	}
	err = r.userRepo.UpdateUserPassword(ctx, userID, passwordHash)
	if err != nil {
		return err
	}
	return nil
}

// UpdateDetailsService converts non-empty fields to pointers so the repo only updates what was supplied.
func (r *userServiceHandler) UpdateDetailsService(ctx context.Context, userID uuid.UUID, name, email string) (any, error) {
	if email == "" && name == "" {
		return nil, fiber.ErrBadRequest
	}
	var newEmail, newName *string
	if email != "" {
		newEmail = &email
	}
	if name != "" {
		newName = &name
	}
	user, err := r.userRepo.UpdateUserDetails(ctx, userID, newName, newEmail)
	if err != nil {
		return nil, err
	}
	return map[string]any{
		"email": user.Email,
		"name":  user.Name,
	}, nil
}
