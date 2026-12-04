CREATE TABLE password_reset_grants (
    token_hash BYTEA PRIMARY KEY
        CHECK (octet_length(token_hash) = 32),
    challenge_id UUID NOT NULL UNIQUE
        REFERENCES password_reset_challenges(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    CHECK (expires_at > created_at)
);