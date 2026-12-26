// Package config loads runtime settings for the SpendGrid backend from environment variables.
package config

import (
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

const (
	testAccessSecret  = "12345678901234567890123456789012"
	testRefreshSecret = "abcdefghijklmnopqrstuvwxyz123456"
)

func TestFetch(t *testing.T) {
	tests := []struct {
		name        string
		env         map[string]string
		want        *Config
		wantErr     bool
		errContains []string
	}{
		{
			name: "uses default port and frontend origin when optional vars are empty",
			env: map[string]string{
				"PORT":            "",
				"DATABASE_URL":    "postgres://user:pass@localhost:5432/spendgrid",
				"ACCESS_SECRET":   testAccessSecret,
				"REFRESH_SECRET":  testRefreshSecret,
				"FRONTEND_ORIGIN": "",
			},
			want: &Config{
				Port:           "8080",
				DatabaseUrl:    "postgres://user:pass@localhost:5432/spendgrid",
				AccessSecret:   testAccessSecret,
				RefreshSecret:  testRefreshSecret,
				FrontendOrigin: "http://localhost:5173",
			},
		},
		{
			name: "reads explicit configuration from environment",
			env: map[string]string{
				"PORT":            "9090",
				"DATABASE_URL":    "postgres://user:pass@localhost:5432/spendgrid",
				"ACCESS_SECRET":   testAccessSecret,
				"REFRESH_SECRET":  testRefreshSecret,
				"FRONTEND_ORIGIN": "https://spendgridv2.vercel.app",
			},
			want: &Config{
				Port:           "9090",
				DatabaseUrl:    "postgres://user:pass@localhost:5432/spendgrid",
				AccessSecret:   testAccessSecret,
				RefreshSecret:  testRefreshSecret,
				FrontendOrigin: "https://spendgridv2.vercel.app",
			},
		},
		{
			name: "fails when required secrets and database url are missing or too short",
			env: map[string]string{
				"PORT":            "",
				"DATABASE_URL":    "",
				"ACCESS_SECRET":   "short-access",
				"REFRESH_SECRET":  "short-refresh",
				"FRONTEND_ORIGIN": "",
			},
			wantErr: true,
			errContains: []string{
				"Invalid access secret",
				"Invalid refresh secret",
				"No database connection string in env",
			},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			for k, v := range tt.env {
				t.Setenv(k, v)
			}

			got, err := Fetch()
			if tt.wantErr {
				require.Error(t, err)
				assert.Nil(t, got)
				for _, msg := range tt.errContains {
					assert.ErrorContains(t, err, msg)
				}
				return
			}

			require.NoError(t, err)
			require.NotNil(t, got)
			assert.Equal(t, tt.want, got)
		})
	}
}

func TestConfig_validate(t *testing.T) {
	tests := []struct {
		name        string
		cfg         Config
		wantErr     bool
		errContains []string
	}{
		{
			name: "valid configuration",
			cfg: Config{
				DatabaseUrl:   "postgres://user:pass@localhost:5432/spendgrid",
				AccessSecret:  testAccessSecret,
				RefreshSecret: testRefreshSecret,
			},
		},
		{
			name: "invalid access secret length",
			cfg: Config{
				DatabaseUrl:   "postgres://user:pass@localhost:5432/spendgrid",
				AccessSecret:  "too-short",
				RefreshSecret: testRefreshSecret,
			},
			wantErr:     true,
			errContains: []string{"Invalid access secret"},
		},
		{
			name: "invalid refresh secret length",
			cfg: Config{
				DatabaseUrl:   "postgres://user:pass@localhost:5432/spendgrid",
				AccessSecret:  testAccessSecret,
				RefreshSecret: "too-short",
			},
			wantErr:     true,
			errContains: []string{"Invalid refresh secret"},
		},
		{
			name: "missing database url",
			cfg: Config{
				DatabaseUrl:   "",
				AccessSecret:  testAccessSecret,
				RefreshSecret: testRefreshSecret,
			},
			wantErr:     true,
			errContains: []string{"No database connection string in env"},
		},
		{
			name:        "all required fields invalid",
			cfg:         Config{},
			wantErr:     true,
			errContains: []string{"Invalid access secret", "Invalid refresh secret", "No database connection string in env"},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := tt.cfg.validate()
			if tt.wantErr {
				require.Error(t, err)
				for _, msg := range tt.errContains {
					assert.ErrorContains(t, err, msg)
				}
				return
			}
			require.NoError(t, err)
		})
	}
}

func Test_getEnv(t *testing.T) {
	tests := []struct {
		name     string
		key      string
		envValue string
		setEnv   bool
		fallback string
		want     string
	}{
		{
			name:     "returns fallback when variable is unset",
			key:      "SPENDGRID_TEST_UNSET",
			setEnv:   false,
			fallback: "default-val",
			want:     "default-val",
		},
		{
			name:     "returns fallback when variable is empty",
			key:      "SPENDGRID_TEST_EMPTY",
			envValue: "",
			setEnv:   true,
			fallback: "default-val",
			want:     "default-val",
		},
		{
			name:     "returns environment value when set",
			key:      "SPENDGRID_TEST_SET",
			envValue: "configured-val",
			setEnv:   true,
			fallback: "default-val",
			want:     "configured-val",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if tt.setEnv {
				t.Setenv(tt.key, tt.envValue)
			}

			got := getEnv(tt.key, tt.fallback)
			assert.Equal(t, tt.want, got)
		})
	}
}
