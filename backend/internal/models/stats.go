package models

// ExpenseStatsByCategory holds per-category spend totals for dashboard breakdowns.
type ExpenseStatsByCategory struct {
	Category string `json:"category"`
	Amount   int64  `json:"amount"`
}

// TotalStats holds a user's lifetime spend and expense count for profile summaries.
type TotalStats struct {
	TotalAmount  int64 `json:"total_amount"`
	NoOfExpenses int64 `json:"no_of_expenses"`
}
