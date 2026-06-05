CREATE TABLE IF NOT EXISTS cms_user (
    id BIGSERIAL PRIMARY KEY,
    user_code VARCHAR(64) NOT NULL UNIQUE,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'ADMIN',
    del_flag BOOLEAN NOT NULL DEFAULT FALSE,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cms_folder (
    id BIGSERIAL PRIMARY KEY,
    folder_code VARCHAR(64) NOT NULL UNIQUE,
    parent_code VARCHAR(64),
    name VARCHAR(200) NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    del_flag BOOLEAN NOT NULL DEFAULT FALSE,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cms_article (
    id BIGSERIAL PRIMARY KEY,
    article_code VARCHAR(64) NOT NULL UNIQUE,
    folder_code VARCHAR(64),
    title VARCHAR(300) NOT NULL,
    content_md TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
    published_at TIMESTAMP NULL,
    del_flag BOOLEAN NOT NULL DEFAULT FALSE,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_cms_article_status CHECK (status IN ('DRAFT', 'PUBLISHED', 'OFFLINE'))
);

CREATE INDEX IF NOT EXISTS idx_cms_folder_parent_code ON cms_folder(parent_code);
CREATE INDEX IF NOT EXISTS idx_cms_article_folder_code ON cms_article(folder_code);
CREATE INDEX IF NOT EXISTS idx_cms_article_status ON cms_article(status);
CREATE INDEX IF NOT EXISTS idx_cms_article_title ON cms_article(title);
