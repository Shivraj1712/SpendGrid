package service

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/Shivraj1712/SpendGrid.git/internal/mocks"
	"github.com/Shivraj1712/SpendGrid.git/internal/models"
	"github.com/gofiber/fiber/v3"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
	"github.com/stretchr/testify/require"
)

func TestNewExpenseService(t *testing.T) {
	mockRepo := mocks.NewExpenseRepoInterface(t)
	serv := NewExpenseService(mockRepo)
	require.NotNil(t, serv)
}

func Test_expenseServiceHandler_CreateExpenseService(t *testing.T) {
	ctx := context.Background()
	userID := uuid.New()

	t.Run("creates expense and returns persisted model", func(t *testing.T) {
		mockRepo := mocks.NewExpenseRepoInterface(t)
		serv := NewExpenseService(mockRepo)

		mockRepo.On("CreateExpense", ctx, mock.MatchedBy(func(exp models.Expense) bool {
			return exp.UserID == userID &&
				exp.ID != uuid.Nil &&
				exp.Title == "Weekly Groceries" &&
				exp.Description == "Vegetables and milk" &&
				exp.Category == "food" &&
				exp.Amount == 1250 &&
				!exp.CreatedAt.IsZero() &&
				exp.UpdatedAt == nil
		})).Return(nil).Once()

		got, err := serv.CreateExpenseService(ctx, userID, "Weekly Groceries", "Vegetables and milk", "food", 1250)
		require.NoError(t, err)
		assert.Equal(t, userID, got.UserID)
		assert.NotEqual(t, uuid.Nil, got.ID)
		assert.Equal(t, "Weekly Groceries", got.Title)
		assert.Equal(t, "Vegetables and milk", got.Description)
		assert.Equal(t, "food", got.Category)
		assert.Equal(t, int64(1250), got.Amount)
	})

	t.Run("returns repository error when insert fails", func(t *testing.T) {
		mockRepo := mocks.NewExpenseRepoInterface(t)
		serv := NewExpenseService(mockRepo)
		dbErr := errors.New("insert failed")

		mockRepo.On("CreateExpense", ctx, mock.AnythingOfType("models.Expense")).Return(dbErr).Once()

		got, err := serv.CreateExpenseService(ctx, userID, "Lunch", "Office canteen", "food", 200)
		require.ErrorIs(t, err, dbErr)
		assert.Equal(t, models.Expense{}, got)
	})
}

func Test_expenseServiceHandler_UpdateExpenseService(t *testing.T) {
	ctx := context.Background()
	userID := uuid.New()
	expenseID := uuid.New()

	t.Run("updates expense and returns updated record", func(t *testing.T) {
		mockRepo := mocks.NewExpenseRepoInterface(t)
		serv := NewExpenseService(mockRepo)
		now := time.Now()
		expectedInput := models.Expense{
			ID:          expenseID,
			UserID:      userID,
			Title:       "Internet Bill",
			Description: "Monthly fiber plan",
			Category:    "utilities",
			Amount:      999,
		}
		updated := expectedInput
		updated.UpdatedAt = &now

		mockRepo.On("UpdateExpense", ctx, userID, expectedInput).Return(updated, nil).Once()

		got, err := serv.UpdateExpenseService(ctx, userID, expenseID, "Internet Bill", "Monthly fiber plan", "utilities", 999)
		require.NoError(t, err)
		assert.Equal(t, updated, got)
	})

	t.Run("propagates error when repository update fails", func(t *testing.T) {
		mockRepo := mocks.NewExpenseRepoInterface(t)
		serv := NewExpenseService(mockRepo)

		mockRepo.On("UpdateExpense", ctx, userID, mock.AnythingOfType("models.Expense")).Return(models.Expense{}, pgx.ErrNoRows).Once()

		got, err := serv.UpdateExpenseService(ctx, userID, expenseID, "Internet Bill", "Monthly fiber plan", "utilities", 999)
		require.ErrorIs(t, err, pgx.ErrNoRows)
		assert.Equal(t, models.Expense{}, got)
	})
}

func Test_expenseServiceHandler_GetExpensesService(t *testing.T) {
	ctx := context.Background()
	userID := uuid.New()

	t.Run("returns user expenses from repository", func(t *testing.T) {
		mockRepo := mocks.NewExpenseRepoInterface(t)
		serv := NewExpenseService(mockRepo)
		want := []models.Expense{
			models.NewExpense(userID, "Metro Pass", "Monthly pass", "transport", 1500),
		}

		mockRepo.On("GetExpenses", ctx, userID).Return(want, nil).Once()

		got, err := serv.GetExpensesService(ctx, userID)
		require.NoError(t, err)
		assert.Equal(t, want, got)
	})

	t.Run("returns empty slice when repository fails", func(t *testing.T) {
		mockRepo := mocks.NewExpenseRepoInterface(t)
		serv := NewExpenseService(mockRepo)
		dbErr := errors.New("query failed")

		mockRepo.On("GetExpenses", ctx, userID).Return(nil, dbErr).Once()

		got, err := serv.GetExpensesService(ctx, userID)
		require.ErrorIs(t, err, dbErr)
		assert.Empty(t, got)
	})
}

func Test_expenseServiceHandler_DeleteExpenseService(t *testing.T) {
	ctx := context.Background()
	userID := uuid.New()
	expenseID := uuid.New()

	t.Run("deletes expense successfully", func(t *testing.T) {
		mockRepo := mocks.NewExpenseRepoInterface(t)
		serv := NewExpenseService(mockRepo)

		mockRepo.On("DeleteExpense", ctx, userID, expenseID).Return(nil).Once()

		err := serv.DeleteExpenseService(ctx, userID, expenseID)
		require.NoError(t, err)
	})

	t.Run("returns repository error", func(t *testing.T) {
		mockRepo := mocks.NewExpenseRepoInterface(t)
		serv := NewExpenseService(mockRepo)
		dbErr := errors.New("delete failed")

		mockRepo.On("DeleteExpense", ctx, userID, expenseID).Return(dbErr).Once()

		err := serv.DeleteExpenseService(ctx, userID, expenseID)
		require.ErrorIs(t, err, dbErr)
	})
}

func Test_expenseServiceHandler_SearchExpensesService(t *testing.T) {
	ctx := context.Background()
	userID := uuid.New()

	t.Run("searches by text when query is non-numeric", func(t *testing.T) {
		mockRepo := mocks.NewExpenseRepoInterface(t)
		serv := NewExpenseService(mockRepo)
		want := []models.Expense{
			models.NewExpense(userID, "Filter Coffee", "Morning cafe", "food", 120),
		}

		mockRepo.On("SearchExpenses", ctx, userID, "coffee").Return(want, nil).Once()

		got, err := serv.SearchExpensesService(ctx, userID, "coffee")
		require.NoError(t, err)
		assert.Equal(t, want, got)
	})

	t.Run("searches by exact amount when query is numeric", func(t *testing.T) {
		mockRepo := mocks.NewExpenseRepoInterface(t)
		serv := NewExpenseService(mockRepo)
		want := []models.Expense{
			models.NewExpense(userID, "Pharmacy", "Vitamins", "health", 450),
		}

		mockRepo.On("SearchByAmount", ctx, userID, int64(450)).Return(want, nil).Once()

		got, err := serv.SearchExpensesService(ctx, userID, "450")
		require.NoError(t, err)
		assert.Equal(t, want, got)
	})

	t.Run("returns error when text search fails", func(t *testing.T) {
		mockRepo := mocks.NewExpenseRepoInterface(t)
		serv := NewExpenseService(mockRepo)
		dbErr := errors.New("text search error")

		mockRepo.On("SearchExpenses", ctx, userID, "cab").Return(nil, dbErr).Once()

		got, err := serv.SearchExpensesService(ctx, userID, "cab")
		require.ErrorIs(t, err, dbErr)
		assert.Empty(t, got)
	})

	t.Run("returns error when amount search fails", func(t *testing.T) {
		mockRepo := mocks.NewExpenseRepoInterface(t)
		serv := NewExpenseService(mockRepo)
		dbErr := errors.New("amount search error")

		mockRepo.On("SearchByAmount", ctx, userID, int64(500)).Return(nil, dbErr).Once()

		got, err := serv.SearchExpensesService(ctx, userID, "500")
		require.ErrorIs(t, err, dbErr)
		assert.Empty(t, got)
	})
}

func Test_expenseServiceHandler_FilterByCategoryService(t *testing.T) {
	ctx := context.Background()
	userID := uuid.New()

	t.Run("filters expenses for supported category", func(t *testing.T) {
		mockRepo := mocks.NewExpenseRepoInterface(t)
		serv := NewExpenseService(mockRepo)
		want := []models.Expense{
			models.NewExpense(userID, "Movie Tickets", "Weekend cinema", "entertainment", 600),
		}

		mockRepo.On("FilterWithCategory", ctx, userID, "entertainment").Return(want, nil).Once()

		got, err := serv.FilterByCategoryService(ctx, userID, "entertainment")
		require.NoError(t, err)
		assert.Equal(t, want, got)
	})

	t.Run("rejects unsupported category with ErrBadRequest", func(t *testing.T) {
		mockRepo := mocks.NewExpenseRepoInterface(t)
		serv := NewExpenseService(mockRepo)

		got, err := serv.FilterByCategoryService(ctx, userID, "crypto")
		require.ErrorIs(t, err, fiber.ErrBadRequest)
		assert.Empty(t, got)
		mockRepo.AssertNotCalled(t, "FilterWithCategory", mock.Anything, mock.Anything, mock.Anything)
	})

	t.Run("propagates repository error for valid category", func(t *testing.T) {
		mockRepo := mocks.NewExpenseRepoInterface(t)
		serv := NewExpenseService(mockRepo)
		dbErr := errors.New("filter query failed")

		mockRepo.On("FilterWithCategory", ctx, userID, "health").Return(nil, dbErr).Once()

		got, err := serv.FilterByCategoryService(ctx, userID, "health")
		require.ErrorIs(t, err, dbErr)
		assert.Empty(t, got)
	})
}
