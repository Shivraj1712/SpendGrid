-- migrate:up

CREATE TABLE "users" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL CHECK(length(trim(name)) > 0),
    email TEXT NOT NULL UNIQUE CHECK(length(trim(email)) > 0), 
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NULL
);

CREATE TABLE "expenses" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES "users"(id) ON DELETE CASCADE,
    title TEXT NOT NULL CHECK(length(trim(title)) > 0 AND length(title) < 100),
    description TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'others' ,
    amount BIGINT NOT NULL CHECK(amount > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NULL
);

CREATE INDEX idx_expense_userid_created_at ON "expenses"(user_id,created_at DESC);

CREATE INDEX idx_expense_userid_category ON "expenses"(user_id,category);
-- migrate:down

DROP TABLE IF EXISTS "expenses";
DROP TABLE IF EXISTS "users";