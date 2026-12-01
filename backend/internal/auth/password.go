package auth

import "golang.org/x/crypto/bcrypt"

// GenerateHash hashes a plaintext user password with bcrypt's default cost before storing it.
func GenerateHash(password string) (string, error) {
	hashPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return "", err
	}
	return string(hashPassword), nil
}

// VerifyPassword compares a login password against the stored bcrypt hash.
func VerifyPassword(enteredPassword, userPassword string) error {
	err := bcrypt.CompareHashAndPassword([]byte(userPassword), []byte(enteredPassword))
	if err != nil {
		return err
	}
	return nil
}
