package validator

import "github.com/go-playground/validator/v10"

type ValidateStruct struct {
	tool *validator.Validate
}

func NewValidator() *ValidateStruct {
	return &ValidateStruct{
		tool: validator.New(),
	}
}

func (r *ValidateStruct) Validate(req any) error {
	return r.tool.Struct(req)
}
