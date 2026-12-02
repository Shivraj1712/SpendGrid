package models

import (
	"time"

	"github.com/google/uuid"
)

// Expense maps to a row in the "expenses" table; Amount is stored as an integer (int64) to avoid float rounding issues.
type Expense struct {
	ID          uuid.UUID  `json:"expense_id"`
	UserID      uuid.UUID  `json:"user_id"`
	Title       string     `json:"title"`
	Description string     `json:"description"`
	Category    string     `json:"category"`
	Amount      int64      `json:"amount"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   *time.Time `json:"updated_at"`
}

func NewExpense(userID uuid.UUID, title, description, category string, amount int64) Expense {
	return Expense{
		ID:          uuid.New(),
		UserID:      userID,
		Title:       title,
		Description: description,
		Category:    category,
		Amount:      amount,
		CreatedAt:   time.Now(),
		UpdatedAt:   nil,
	}
}
