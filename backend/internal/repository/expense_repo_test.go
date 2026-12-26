package repository

import (
	"testing"

	"github.com/stretchr/testify/require"
)

func TestNewExpenseRepository(t *testing.T) {
	repo := NewExpenseRepository(nil)
	require.NotNil(t, repo)
}

func Test_expenseRepoHandler_CreateExpense(t *testing.T) {
	t.Skip("requires live PostgreSQL pool; covered by repository integration tests")
}

func Test_expenseRepoHandler_UpdateExpense(t *testing.T) {
	t.Skip("requires live PostgreSQL pool; covered by repository integration tests")
}

func Test_expenseRepoHandler_GetExpenses(t *testing.T) {
	t.Skip("requires live PostgreSQL pool; covered by repository integration tests")
}

func Test_expenseRepoHandler_DeleteExpense(t *testing.T) {
	t.Skip("requires live PostgreSQL pool; covered by repository integration tests")
}

func Test_expenseRepoHandler_SearchExpenses(t *testing.T) {
	t.Skip("requires live PostgreSQL pool; covered by repository integration tests")
}

func Test_expenseRepoHandler_SearchByAmount(t *testing.T) {
	t.Skip("requires live PostgreSQL pool; covered by repository integration tests")
}

func Test_expenseRepoHandler_FilterWithCategory(t *testing.T) {
	t.Skip("requires live PostgreSQL pool; covered by repository integration tests")
}

func Test_expenseRepoHandler_GetOverallStats(t *testing.T) {
	t.Skip("requires live PostgreSQL pool; covered by repository integration tests")
}

func Test_expenseRepoHandler_GetStatsByCategory(t *testing.T) {
	t.Skip("requires live PostgreSQL pool; covered by repository integration tests")
}
