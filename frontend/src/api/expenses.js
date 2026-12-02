import apiClient from "./client";

export const EXPENSE_CATEGORIES = [
  "food",
  "entertainment",
  "utilities",
  "transport",
  "shopping",
  "health",
  "others",
];

export async function getExpenses() {
  const { data } = await apiClient.get("/expense");
  return data?.data ?? [];
}

export async function createExpense(payload) {
  const { data } = await apiClient.post("/expense", payload);
  return data?.data;
}

export async function updateExpense(expenseId, payload) {
  const { data } = await apiClient.put(`/expense/${expenseId}`, payload);
  return data?.data;
}

export async function deleteExpense(expenseId) {
  const { data } = await apiClient.delete(`/expense/${expenseId}`);
  return data;
}

export async function searchExpenses(query) {
  const { data } = await apiClient.get("/expense/search", {
    params: { search: query.trim() },
  });
  return data?.data ?? [];
}

export async function filterExpensesByCategory(category) {
  const { data } = await apiClient.get("/expense/filter", {
    params: { category },
  });
  return data?.data ?? [];
}

