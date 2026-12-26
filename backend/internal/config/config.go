// Package config loads runtime settings for the SpendGrid backend from environment variables.
package config

import (
	"errors"
	"os"

	"github.com/joho/godotenv"
)

// Config holds server, database, JWT, and CORS settings for SpendGrid.
type Config struct {
	Port           string
	DatabaseUrl    string
	AccessSecret   string
	RefreshSecret  string
	FrontendOrigin string
}

// Fetch reads .env if present (useful in local dev) and populates Config with defaults.
func Fetch() (*Config, error) {
	// Ignore missing .env files so container/production environments can inject vars directly.
	_ = godotenv.Load()
	cfg := &Config{
		Port:           getEnv("PORT", "8080"),
		DatabaseUrl:    getEnv("DATABASE_URL", ""),
		AccessSecret:   getEnv("ACCESS_SECRET", ""),
		RefreshSecret:  getEnv("REFRESH_SECRET", ""),
		FrontendOrigin: getEnv("FRONTEND_ORIGIN", "http://localhost:5173"),
	}
	if err := cfg.validate(); err != nil {
		return nil, err
	}
	return cfg, nil
}

func (r *Config) validate() error {
	var errs []error
	if len(r.AccessSecret) < 32 {
		errs = append(errs, errors.New("Invalid access secret"))
	}
	if len(r.RefreshSecret) < 32 {
		errs = append(errs, errors.New("Invalid refresh secret"))
	}
	if len(r.DatabaseUrl) == 0 {
		errs = append(errs, errors.New("No database connection string in env"))
	}
	return errors.Join(errs...)
}
func getEnv(key, fallback string) string {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	} else {
		return value
	}
}
