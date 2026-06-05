package com.cms.article;

import java.util.List;

public interface ArticleService {
    Article getByCode(String articleCode);

    Article create(Article article);

    Article update(String articleCode, Article article);

    void delete(String articleCode);

    Article publish(String articleCode);

    Article offline(String articleCode);

    List<Article> search(String keyword, Boolean portalMode);
}
