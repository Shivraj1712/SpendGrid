// Package repository implements PostgreSQL persistence for SpendGrid users and expenses.
package repository

import (
	"context"
	"time"

	"github.com/Shivraj1712/SpendGrid.git/internal/models"
	"github.com/gofiber/fiber/v3"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// UserRepoInterface defines database operations for SpendGrid user accounts.
type UserRepoInterface interface {
	CreateUser(ctx context.Context, user models.User) error
	GetUserByEmail(ctx context.Context, email string) (models.User, error)
	GetUserByID(ctx context.Context, userID uuid.UUID) (models.User, error)
	UpdateUserDetails(ctx context.Context, userID uuid.UUID, name *string, email *string) (models.User, error)
	UpdateUserPassword(ctx context.Context, userID uuid.UUID, password string) error
}

// returnUserQuery keeps RETURNING column order aligned with models.User for pgx.RowToStructByPos.
const returnUserQuery string = " RETURNING id,name,email,password_hash,created_at,updated_at;"

type userRepoHandler struct {
	db *pgxpool.Pool
}

func NewUserRepository(DB *pgxpool.Pool) UserRepoInterface {
	return &userRepoHandler{
		db: DB,
	}
}

func (r *userRepoHandler) CreateUser(ctx context.Context, user models.User) error {
	query := `INSERT INTO "users" VALUES ($1,$2,$3,$4,$5,$6);`
	_, err := r.db.Exec(ctx, query, user.ID, user.Name, user.Email, user.PasswordHash, user.CreatedAt, user.UpdatedAt)
	if err != nil {
		return err
	}
	return nil
}

func (r *userRepoHandler) GetUserByEmail(ctx context.Context, email string) (models.User, error) {
	query := `SELECT * FROM "users" WHERE email = $1;`
	data, err := r.db.Query(ctx, query, email)
	if err != nil {
		return models.User{}, err
	}
	return pgx.CollectOneRow(data, pgx.RowToStructByPos[models.User])
}

func (r *userRepoHandler) GetUserByID(ctx context.Context, userID uuid.UUID) (models.User, error) {
	query := `SELECT * FROM "users" WHERE id = $1;`
	data, err := r.db.Query(ctx, query, userID)
	if err != nil {
		return models.User{}, err
	}
	return pgx.CollectOneRow(data, pgx.RowToStructByPos[models.User])
}

// UpdateUserDetails updates name, email, or both depending on which pointers are non-nil.
func (r *userRepoHandler) UpdateUserDetails(ctx context.Context, userID uuid.UUID, name *string, email *string) (models.User, error) {
	if name == nil && email == nil {
		return models.User{}, fiber.ErrBadRequest
	}
	updateTime := time.Now()
	query := ""
	if name != nil && email == nil {
		query = `UPDATE "users" SET name = $1, updated_at = $2 WHERE id = $3` + returnUserQuery
		data, err := r.db.Query(ctx, query, name, updateTime, userID)
		if err != nil {
			return models.User{}, err
		}
		return pgx.CollectOneRow(data, pgx.RowToStructByPos[models.User])
	} else if name == nil && email != nil {
		query = `UPDATE "users" SET email = $1 , updated_at = $2 WHERE id = $3` + returnUserQuery
		data, err := r.db.Query(ctx, query, email, updateTime, userID)
		if err != nil {
			return models.User{}, err
		}
		return pgx.CollectOneRow(data, pgx.RowToStructByPos[models.User])
	} else {
		query = `UPDATE "users" SET name = $1 , email = $2 , updated_at = $3 WHERE id = $4` + returnUserQuery
		data, err := r.db.Query(ctx, query, name, email, updateTime, userID)
		if err != nil {
			return models.User{}, err
		}
		return pgx.CollectOneRow(data, pgx.RowToStructByPos[models.User])
	}
}

func (r *userRepoHandler) UpdateUserPassword(ctx context.Context, userID uuid.UUID, password string) error {
	updateTime := time.Now()
	query := `UPDATE "users" SET password_hash = $1 , updated_at = $2 WHERE id = $3` + returnUserQuery
	_, err := r.db.Exec(ctx, query, password, updateTime, userID)
	if err != nil {
		return err
	}
	return nil
}
