package com.cms.article;

import com.cms.common.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ArticleServiceImpl implements ArticleService {
    private final ArticleMapper articleMapper;

    @Override
    public Article getByCode(String articleCode) {
        Article article = articleMapper.selectByCode(articleCode);
        if (article == null) {
            throw new BusinessException(404, "Article not found");
        }
        return article;
    }

    @Override
    @Transactional
    public Article create(Article article) {
        article.setId(null);
        article.setArticleCode(UUID.randomUUID().toString());
        article.setStatus("DRAFT");
        article.setPublishedAt(null);
        articleMapper.insertArticle(article);
        return getByCode(article.getArticleCode());
    }

    @Override
    @Transactional
    public Article update(String articleCode, Article article) {
        Article existing = getByCode(articleCode);
        existing.setFolderCode(article.getFolderCode());
        existing.setTitle(article.getTitle());
        existing.setContentMd(article.getContentMd());
        if ("PUBLISHED".equals(existing.getStatus())) {
            existing.setStatus("DRAFT");
            existing.setPublishedAt(null);
        }
        articleMapper.updateArticle(existing);
        return getByCode(articleCode);
    }

    @Override
    @Transactional
    public void delete(String articleCode) {
        getByCode(articleCode);
        articleMapper.logicalDeleteByCode(articleCode);
    }

    @Override
    @Transactional
    public Article publish(String articleCode) {
        Article article = getByCode(articleCode);
        if ("PUBLISHED".equals(article.getStatus())) {
            throw new BusinessException("Already published article cannot be published again");
        }
        if (!"DRAFT".equals(article.getStatus())) {
            throw new BusinessException("Only DRAFT article can be published");
        }
        article.setStatus("PUBLISHED");
        article.setPublishedAt(LocalDateTime.now());
        articleMapper.updateArticle(article);
        return getByCode(articleCode);
    }

    @Override
    @Transactional
    public Article offline(String articleCode) {
        Article article = getByCode(articleCode);
        if (!"PUBLISHED".equals(article.getStatus())) {
            throw new BusinessException("Only PUBLISHED article can be offline");
        }
        article.setStatus("OFFLINE");
        articleMapper.updateArticle(article);
        return getByCode(articleCode);
    }

    @Override
    public List<Article> search(String keyword, Boolean portalMode) {
        if (!StringUtils.hasText(keyword) || keyword.trim().length() < 2) {
            return List.of();
        }
        return articleMapper.search(keyword.trim(), Boolean.TRUE.equals(portalMode));
    }
}
