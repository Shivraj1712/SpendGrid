// Package main is the entrypoint for the SpendGrid API server.
package main

import (
	"context"
	"log/slog"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/Shivraj1712/SpendGrid.git/internal/app"
	"github.com/Shivraj1712/SpendGrid.git/internal/config"
)

func main() {
	// Use structured JSON logs across the backend for easier parsing in containers.
	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stdout, nil)))

	cfg, err := config.Fetch()
	if err != nil {
		slog.Error("Failed to setup the Configuration", "ERROR: ", err.Error())
		os.Exit(1)
	}
	server, err := app.New(cfg)
	if err != nil {
		slog.Error("Failed to setup the Server", "ERROR: ", err.Error())
		os.Exit(1)
	}

	// Run the HTTP server in a goroutine so the main goroutine can wait for shutdown signals.
	go func() {
		if err := server.Fiber.Listen(":" + cfg.Port); err != nil {
			slog.Error("Failed to Start the Server", "ERROR: ", err.Error())
			os.Exit(1)
		}
	}()
	slog.Info("Server Error On Port: " + cfg.Port)

	// Block until SIGINT or SIGTERM arrives, then give active requests up to 10s to finish.
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, os.Interrupt, syscall.SIGTERM)
	<-quit
	signal.Stop(quit)

	shutdownCtx, stop := context.WithTimeout(context.Background(), 10*time.Second)
	defer stop()
	if err := server.Shutdown(shutdownCtx); err != nil {
		slog.Error("Graceful Shutdown failed!", "ERROR: ", err.Error())
	} else {
		slog.Error("Graceful Shutdown Successful!")
	}
}
