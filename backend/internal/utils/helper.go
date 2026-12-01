// Package utils contains shared parsing and validation helpers for SpendGrid.
package utils

import (
	"strconv"
	"strings"

	"github.com/google/uuid"
)

func StringToInt(value string) (int64, error) {
	return strconv.ParseInt(value, 10, 64)
}

func StringToUUID(value string) (uuid.UUID, error) {
	return uuid.Parse(value)
}

// IsValidCategory checks whether a filter value matches SpendGrid's supported expense categories.
func IsValidCategory(value string) bool {
	category := strings.ToLower(strings.TrimSpace(value))
	if category == "food" || category == "entertainment" || category == "utilities" || category == "transport" || category == "shopping" || category == "health" || category == "others" {
		return true
	}
	return false
}
