// Package handler exposes SpendGrid's HTTP handlers for expense CRUD, search, and category filtering routes.
package handler

import (
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/Shivraj1712/SpendGrid.git/internal/middleware"
	"github.com/Shivraj1712/SpendGrid.git/internal/mocks"
	"github.com/Shivraj1712/SpendGrid.git/internal/models"
	"github.com/Shivraj1712/SpendGrid.git/internal/validator"
	"github.com/gofiber/fiber/v3"
	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
	"github.com/stretchr/testify/require"
)

func newTestFiberApp(authUserID *uuid.UUID) *fiber.App {
	app := fiber.New(fiber.Config{
		ErrorHandler:    middleware.ErrorHandler,
		StructValidator: validator.NewValidator(),
	})
	if authUserID != nil {
		id := *authUserID
		app.Use(func(c fiber.Ctx) error {
			c.Locals("userID", id)
			return c.Next()
		})
	}
	return app
}

func decodeJSONBody(t *testing.T, resp *http.Response) map[string]any {
	t.Helper()
	defer resp.Body.Close()
	raw, err := io.ReadAll(resp.Body)
	require.NoError(t, err)

	var body map[string]any
	require.NoError(t, json.Unmarshal(raw, &body))
	return body
}

func TestNewExpenseHandler(t *testing.T) {
	mockServ := mocks.NewExpenseServInterface(t)
	h := NewExpenseHandler(mockServ)
	require.NotNil(t, h)
}

func Test_expenseHandler_Create(t *testing.T) {
	userID := uuid.New()

	t.Run("returns 401 when userID is missing from context", func(t *testing.T) {
		mockServ := mocks.NewExpenseServInterface(t)
		h := NewExpenseHandler(mockServ)
		app := newTestFiberApp(nil)
		app.Post("/expense", h.Create())

		req := httptest.NewRequest(http.MethodPost, "/expense", bytes.NewBufferString(`{"title":"Coffee","description":"Latte","category":"food","amount":150}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusUnauthorized, resp.StatusCode)
	})

	t.Run("returns 400 when request validation fails", func(t *testing.T) {
		mockServ := mocks.NewExpenseServInterface(t)
		h := NewExpenseHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Post("/expense", h.Create())

		req := httptest.NewRequest(http.MethodPost, "/expense", bytes.NewBufferString(`{"title":"Hi","description":"Short title","category":"food","amount":0}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusBadRequest, resp.StatusCode)
	})

	t.Run("returns 201 and created expense payload on success", func(t *testing.T) {
		mockServ := mocks.NewExpenseServInterface(t)
		h := NewExpenseHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Post("/expense", h.Create())

		created := models.Expense{
			ID:          uuid.New(),
			UserID:      userID,
			Title:       "Groceries",
			Description: "Weekly market haul",
			Category:    "food",
			Amount:      2450,
			CreatedAt:   time.Now(),
		}
		mockServ.On("CreateExpenseService", mock.Anything, userID, "Groceries", "Weekly market haul", "food", int64(2450)).
			Return(created, nil).Once()

		req := httptest.NewRequest(http.MethodPost, "/expense", bytes.NewBufferString(`{"title":"Groceries","description":"Weekly market haul","category":"food","amount":2450}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusCreated, resp.StatusCode)

		body := decodeJSONBody(t, resp)
		assert.Equal(t, true, body["success"])
		data, ok := body["data"].(map[string]any)
		require.True(t, ok)
		assert.Equal(t, created.ID.String(), data["expense_id"])
		assert.Equal(t, "Groceries", data["title"])
	})

	t.Run("propagates service error", func(t *testing.T) {
		mockServ := mocks.NewExpenseServInterface(t)
		h := NewExpenseHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Post("/expense", h.Create())

		mockServ.On("CreateExpenseService", mock.Anything, userID, "Groceries", "Weekly market haul", "food", int64(2450)).
			Return(models.Expense{}, errors.New("db error")).Once()

		req := httptest.NewRequest(http.MethodPost, "/expense", bytes.NewBufferString(`{"title":"Groceries","description":"Weekly market haul","category":"food","amount":2450}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusInternalServerError, resp.StatusCode)
	})
}

func Test_expenseHandler_Update(t *testing.T) {
	userID := uuid.New()
	expenseID := uuid.New()

	t.Run("returns 401 when unauthorized", func(t *testing.T) {
		mockServ := mocks.NewExpenseServInterface(t)
		h := NewExpenseHandler(mockServ)
		app := newTestFiberApp(nil)
		app.Put("/expense/:id", h.Update())

		req := httptest.NewRequest(http.MethodPut, "/expense/"+expenseID.String(), nil)
		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusUnauthorized, resp.StatusCode)
	})

	t.Run("returns 400 for invalid expense UUID", func(t *testing.T) {
		mockServ := mocks.NewExpenseServInterface(t)
		h := NewExpenseHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Put("/expense/:id", h.Update())

		req := httptest.NewRequest(http.MethodPut, "/expense/not-a-uuid", bytes.NewBufferString(`{"title":"Metro","description":"Pass","category":"transport","amount":500}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusBadRequest, resp.StatusCode)
	})

	t.Run("returns 400 for unsupported category", func(t *testing.T) {
		mockServ := mocks.NewExpenseServInterface(t)
		h := NewExpenseHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Put("/expense/:id", h.Update())

		req := httptest.NewRequest(http.MethodPut, "/expense/"+expenseID.String(), bytes.NewBufferString(`{"title":"Tokens","description":"Wallet topup","category":"crypto","amount":500}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusBadRequest, resp.StatusCode)

		body := decodeJSONBody(t, resp)
		assert.Equal(t, "Invalid Category", body["message"])
	})

	t.Run("returns 200 and updated expense on success", func(t *testing.T) {
		mockServ := mocks.NewExpenseServInterface(t)
		h := NewExpenseHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Put("/expense/:id", h.Update())

		updated := models.Expense{
			ID:          expenseID,
			UserID:      userID,
			Title:       "Fiber Internet",
			Description: "Broadband renewal",
			Category:    "utilities",
			Amount:      1199,
			CreatedAt:   time.Now(),
		}
		mockServ.On("UpdateExpenseService", mock.Anything, userID, expenseID, "Fiber Internet", "Broadband renewal", "utilities", int64(1199)).
			Return(updated, nil).Once()

		req := httptest.NewRequest(http.MethodPut, "/expense/"+expenseID.String(), bytes.NewBufferString(`{"title":"Fiber Internet","description":"Broadband renewal","category":"utilities","amount":1199}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusOK, resp.StatusCode)

		body := decodeJSONBody(t, resp)
		assert.Equal(t, true, body["success"])
		assert.Equal(t, "Expense Updated Successfully", body["message"])
	})

	t.Run("returns service status error when update fails", func(t *testing.T) {
		mockServ := mocks.NewExpenseServInterface(t)
		h := NewExpenseHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Put("/expense/:id", h.Update())

		mockServ.On("UpdateExpenseService", mock.Anything, userID, expenseID, "Fiber Internet", "Broadband renewal", "utilities", int64(1199)).
			Return(models.Expense{}, fiber.ErrNotFound).Once()

		req := httptest.NewRequest(http.MethodPut, "/expense/"+expenseID.String(), bytes.NewBufferString(`{"title":"Fiber Internet","description":"Broadband renewal","category":"utilities","amount":1199}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusNotFound, resp.StatusCode)
	})
}

func Test_expenseHandler_Read(t *testing.T) {
	userID := uuid.New()

	t.Run("returns 401 when unauthorized", func(t *testing.T) {
		mockServ := mocks.NewExpenseServInterface(t)
		h := NewExpenseHandler(mockServ)
		app := newTestFiberApp(nil)
		app.Get("/expense", h.Read())

		req := httptest.NewRequest(http.MethodGet, "/expense", nil)
		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusUnauthorized, resp.StatusCode)
	})

	t.Run("returns 200 with user expenses list", func(t *testing.T) {
		mockServ := mocks.NewExpenseServInterface(t)
		h := NewExpenseHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Get("/expense", h.Read())

		items := []models.Expense{
			models.NewExpense(userID, "Lunch", "Canteen thali", "food", 180),
		}
		mockServ.On("GetExpensesService", mock.Anything, userID).Return(items, nil).Once()

		req := httptest.NewRequest(http.MethodGet, "/expense", nil)
		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusOK, resp.StatusCode)

		body := decodeJSONBody(t, resp)
		assert.Equal(t, true, body["success"])
		data, ok := body["data"].([]any)
		require.True(t, ok)
		assert.Len(t, data, 1)
	})
}

func Test_expenseHandler_Delete(t *testing.T) {
	userID := uuid.New()
	expenseID := uuid.New()

	t.Run("returns 401 when unauthorized", func(t *testing.T) {
		mockServ := mocks.NewExpenseServInterface(t)
		h := NewExpenseHandler(mockServ)
		app := newTestFiberApp(nil)
		app.Delete("/expense/:id", h.Delete())

		req := httptest.NewRequest(http.MethodDelete, "/expense/"+expenseID.String(), nil)
		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusUnauthorized, resp.StatusCode)
	})

	t.Run("returns 400 for malformed expense UUID", func(t *testing.T) {
		mockServ := mocks.NewExpenseServInterface(t)
		h := NewExpenseHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Delete("/expense/:id", h.Delete())

		req := httptest.NewRequest(http.MethodDelete, "/expense/bad-id", nil)
		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusBadRequest, resp.StatusCode)
	})

	t.Run("returns 200 on successful delete", func(t *testing.T) {
		mockServ := mocks.NewExpenseServInterface(t)
		h := NewExpenseHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Delete("/expense/:id", h.Delete())

		mockServ.On("DeleteExpenseService", mock.Anything, userID, expenseID).Return(nil).Once()

		req := httptest.NewRequest(http.MethodDelete, "/expense/"+expenseID.String(), nil)
		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusOK, resp.StatusCode)

		body := decodeJSONBody(t, resp)
		assert.Equal(t, true, body["success"])
		assert.Equal(t, "Expense Deleted Successfully", body["message"])
	})
}

func Test_expenseHandler_Search(t *testing.T) {
	userID := uuid.New()

	t.Run("returns 400 when search query param is empty", func(t *testing.T) {
		mockServ := mocks.NewExpenseServInterface(t)
		h := NewExpenseHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Get("/expense/search", h.Search())

		req := httptest.NewRequest(http.MethodGet, "/expense/search", nil)
		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusBadRequest, resp.StatusCode)

		body := decodeJSONBody(t, resp)
		assert.Equal(t, "Nothing entered to be Searched", body["message"])
	})

	t.Run("returns 200 with matching expenses", func(t *testing.T) {
		mockServ := mocks.NewExpenseServInterface(t)
		h := NewExpenseHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Get("/expense/search", h.Search())

		items := []models.Expense{
			models.NewExpense(userID, "Coffee", "Cold brew", "food", 220),
		}
		mockServ.On("SearchExpensesService", mock.Anything, userID, "coffee").Return(items, nil).Once()

		req := httptest.NewRequest(http.MethodGet, "/expense/search?search=coffee", nil)
		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusOK, resp.StatusCode)

		body := decodeJSONBody(t, resp)
		assert.Equal(t, true, body["success"])
		data, ok := body["data"].([]any)
		require.True(t, ok)
		assert.Len(t, data, 1)
	})
}

func Test_expenseHandler_Filter(t *testing.T) {
	userID := uuid.New()

	t.Run("returns 400 when category query is invalid", func(t *testing.T) {
		mockServ := mocks.NewExpenseServInterface(t)
		h := NewExpenseHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Get("/expense/filter", h.Filter())

		req := httptest.NewRequest(http.MethodGet, "/expense/filter?category=unknown", nil)
		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusBadRequest, resp.StatusCode)

		body := decodeJSONBody(t, resp)
		assert.Equal(t, "No or Invalid category", body["message"])
	})

	t.Run("returns 200 with filtered expenses", func(t *testing.T) {
		mockServ := mocks.NewExpenseServInterface(t)
		h := NewExpenseHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Get("/expense/filter", h.Filter())

		items := []models.Expense{
			models.NewExpense(userID, "Pharmacy", "Prescriptions", "health", 750),
		}
		mockServ.On("FilterByCategoryService", mock.Anything, userID, "health").Return(items, nil).Once()

		req := httptest.NewRequest(http.MethodGet, "/expense/filter?category=health", nil)
		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusOK, resp.StatusCode)

		body := decodeJSONBody(t, resp)
		assert.Equal(t, true, body["success"])
		data, ok := body["data"].([]any)
		require.True(t, ok)
		assert.Len(t, data, 1)
	})
}
