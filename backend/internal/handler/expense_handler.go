// Package handler exposes SpendGrid's HTTP handlers for expense CRUD, search, and category filtering routes.
package handler

import (
	"net/http"

	"github.com/Shivraj1712/SpendGrid.git/internal/service"
	"github.com/Shivraj1712/SpendGrid.git/internal/utils"
	"github.com/Shivraj1712/SpendGrid.git/internal/validator"
	"github.com/gofiber/fiber/v3"
	"github.com/google/uuid"
)

type ExpenseInterface interface {
	Create() fiber.Handler
	Update() fiber.Handler
	Read() fiber.Handler
	Delete() fiber.Handler
	Search() fiber.Handler
	Filter() fiber.Handler
}

type expenseHandler struct {
	serv service.ExpenseServInterface
}

func NewExpenseHandler(Serv service.ExpenseServInterface) ExpenseInterface {
	return &expenseHandler{
		serv: Serv,
	}
}

func (r *expenseHandler) Create() fiber.Handler {
	return func(c fiber.Ctx) error {
		userID, authorized := c.Locals("userID").(uuid.UUID)
		if !authorized {
			return fiber.ErrUnauthorized
		}
		var req validator.CreateExpenseRequest
		if err := c.Bind().Body(&req); err != nil {
			return fiber.NewError(http.StatusBadRequest, err.Error())
		}
		data, err := r.serv.CreateExpenseService(c.Context(), userID, req.Title, req.Description, req.Category, req.Amount)
		if err != nil {
			return err
		}
		return c.Status(http.StatusCreated).JSON(fiber.Map{
			"success": true,
			"data":    data,
		})
	}
}
func (r *expenseHandler) Update() fiber.Handler {
	return func(c fiber.Ctx) error {
		userID, authorized := c.Locals("userID").(uuid.UUID)
		if !authorized {
			return fiber.ErrUnauthorized
		}
		expenseIDStr := c.Params("id", "")
		if expenseIDStr == "" {
			return fiber.NewError(http.StatusBadRequest, "Invalid Request!")
		}
		expenseID, err := utils.StringToUUID(expenseIDStr)
		if err != nil {
			return fiber.NewError(http.StatusBadRequest, "Invalid Request!")
		}
		var req validator.UpdateExpenseRequest
		if err := c.Bind().Body(&req); err != nil {
			return fiber.NewError(http.StatusBadRequest, err.Error())
		}
		if req.Category != "" && !utils.IsValidCategory(req.Category) {
			return fiber.NewError(http.StatusBadRequest, "Invalid Category")
		}
		data, err := r.serv.UpdateExpenseService(c.Context(), userID, expenseID, req.Title, req.Description, req.Category, req.Amount)
		if err != nil {
			return err
		}
		return c.Status(http.StatusOK).JSON(fiber.Map{
			"message": "Expense Updated Successfully",
			"success": true,
			"data":    data,
		})
	}
}
func (r *expenseHandler) Read() fiber.Handler {
	return func(c fiber.Ctx) error {
		userID, authorized := c.Locals("userID").(uuid.UUID)
		if !authorized {
			return fiber.ErrUnauthorized
		}
		data, err := r.serv.GetExpensesService(c.Context(), userID)
		if err != nil {
			return err
		}
		return c.Status(http.StatusOK).JSON(fiber.Map{
			"success": true,
			"data":    data,
		})
	}
}
func (r *expenseHandler) Delete() fiber.Handler {
	return func(c fiber.Ctx) error {
		userID, authorized := c.Locals("userID").(uuid.UUID)
		if !authorized {
			return fiber.ErrUnauthorized
		}
		expenseIDStr := c.Params("id", "")
		if expenseIDStr == "" {
			return fiber.NewError(http.StatusBadRequest, "Invalid Request!")
		}
		expenseID, err := utils.StringToUUID(expenseIDStr)
		if err != nil {
			return fiber.NewError(http.StatusBadRequest, "Invalid Request!")
		}
		err = r.serv.DeleteExpenseService(c.Context(), userID, expenseID)
		if err != nil {
			return err
		} else {
			return c.Status(http.StatusOK).JSON(fiber.Map{
				"success": true,
				"message": "Expense Deleted Successfully",
			})
		}
	}
}
func (r *expenseHandler) Search() fiber.Handler {
	return func(c fiber.Ctx) error {
		userID, authorized := c.Locals("userID").(uuid.UUID)
		if !authorized {
			return fiber.ErrUnauthorized
		}
		search := c.Query("search", "")
		if search == "" {
			return fiber.NewError(http.StatusBadRequest, "Nothing entered to be Searched")
		}
		data, err := r.serv.SearchExpensesService(c.Context(), userID, search)
		if err != nil {
			return err
		}
		return c.Status(http.StatusOK).JSON(fiber.Map{
			"success": true,
			"data":    data,
		})
	}
}
func (r *expenseHandler) Filter() fiber.Handler {
	return func(c fiber.Ctx) error {
		userID, authorized := c.Locals("userID").(uuid.UUID)
		if !authorized {
			return fiber.ErrUnauthorized
		}
		category := c.Query("category", "")
		if category == "" || !utils.IsValidCategory(category) {
			return fiber.NewError(http.StatusBadRequest, "No or Invalid category")
		}
		data, err := r.serv.FilterByCategoryService(c.Context(), userID, category)
		if err != nil {
			return err
		}
		return c.Status(http.StatusOK).JSON(fiber.Map{
			"success": true,
			"data":    data,
		})
	}
}
