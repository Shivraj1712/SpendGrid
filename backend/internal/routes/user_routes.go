package routes

import (
	"github.com/Shivraj1712/SpendGrid.git/internal/auth"
	"github.com/Shivraj1712/SpendGrid.git/internal/config"
	"github.com/Shivraj1712/SpendGrid.git/internal/handler"
	"github.com/Shivraj1712/SpendGrid.git/internal/middleware"
	"github.com/Shivraj1712/SpendGrid.git/internal/repository"
	"github.com/Shivraj1712/SpendGrid.git/internal/service"
	"github.com/gofiber/fiber/v3"
	"github.com/jackc/pgx/v5/pgxpool"
)

func UserRoutes(app *fiber.App, cfg *config.Config, db *pgxpool.Pool, access_secret, refresh_secret string) {
	token := auth.NewtokenProvider(access_secret, refresh_secret)
	userRepo := repository.NewUserRepository(db)
	expenseRepo := repository.NewExpenseRepository(db)
	serv := service.NewUserService(userRepo, expenseRepo, token)
	handler := handler.NewUserHandler(serv)

	public := app.Group("/api/v2/user")
	// Setup for public routes
	public.Post("/login", handler.Login())
	public.Post("/register", handler.Register())

	protected := app.Group("/api/v2/user")
	// Setup for protected routes
	protected.Post("/logout", middleware.Authenticate(cfg), handler.Logout())
	protected.Get("/profile", middleware.Authenticate(cfg), handler.GetUserProfile())
	protected.Put("/profile", middleware.Authenticate(cfg), handler.DetailsUpdate())
	protected.Put("/password", middleware.Authenticate(cfg), handler.PasswordUpdate())
}
