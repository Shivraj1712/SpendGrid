// Package app wires together SpendGrid's Fiber server, configuration, and database pool.
package app

import (
	"context"
	"time"

	"github.com/Shivraj1712/SpendGrid.git/internal/config"
	"github.com/Shivraj1712/SpendGrid.git/internal/database"
	"github.com/Shivraj1712/SpendGrid.git/internal/middleware"
	"github.com/gofiber/fiber/v3"
	"github.com/gofiber/fiber/v3/middleware/requestid"
	"github.com/jackc/pgx/v5/pgxpool"
)

// App holds the core runtime dependencies shared across the SpendGrid server.
type App struct {
	Fiber *fiber.App
	Cfg   *config.Config
	DB    *pgxpool.Pool
}

// New initializes the Fiber instance, connects to PostgreSQL, and attaches global middlewares and hooks.
func New(cfg *config.Config) (*App, error) {
	app := fiber.New(fiber.Config{
		AppName:       "SpendGrid API",
		ReadTimeout:   3 * time.Second,
		WriteTimeout:  5 * time.Second,
		ErrorHandler:  middleware.ErrorHandler,
		StrictRouting: true,
		BodyLimit:     5 * 1024 * 1024,
	})
	application := App{
		Fiber: app,
		Cfg:   cfg,
	}

	// Bound the initial DB connection attempt so startup fails fast if Postgres is unreachable.
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	db, err := database.ConnectPostgres(ctx, cfg.DatabaseUrl)
	if err != nil {
		return nil, err
	}

	application.DB = db
	application.middlewares()
	application.hooks()
	return &application, nil
}

// hooks ensures the database pool is closed once Fiber finishes draining connections.
func (r *App) hooks() {
	r.Fiber.Hooks().OnPostShutdown(func(err error) error {
		if r.DB != nil {
			r.DB.Close()
		}
		return err
	})
}

func (r *App) Shutdown(ctx context.Context) error {
	return r.Fiber.ShutdownWithContext(ctx)
}

// middlewares registers the global middleware stack in execution order.
func (r *App) middlewares() {
	r.Fiber.Use(middleware.CORS(r.Cfg.FrontendOrigin))
	r.Fiber.Use(requestid.New())
	r.Fiber.Use(middleware.RequestLogger())
	r.Fiber.Use(middleware.Recover())
	r.Fiber.Use(middleware.RateLimiter())
}
