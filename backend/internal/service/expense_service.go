package service

import (
	"context"

	"github.com/Shivraj1712/SpendGrid.git/internal/models"
	"github.com/Shivraj1712/SpendGrid.git/internal/repository"
	"github.com/Shivraj1712/SpendGrid.git/internal/utils"
	"github.com/gofiber/fiber/v3"
	"github.com/google/uuid"
)

// ExpenseServInterface defines business operations for managing and querying a user's expenses.
type ExpenseServInterface interface {
	CreateExpenseService(ctx context.Context, userID uuid.UUID, title, description, category string, amount int64) (models.Expense, error)
	UpdateExpenseService(ctx context.Context, userID, expenseID uuid.UUID, title, description, category string, amount int64) (models.Expense, error)
	GetExpensesService(ctx context.Context, userID uuid.UUID) ([]models.Expense, error)
	DeleteExpenseService(ctx context.Context, userID, expenseID uuid.UUID) error
	SearchExpensesService(ctx context.Context, userID uuid.UUID, search string) ([]models.Expense, error)
	FilterByCategoryService(ctx context.Context, userID uuid.UUID, category string) ([]models.Expense, error)
}

type expenseServiceHandler struct {
	expenseRepo repository.ExpenseRepoInterface
}

func NewExpenseService(ExpenseRepo repository.ExpenseRepoInterface) ExpenseServInterface {
	return &expenseServiceHandler{
		expenseRepo: ExpenseRepo,
	}
}

func (r *expenseServiceHandler) CreateExpenseService(ctx context.Context, userID uuid.UUID, title, description, category string, amount int64) (models.Expense, error) {
	newExpense := models.NewExpense(userID, title, description, category, amount)
	err := r.expenseRepo.CreateExpense(ctx, newExpense)
	if err != nil {
		return models.Expense{}, err
	}
	return newExpense, nil
}

func (r *expenseServiceHandler) UpdateExpenseService(ctx context.Context, userID, expenseID uuid.UUID, title, description, category string, amount int64) (models.Expense, error) {
	expense := models.Expense{
		ID:          expenseID,
		UserID:      userID,
		Title:       title,
		Description: description,
		Category:    category,
		Amount:      amount,
	}
	data, err := r.expenseRepo.UpdateExpense(ctx, userID, expense)
	if err != nil {
		return models.Expense{}, err
	}
	return data, nil
}

func (r *expenseServiceHandler) GetExpensesService(ctx context.Context, userID uuid.UUID) ([]models.Expense, error) {
	data, err := r.expenseRepo.GetExpenses(ctx, userID)
	if err != nil {
		return []models.Expense{}, err
	}
	return data, nil
}

func (r *expenseServiceHandler) DeleteExpenseService(ctx context.Context, userID, expenseID uuid.UUID) error {
	err := r.expenseRepo.DeleteExpense(ctx, userID, expenseID)
	if err != nil {
		return err
	}
	return nil
}

// SearchExpensesService treats numeric queries as exact amount matches and falls back to text search otherwise.
func (r *expenseServiceHandler) SearchExpensesService(ctx context.Context, userID uuid.UUID, search string) ([]models.Expense, error) {
	amount, err := utils.StringToInt(search)
	if err != nil {
		data, err := r.expenseRepo.SearchExpenses(ctx, userID, search)
		if err != nil {
			return []models.Expense{}, err
		} else {
			return data, nil
		}
	}
	data, err := r.expenseRepo.SearchByAmount(ctx, userID, amount)
	if err != nil {
		return []models.Expense{}, err
	}
	return data, nil
}

// FilterByCategoryService rejects unsupported category names before hitting the database.
func (r *expenseServiceHandler) FilterByCategoryService(ctx context.Context, userID uuid.UUID, category string) ([]models.Expense, error) {
	if !utils.IsValidCategory(category) {
		return []models.Expense{}, fiber.ErrBadRequest
	}
	data, err := r.expenseRepo.FilterWithCategory(ctx, userID, category)
	if err != nil {
		return []models.Expense{}, err
	}
	return data, err
}
