package repository

import (
	"context"
	"time"

	"github.com/Shivraj1712/SpendGrid.git/internal/models"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// ExpenseRepoInterface defines user-scoped persistence and aggregation queries for SpendGrid expenses.
type ExpenseRepoInterface interface {
	CreateExpense(ctx context.Context, exp models.Expense) error
	UpdateExpense(ctx context.Context, userID uuid.UUID, exp models.Expense) (models.Expense, error)
	GetExpenses(ctx context.Context, userID uuid.UUID) ([]models.Expense, error)
	DeleteExpense(ctx context.Context, userID, expenseID uuid.UUID) error
	SearchExpenses(ctx context.Context, userID uuid.UUID, search string) ([]models.Expense, error)
	SearchByAmount(ctx context.Context, user uuid.UUID, amount int64) ([]models.Expense, error)
	FilterWithCategory(ctx context.Context, userID uuid.UUID, category string) ([]models.Expense, error)
	GetOverallStats(ctx context.Context, userID uuid.UUID) (models.TotalStats, error)
	GetStatsByCategory(ctx context.Context, userID uuid.UUID) ([]models.ExpenseStatsByCategory, error)
}

// returnExpenseQuery keeps RETURNING column order aligned with models.Expense for pgx.RowToStructByPos.
const returnExpenseQuery string = " RETURNING id, user_id, title, description, category, amount, created_at, updated_at ;"

type expenseRepoHandler struct {
	db *pgxpool.Pool
}

func NewExpenseRepository(DB *pgxpool.Pool) ExpenseRepoInterface {
	return &expenseRepoHandler{
		db: DB,
	}
}

func (r *expenseRepoHandler) CreateExpense(ctx context.Context, exp models.Expense) error {
	query := `INSERT INTO "expenses" (id,user_id,title,description,category,amount,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7);`
	_, err := r.db.Exec(ctx, query, exp.ID, exp.UserID, exp.Title, exp.Description, exp.Category, exp.Amount, exp.CreatedAt)
	if err != nil {
		return err
	}
	return nil
}

// UpdateExpense updates an expense only when both the expense ID and owner user_id match.
func (r *expenseRepoHandler) UpdateExpense(ctx context.Context, userID uuid.UUID, exp models.Expense) (models.Expense, error) {
	updateTime := time.Now()
	query := `UPDATE "expenses" SET title = $1, description = $2, category = $3, amount = $4, updated_at = $5 WHERE id = $6 AND user_id = $7` + returnExpenseQuery
	data, err := r.db.Query(ctx, query, exp.Title, exp.Description, exp.Category, exp.Amount, updateTime, exp.ID, userID)
	if err != nil {
		return models.Expense{}, err
	}
	return pgx.CollectOneRow(data, pgx.RowToStructByPos[models.Expense])
}

func (r *expenseRepoHandler) GetExpenses(ctx context.Context, userID uuid.UUID) ([]models.Expense, error) {
	query := `SELECT * FROM "expenses" WHERE user_id = $1 ORDER BY created_at DESC;`
	data, err := r.db.Query(ctx, query, userID)
	if err != nil {
		return []models.Expense{}, err
	}
	return pgx.CollectRows(data, pgx.RowToStructByPos[models.Expense])
}

func (r *expenseRepoHandler) DeleteExpense(ctx context.Context, userID, expenseID uuid.UUID) error {
	query := `DELETE FROM "expenses" WHERE id = $1 AND user_id = $2 ;`
	_, err := r.db.Exec(ctx, query, expenseID, userID)
	if err != nil {
		return err
	}
	return nil
}

// SearchExpenses performs a case-insensitive substring match against title and description.
func (r *expenseRepoHandler) SearchExpenses(ctx context.Context, userID uuid.UUID, search string) ([]models.Expense, error) {
	query := `SELECT * FROM "expenses" WHERE user_id = $1 AND (title ILIKE '%' || $2 || '%' OR description ILIKE '%' || $3 || '%') ORDER BY created_at DESC;`
	data, err := r.db.Query(ctx, query, userID, search, search)
	if err != nil {
		return []models.Expense{}, err
	}
	return pgx.CollectRows(data, pgx.RowToStructByPos[models.Expense])
}

func (r *expenseRepoHandler) SearchByAmount(ctx context.Context, user uuid.UUID, amount int64) ([]models.Expense, error) {
	query := `SELECT * FROM "expenses" WHERE user_id = $1 AND amount = $2 ORDER BY created_at DESC ;`
	data, err := r.db.Query(ctx, query, user, amount)
	if err != nil {
		return []models.Expense{}, err
	}
	return pgx.CollectRows(data, pgx.RowToStructByPos[models.Expense])
}

func (r *expenseRepoHandler) FilterWithCategory(ctx context.Context, userID uuid.UUID, category string) ([]models.Expense, error) {
	query := `SELECT * FROM "expenses" WHERE user_id = $1 AND category = $2 ORDER BY created_at DESC;`
	data, err := r.db.Query(ctx, query, userID, category)
	if err != nil {
		return []models.Expense{}, err
	}
	return pgx.CollectRows(data, pgx.RowToStructByPos[models.Expense])
}

// GetOverallStats uses COALESCE so users with no expenses still return 0 instead of NULL.
func (r *expenseRepoHandler) GetOverallStats(ctx context.Context, userID uuid.UUID) (models.TotalStats, error) {
	query := `SELECT COALESCE(SUM(amount),0), COUNT(*) FROM "expenses" WHERE user_id = $1;`
	data, err := r.db.Query(ctx, query, userID)
	if err != nil {
		return models.TotalStats{}, err
	}
	return pgx.CollectOneRow(data, pgx.RowToStructByPos[models.TotalStats])
}

func (r *expenseRepoHandler) GetStatsByCategory(ctx context.Context, userID uuid.UUID) ([]models.ExpenseStatsByCategory, error) {
	query := `SELECT category, COALESCE(SUM(amount),0) FROM "expenses" WHERE user_id = $1 GROUP BY category;`
	data, err := r.db.Query(ctx, query, userID)
	if err != nil {
		return []models.ExpenseStatsByCategory{}, err
	}
	return pgx.CollectRows(data, pgx.RowToStructByPos[models.ExpenseStatsByCategory])
}
