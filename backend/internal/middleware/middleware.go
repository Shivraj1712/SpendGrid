// Package middleware provides HTTP cross-cutting concerns for SpendGrid (CORS, logging, recovery, rate limiting, and cookie auth).
package middleware

import (
	"log/slog"
	"net/http"
	"time"

	"github.com/Shivraj1712/SpendGrid.git/internal/auth"
	"github.com/Shivraj1712/SpendGrid.git/internal/config"
	"github.com/gofiber/fiber/v3"
	"github.com/gofiber/fiber/v3/middleware/cors"
	"github.com/gofiber/fiber/v3/middleware/limiter"
	"github.com/gofiber/fiber/v3/middleware/recover"
	"github.com/gofiber/fiber/v3/middleware/requestid"
)

// CORS allows credentialed requests from the SpendGrid frontend so auth cookies work cross-origin.
func CORS(FrontendOrigin string) fiber.Handler {
	return cors.New(cors.Config{
		AllowOrigins:     []string{FrontendOrigin},
		AllowMethods:     []string{http.MethodGet, http.MethodPost, http.MethodPut, http.MethodDelete, http.MethodOptions, http.MethodPatch},
		AllowCredentials: true,
		AllowHeaders:     []string{"X-Request-ID", "Content-Type", "Accept"},
	})
}

// RequestLogger logs each request with its correlation ID, resolved HTTP status, and duration.
func RequestLogger() fiber.Handler {
	return func(c fiber.Ctx) error {
		start := time.Now()
		requestID := requestid.FromContext(c)
		err := c.Next()

		status := c.Response().StatusCode()
		// When a handler returns a *fiber.Error, Fiber hasn't written the final status yet, so pull it from the error.
		if value, check := err.(*fiber.Error); check {
			status = value.Code
		}

		slog.Info("Request Info",
			"request_id", requestID,
			"path", c.Path(),
			"status", status,
			"method", c.Method(),
			"time", time.Since(start).String(),
		)
		return err
	}
}

func Recover() fiber.Handler {
	return recover.New(recover.Config{
		EnableStackTrace: true,
	})
}

// ErrorHandler formats all unhandled or Fiber errors into SpendGrid's standard JSON error payload.
func ErrorHandler(c fiber.Ctx, err error) error {
	code := fiber.StatusInternalServerError
	message := "Internal Server Error"

	if Err, check := err.(*fiber.Error); check {
		code = Err.Code
		message = Err.Message
	}
	return c.Status(code).JSON(fiber.Map{
		"success":    false,
		"message":    message,
		"request_id": requestid.FromContext(c),
	})
}

// RateLimiter caps clients at 60 requests per minute to protect API endpoints from bursts.
func RateLimiter() fiber.Handler {
	return limiter.New(limiter.Config{
		Max:        60,
		Expiration: 1 * time.Minute,
		LimitReached: func(c fiber.Ctx) error {
			return c.Status(fiber.StatusTooManyRequests).JSON(fiber.Map{
				"success": false,
				"message": "Too many request at once! try again later.",
			})
		},
	})
}

// Authenticate verifies the user's HTTP-only JWT cookies and silently rotates both tokens when only the refresh token is valid.
func Authenticate(cfg *config.Config) fiber.Handler {
	return func(c fiber.Ctx) error {
		token := auth.NewtokenProvider(cfg.AccessSecret, cfg.RefreshSecret)

		accessToken := c.Cookies("SpendGrid_AccessToken", "")
		if accessToken != "" {
			userID, err := token.VerifyToken(accessToken, false)
			if err == nil {
				c.Locals("userID", userID)
				return c.Next()
			}
		}

		// Access token is missing or expired; fall back to the refresh token and issue a fresh pair.
		refreshToken := c.Cookies("SpendGrid_RefreshToken", "")
		if refreshToken == "" {
			return fiber.ErrUnauthorized
		}
		userID, err := token.VerifyToken(refreshToken, true)
		if err != nil {
			return fiber.ErrUnauthorized
		}

		c.Locals("userID", userID)
		newAccessToken, err := token.GenerateToken(userID, false)
		if err != nil {
			return err
		}
		newRefreshToken, err := token.GenerateToken(userID, true)
		if err != nil {
			return err
		}

		c.Cookie(&fiber.Cookie{
			Name:     "SpendGrid_AccessToken",
			Path:     "/",
			Value:    newAccessToken,
			Expires:  time.Now().Add(15 * time.Minute),
			HTTPOnly: true,
			SameSite: fiber.CookieSameSiteLaxMode,
			Secure:   false,
		})

		c.Cookie(&fiber.Cookie{
			Name:     "SpendGrid_RefreshToken",
			Path:     "/",
			Value:    newRefreshToken,
			Expires:  time.Now().Add(72 * time.Hour),
			HTTPOnly: true,
			SameSite: fiber.CookieSameSiteLaxMode,
			Secure:   false,
		})
		return c.Next()
	}
}
