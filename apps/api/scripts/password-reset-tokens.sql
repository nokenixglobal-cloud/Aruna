-- Run once against the application's PostgreSQL database.
-- Tokens are stored only as SHA-256 hashes and expire at the application layer.
CREATE TABLE IF NOT EXISTS core.password_reset_tokens (
  token_hash TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES core.users(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL CHECK (purpose IN ('first_login', 'forgot_password')),
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_purpose
  ON core.password_reset_tokens (user_id, purpose)
  WHERE used_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_expiry
  ON core.password_reset_tokens (expires_at);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_request_rate
  ON core.password_reset_tokens (user_id, purpose, created_at DESC);
