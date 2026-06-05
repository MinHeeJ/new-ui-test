INSERT INTO cms_user (user_code, username, password, role, created_by, updated_by)
VALUES ('USER_ADMIN', 'admin', '$2a$10$16cmmbvTocQbLNQ1EJD0Rem1UTQBcnW3Wv2YvjR0VGzAgTbmkmMhO', 'ADMIN', 'system', 'system')
ON CONFLICT (username) DO NOTHING;

INSERT INTO cms_folder (folder_code, parent_code, name, sort_order, created_by, updated_by)
VALUES
    ('FOLDER_NOTICE', NULL, '공지사항', 1, 'system', 'system'),
    ('FOLDER_GUIDE', NULL, '가이드', 2, 'system', 'system'),
    ('FOLDER_NEWS', NULL, '뉴스', 3, 'system', 'system')
ON CONFLICT (folder_code) DO NOTHING;

INSERT INTO cms_article (article_code, folder_code, title, content_md, status, published_at, created_by, updated_by)
VALUES
    ('ARTICLE_WELCOME', 'FOLDER_NOTICE', 'CMS MVP에 오신 것을 환영합니다', '# CMS MVP\n\nDocker Compose로 실행되는 Spring Boot + React + PostgreSQL 기반 CMS입니다.', 'PUBLISHED', CURRENT_TIMESTAMP, 'system', 'system'),
    ('ARTICLE_DRAFT_SAMPLE', 'FOLDER_GUIDE', '초안 샘플 게시글', '# 초안\n\n이 게시글은 관리자 영역에서만 확인되는 DRAFT 샘플입니다.', 'DRAFT', NULL, 'system', 'system'),
    ('ARTICLE_OFFLINE_SAMPLE', 'FOLDER_NEWS', '오프라인 샘플 게시글', '# 오프라인\n\n이 게시글은 포털에서 노출되지 않는 OFFLINE 샘플입니다.', 'OFFLINE', NULL, 'system', 'system')
ON CONFLICT (article_code) DO NOTHING;
