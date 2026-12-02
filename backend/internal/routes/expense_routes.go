package routes

import (
	"github.com/Shivraj1712/SpendGrid.git/internal/config"
	"github.com/Shivraj1712/SpendGrid.git/internal/handler"
	"github.com/Shivraj1712/SpendGrid.git/internal/middleware"
	"github.com/Shivraj1712/SpendGrid.git/internal/repository"
	"github.com/Shivraj1712/SpendGrid.git/internal/service"
	"github.com/gofiber/fiber/v3"
	"github.com/jackc/pgx/v5/pgxpool"
)

func ExpenseRoutes(app *fiber.App, db *pgxpool.Pool, cfg *config.Config) {
	repo := repository.NewExpenseRepository(db)
	serv := service.NewExpenseService(repo)
	handler := handler.NewExpenseHandler(serv)
	crud := app.Group("/api/v2/expense", middleware.Authenticate(cfg))
	// Setup Routes
	crud.Get("/", handler.Read())
	crud.Post("/", handler.Create())
	crud.Put("/:id", handler.Update())
	crud.Delete("/:id", handler.Delete())
	crud.Get("/search", handler.Search())
	crud.Get("/filter", handler.Filter())
}
