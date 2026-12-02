// Package handler exposes SpendGrid's HTTP handlers for user authentication, profile, and account routes.
package handler

import (
	"net/http"
	"time"

	"github.com/Shivraj1712/SpendGrid.git/internal/service"
	"github.com/Shivraj1712/SpendGrid.git/internal/validator"
	"github.com/gofiber/fiber/v3"
	"github.com/google/uuid"
)

type UserInterface interface {
	Login() fiber.Handler
	Register() fiber.Handler
	Logout() fiber.Handler
	GetUserProfile() fiber.Handler
	DetailsUpdate() fiber.Handler
	PasswordUpdate() fiber.Handler
}

type userHandler struct {
	serv service.UserServInterface
}

func NewUserHandler(Service service.UserServInterface) UserInterface {
	return &userHandler{
		serv: Service,
	}
}

func (r *userHandler) Login() fiber.Handler {
	return func(c fiber.Ctx) error {
		var req validator.LoginRequest
		if err := c.Bind().Body(&req); err != nil {
			return fiber.NewError(http.StatusBadRequest, err.Error())
		}
		data, err := r.serv.LoginService(c.Context(), req.Email, req.Password)
		if err != nil {
			return err
		}
		res, check := data.(map[string]any)
		if !check {
			return fiber.ErrInternalServerError
		}
		token, _ := res["token"].(string)
		userData, _ := res["user"].(map[string]any)
		c.Cookie(&fiber.Cookie{
			Name:     "SpendGrid_RefreshToken",
			Value:    token,
			Path:     "/",
			Expires:  time.Now().Add(72 * time.Hour),
			Secure:   true,
			HTTPOnly: true,
			SameSite: fiber.CookieSameSiteNoneMode,
		})
		return c.Status(http.StatusOK).JSON(fiber.Map{
			"user":    userData,
			"success": true,
		})
	}
}
func (r *userHandler) Register() fiber.Handler {
	return func(c fiber.Ctx) error {
		var req validator.RegisterRequest
		if err := c.Bind().Body(&req); err != nil {
			return fiber.NewError(http.StatusBadRequest, err.Error())
		}
		data, err := r.serv.SignUpService(c.Context(), req.Name, req.Email, req.Password)
		if err != nil {
			return err
		}
		res, check := data.(map[string]any)
		if !check {
			return fiber.ErrInternalServerError
		}
		token, _ := res["token"].(string)
		userData, _ := res["user"].(map[string]any)
		c.Cookie(&fiber.Cookie{
			Name:     "SpendGrid_RefreshToken",
			Value:    token,
			Path:     "/",
			Expires:  time.Now().Add(72 * time.Hour),
			Secure:   true,
			HTTPOnly: true,
			SameSite: fiber.CookieSameSiteNoneMode,
		})
		return c.Status(http.StatusCreated).JSON(fiber.Map{
			"user":    userData,
			"success": true,
		})
	}
}
func (r *userHandler) Logout() fiber.Handler {
	return func(c fiber.Ctx) error {
		c.Cookie(&fiber.Cookie{
			Name:     "SpendGrid_AccessToken",
			Value:    "",
			Path:     "/",
			Expires:  time.Now().Add(-1 * time.Hour),
			HTTPOnly: true,
			SameSite: fiber.CookieSameSiteNoneMode,
			Secure:   true,
		})
		c.Cookie(&fiber.Cookie{
			Name:     "SpendGrid_RefreshToken",
			Value:    "",
			Path:     "/",
			Expires:  time.Now().Add(-1 * time.Hour),
			HTTPOnly: true,
			SameSite: fiber.CookieSameSiteNoneMode,
			Secure:   true,
		})
		return c.Status(http.StatusOK).JSON(fiber.Map{
			"success": true,
			"message": "Logout Successful",
		})
	}
}
func (r *userHandler) GetUserProfile() fiber.Handler {
	return func(c fiber.Ctx) error {
		userID, authorized := c.Locals("userID").(uuid.UUID)
		if !authorized {
			return fiber.ErrUnauthorized
		}
		data, err := r.serv.GetProfile(c.Context(), userID)
		if err != nil {
			return err
		}
		return c.Status(http.StatusOK).JSON(fiber.Map{
			"success": true,
			"data":    data,
		})
	}
}
func (r *userHandler) DetailsUpdate() fiber.Handler {
	return func(c fiber.Ctx) error {
		userID, authorized := c.Locals("userID").(uuid.UUID)
		if !authorized {
			return fiber.ErrUnauthorized
		}
		var req validator.UserDetailsRequest
		if err := c.Bind().Body(&req); err != nil {
			return fiber.NewError(http.StatusBadRequest, err.Error())
		}
		data, err := r.serv.UpdateDetailsService(c.Context(), userID, req.Name, req.Email)
		if err != nil {
			return err
		}
		return c.Status(http.StatusOK).JSON(fiber.Map{
			"success": true,
			"data":    data,
			"message": "Details Updated Successfully",
		})
	}
}
func (r *userHandler) PasswordUpdate() fiber.Handler {
	return func(c fiber.Ctx) error {
		userID, authorized := c.Locals("userID").(uuid.UUID)
		if !authorized {
			return fiber.ErrUnauthorized
		}
		var req validator.UpdatePasswordRequest
		if err := c.Bind().Body(&req); err != nil {
			return fiber.NewError(http.StatusBadRequest, err.Error())
		}
		err := r.serv.UpdatePasswordService(c.Context(), userID, req.Password)
		if err != nil {
			return err
		}
		return c.Status(http.StatusOK).JSON(fiber.Map{
			"success": true,
			"message": "Password Updated Successfully",
		})
	}
}
