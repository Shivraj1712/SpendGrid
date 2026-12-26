// Package handler exposes SpendGrid's HTTP handlers for user authentication, profile, and account routes.
package handler

import (
	"bytes"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/Shivraj1712/SpendGrid.git/internal/mocks"
	"github.com/Shivraj1712/SpendGrid.git/internal/models"
	"github.com/gofiber/fiber/v3"
	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
	"github.com/stretchr/testify/require"
)

func findCookie(cookies []*http.Cookie, name string) *http.Cookie {
	for _, c := range cookies {
		if c.Name == name {
			return c
		}
	}
	return nil
}

func TestNewUserHandler(t *testing.T) {
	mockServ := mocks.NewUserServInterface(t)
	h := NewUserHandler(mockServ)
	require.NotNil(t, h)
}

func Test_userHandler_Login(t *testing.T) {
	t.Run("returns 400 when login request fails validation", func(t *testing.T) {
		mockServ := mocks.NewUserServInterface(t)
		h := NewUserHandler(mockServ)
		app := newTestFiberApp(nil)
		app.Post("/user/login", h.Login())

		req := httptest.NewRequest(http.MethodPost, "/user/login", bytes.NewBufferString(`{"email":"bad-email","password":"short"}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusBadRequest, resp.StatusCode)
	})

	t.Run("returns 404 when service returns ErrNotFound", func(t *testing.T) {
		mockServ := mocks.NewUserServInterface(t)
		h := NewUserHandler(mockServ)
		app := newTestFiberApp(nil)
		app.Post("/user/login", h.Login())

		mockServ.On("LoginService", mock.Anything, "missing@example.com", "Password123").
			Return(nil, fiber.ErrNotFound).Once()

		req := httptest.NewRequest(http.MethodPost, "/user/login", bytes.NewBufferString(`{"email":"missing@example.com","password":"Password123"}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusNotFound, resp.StatusCode)
	})

	t.Run("returns 500 when service returns unexpected shape", func(t *testing.T) {
		mockServ := mocks.NewUserServInterface(t)
		h := NewUserHandler(mockServ)
		app := newTestFiberApp(nil)
		app.Post("/user/login", h.Login())

		mockServ.On("LoginService", mock.Anything, "user@example.com", "Password123").
			Return("unexpected-string", nil).Once()

		req := httptest.NewRequest(http.MethodPost, "/user/login", bytes.NewBufferString(`{"email":"user@example.com","password":"Password123"}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusInternalServerError, resp.StatusCode)
	})

	t.Run("returns 200 and sets refresh token cookie on success", func(t *testing.T) {
		mockServ := mocks.NewUserServInterface(t)
		h := NewUserHandler(mockServ)
		app := newTestFiberApp(nil)
		app.Post("/user/login", h.Login())

		userID := uuid.New()
		mockServ.On("LoginService", mock.Anything, "user@example.com", "Password123").
			Return(map[string]any{
				"token": "refresh-jwt-token",
				"user": map[string]any{
					"id":    userID,
					"email": "user@example.com",
					"name":  "Demo User",
				},
			}, nil).Once()

		req := httptest.NewRequest(http.MethodPost, "/user/login", bytes.NewBufferString(`{"email":"user@example.com","password":"Password123"}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusOK, resp.StatusCode)

		cookie := findCookie(resp.Cookies(), "SpendGrid_RefreshToken")
		require.NotNil(t, cookie)
		assert.Equal(t, "refresh-jwt-token", cookie.Value)
		assert.True(t, cookie.HttpOnly)

		body := decodeJSONBody(t, resp)
		assert.Equal(t, true, body["success"])
		userObj, ok := body["user"].(map[string]any)
		require.True(t, ok)
		assert.Equal(t, "user@example.com", userObj["email"])
	})
}

func Test_userHandler_Register(t *testing.T) {
	t.Run("returns 400 on invalid registration payload", func(t *testing.T) {
		mockServ := mocks.NewUserServInterface(t)
		h := NewUserHandler(mockServ)
		app := newTestFiberApp(nil)
		app.Post("/user/register", h.Register())

		req := httptest.NewRequest(http.MethodPost, "/user/register", bytes.NewBufferString(`{"name":"","email":"invalid","password":"123"}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusBadRequest, resp.StatusCode)
	})

	t.Run("returns 409 when user already exists", func(t *testing.T) {
		mockServ := mocks.NewUserServInterface(t)
		h := NewUserHandler(mockServ)
		app := newTestFiberApp(nil)
		app.Post("/user/register", h.Register())

		mockServ.On("SignUpService", mock.Anything, "Aarav", "aarav@example.com", "Password123").
			Return(nil, fiber.ErrConflict).Once()

		req := httptest.NewRequest(http.MethodPost, "/user/register", bytes.NewBufferString(`{"name":"Aarav","email":"aarav@example.com","password":"Password123"}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusConflict, resp.StatusCode)
	})

	t.Run("returns 201 and sets refresh token cookie on success", func(t *testing.T) {
		mockServ := mocks.NewUserServInterface(t)
		h := NewUserHandler(mockServ)
		app := newTestFiberApp(nil)
		app.Post("/user/register", h.Register())

		userID := uuid.New()
		mockServ.On("SignUpService", mock.Anything, "Aarav", "aarav@example.com", "Password123").
			Return(map[string]any{
				"token": "signup-jwt-token",
				"user": map[string]any{
					"id":    userID,
					"email": "aarav@example.com",
					"name":  "Aarav",
				},
			}, nil).Once()

		req := httptest.NewRequest(http.MethodPost, "/user/register", bytes.NewBufferString(`{"name":"Aarav","email":"aarav@example.com","password":"Password123"}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusCreated, resp.StatusCode)

		cookie := findCookie(resp.Cookies(), "SpendGrid_RefreshToken")
		require.NotNil(t, cookie)
		assert.Equal(t, "signup-jwt-token", cookie.Value)
		assert.True(t, cookie.HttpOnly)

		body := decodeJSONBody(t, resp)
		assert.Equal(t, true, body["success"])
	})
}

func Test_userHandler_Logout(t *testing.T) {
	mockServ := mocks.NewUserServInterface(t)
	h := NewUserHandler(mockServ)
	app := newTestFiberApp(nil)
	app.Post("/user/logout", h.Logout())

	req := httptest.NewRequest(http.MethodPost, "/user/logout", nil)
	resp, err := app.Test(req)
	require.NoError(t, err)
	assert.Equal(t, http.StatusOK, resp.StatusCode)

	accessCookie := findCookie(resp.Cookies(), "SpendGrid_AccessToken")
	refreshCookie := findCookie(resp.Cookies(), "SpendGrid_RefreshToken")
	require.NotNil(t, accessCookie)
	require.NotNil(t, refreshCookie)
	assert.Empty(t, accessCookie.Value)
	assert.Empty(t, refreshCookie.Value)

	body := decodeJSONBody(t, resp)
	assert.Equal(t, true, body["success"])
	assert.Equal(t, "Logout Successful", body["message"])
}

func Test_userHandler_GetUserProfile(t *testing.T) {
	userID := uuid.New()

	t.Run("returns 401 when userID is missing", func(t *testing.T) {
		mockServ := mocks.NewUserServInterface(t)
		h := NewUserHandler(mockServ)
		app := newTestFiberApp(nil)
		app.Get("/user/profile", h.GetUserProfile())

		req := httptest.NewRequest(http.MethodGet, "/user/profile", nil)
		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusUnauthorized, resp.StatusCode)
	})

	t.Run("returns 200 with user profile and stats", func(t *testing.T) {
		mockServ := mocks.NewUserServInterface(t)
		h := NewUserHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Get("/user/profile", h.GetUserProfile())

		mockServ.On("GetProfile", mock.Anything, userID).Return(map[string]any{
			"id":          userID,
			"name":        "Aarav",
			"email":       "aarav@example.com",
			"total_stats": models.TotalStats{TotalAmount: 1800, NoOfExpenses: 2},
		}, nil).Once()

		req := httptest.NewRequest(http.MethodGet, "/user/profile", nil)
		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusOK, resp.StatusCode)

		body := decodeJSONBody(t, resp)
		assert.Equal(t, true, body["success"])
		data, ok := body["data"].(map[string]any)
		require.True(t, ok)
		assert.Equal(t, "Aarav", data["name"])
	})
}

func Test_userHandler_DetailsUpdate(t *testing.T) {
	userID := uuid.New()

	t.Run("returns 401 when unauthorized", func(t *testing.T) {
		mockServ := mocks.NewUserServInterface(t)
		h := NewUserHandler(mockServ)
		app := newTestFiberApp(nil)
		app.Put("/user/profile", h.DetailsUpdate())

		req := httptest.NewRequest(http.MethodPut, "/user/profile", nil)
		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusUnauthorized, resp.StatusCode)
	})

	t.Run("returns 400 when payload fails validation", func(t *testing.T) {
		mockServ := mocks.NewUserServInterface(t)
		h := NewUserHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Put("/user/profile", h.DetailsUpdate())

		req := httptest.NewRequest(http.MethodPut, "/user/profile", bytes.NewBufferString(`{"name":"","email":"not-an-email"}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusBadRequest, resp.StatusCode)
	})

	t.Run("returns 200 and updated details on success", func(t *testing.T) {
		mockServ := mocks.NewUserServInterface(t)
		h := NewUserHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Put("/user/profile", h.DetailsUpdate())

		mockServ.On("UpdateDetailsService", mock.Anything, userID, "New Name", "new@example.com").
			Return(map[string]any{"name": "New Name", "email": "new@example.com"}, nil).Once()

		req := httptest.NewRequest(http.MethodPut, "/user/profile", bytes.NewBufferString(`{"name":"New Name","email":"new@example.com"}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusOK, resp.StatusCode)

		body := decodeJSONBody(t, resp)
		assert.Equal(t, true, body["success"])
		assert.Equal(t, "Details Updated Successfully", body["message"])
	})
}

func Test_userHandler_PasswordUpdate(t *testing.T) {
	userID := uuid.New()

	t.Run("returns 401 when unauthorized", func(t *testing.T) {
		mockServ := mocks.NewUserServInterface(t)
		h := NewUserHandler(mockServ)
		app := newTestFiberApp(nil)
		app.Put("/user/password", h.PasswordUpdate())

		req := httptest.NewRequest(http.MethodPut, "/user/password", nil)
		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusUnauthorized, resp.StatusCode)
	})

	t.Run("returns 400 when password is shorter than 8 characters", func(t *testing.T) {
		mockServ := mocks.NewUserServInterface(t)
		h := NewUserHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Put("/user/password", h.PasswordUpdate())

		req := httptest.NewRequest(http.MethodPut, "/user/password", bytes.NewBufferString(`{"password":"short"}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusBadRequest, resp.StatusCode)
	})

	t.Run("returns 200 when password update succeeds", func(t *testing.T) {
		mockServ := mocks.NewUserServInterface(t)
		h := NewUserHandler(mockServ)
		app := newTestFiberApp(&userID)
		app.Put("/user/password", h.PasswordUpdate())

		mockServ.On("UpdatePasswordService", mock.Anything, userID, "NewPassword@123").Return(nil).Once()

		req := httptest.NewRequest(http.MethodPut, "/user/password", bytes.NewBufferString(`{"password":"NewPassword@123"}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := app.Test(req)
		require.NoError(t, err)
		assert.Equal(t, http.StatusOK, resp.StatusCode)

		body := decodeJSONBody(t, resp)
		assert.Equal(t, true, body["success"])
		assert.Equal(t, "Password Updated Successfully", body["message"])
	})
}
