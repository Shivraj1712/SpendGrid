package validator

type LoginRequest struct {
	Email    string `json:"email" form:"email" validate:"required,email"`
	Password string `json:"password" form:"password" validate:"required,min=8"`
}

type RegisterRequest struct {
	Name     string `json:"name" form:"name" validate:"required,min=1"`
	Email    string `json:"email" form:"email" validate:"required,email"`
	Password string `json:"password" form:"password" validate:"required,min=8"`
}

type UserDetailsRequest struct {
	Name  string `json:"name" form:"name" validate:"required,min=1"`
	Email string `json:"email" form:"email" validate:"required,email"`
}

type UpdatePasswordRequest struct {
	Password string `json:"password" form:"password" validate:"required,min=8"`
}

type CreateExpenseRequest struct {
	Title       string `json:"title" form:"title" validate:"required,min=3,max=50"`
	Description string `json:"description" form:"description" validate:"required"`
	Category    string `json:"category" form:"category" validate:"required"`
	Amount      int64  `json:"amount" form:"amount" validate:"required,gt=0"`
}

type UpdateExpenseRequest struct {
	Title       string `json:"title" form:"title" validate:"required,min=3,max=50"`
	Description string `json:"description" form:"description" validate:"required"`
	Category    string `json:"category" form:"category" validate:"required"`
	Amount      int64  `json:"amount" form:"amount" validate:"required,gt=0"`
}
