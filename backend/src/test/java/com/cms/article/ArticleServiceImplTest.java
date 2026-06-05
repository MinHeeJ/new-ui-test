package com.cms.article;

import com.cms.common.BusinessException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;

import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@SpringBootTest(classes = ArticleServiceImpl.class)
class ArticleServiceImplTest {

    @Autowired
    private ArticleServiceImpl articleService;

    @MockBean
    private ArticleMapper articleMapper;

    @Test
    @DisplayName("create - status=DRAFT, articleCode=UUID, publishedAt=null로 생성한다")
    void createSetsDraftStatusAndUuidArticleCode() {
        when(articleMapper.selectByCode(any(String.class))).thenAnswer(invocation -> {
            Article saved = article("old-code", "title", "content", "PUBLISHED");
            saved.setId(1L);
            saved.setArticleCode(invocation.getArgument(0));
            saved.setStatus("DRAFT");
            saved.setPublishedAt(null);
            return saved;
        });
        Article input = article("client-code", "title", "content", "PUBLISHED");
        input.setId(99L);
        input.setPublishedAt(LocalDateTime.now());

        Article result = articleService.create(input);

        ArgumentCaptor<Article> captor = ArgumentCaptor.forClass(Article.class);
        verify(articleMapper).insertArticle(captor.capture());
        Article inserted = captor.getValue();
        assertThat(inserted.getId()).isNull();
        assertThat(inserted.getArticleCode()).isNotBlank();
        assertThat(inserted.getArticleCode()).isNotEqualTo("client-code");
        assertThat(inserted.getStatus()).isEqualTo("DRAFT");
        assertThat(inserted.getPublishedAt()).isNull();
        assertThat(result.getArticleCode()).isEqualTo(inserted.getArticleCode());
        assertThat(result.getStatus()).isEqualTo("DRAFT");
    }

    @Test
    @DisplayName("update - PUBLISHED 게시글을 수정하면 DRAFT로 리셋하고 publishedAt을 제거한다")
    void updateResetsPublishedArticleToDraft() {
        Article existing = article("article-1", "old title", "old content", "PUBLISHED");
        existing.setPublishedAt(LocalDateTime.now());
        Article afterUpdate = article("article-1", "new title", "new content", "DRAFT");
        when(articleMapper.selectByCode("article-1")).thenReturn(existing, afterUpdate);

        Article result = articleService.update("article-1", article(null, "new title", "new content", null));

        ArgumentCaptor<Article> captor = ArgumentCaptor.forClass(Article.class);
        verify(articleMapper).updateArticle(captor.capture());
        Article updated = captor.getValue();
        assertThat(updated.getTitle()).isEqualTo("new title");
        assertThat(updated.getContentMd()).isEqualTo("new content");
        assertThat(updated.getStatus()).isEqualTo("DRAFT");
        assertThat(updated.getPublishedAt()).isNull();
        assertThat(result.getStatus()).isEqualTo("DRAFT");
    }

    @Test
    @DisplayName("publish - DRAFT 게시글을 PUBLISHED로 변경하고 publishedAt을 설정한다")
    void publishChangesDraftArticleToPublished() {
        Article draft = article("article-1", "title", "content", "DRAFT");
        Article published = article("article-1", "title", "content", "PUBLISHED");
        published.setPublishedAt(LocalDateTime.now());
        when(articleMapper.selectByCode("article-1")).thenReturn(draft, published);

        Article result = articleService.publish("article-1");

        ArgumentCaptor<Article> captor = ArgumentCaptor.forClass(Article.class);
        verify(articleMapper).updateArticle(captor.capture());
        assertThat(captor.getValue().getStatus()).isEqualTo("PUBLISHED");
        assertThat(captor.getValue().getPublishedAt()).isNotNull();
        assertThat(result.getStatus()).isEqualTo("PUBLISHED");
    }

    @Test
    @DisplayName("publish - DRAFT가 아니면 발행할 수 없다")
    void publishThrowsWhenArticleIsNotDraft() {
        when(articleMapper.selectByCode("article-1")).thenReturn(article("article-1", "title", "content", "OFFLINE"));

        assertThatThrownBy(() -> articleService.publish("article-1"))
                .isInstanceOf(BusinessException.class)
                .hasMessage("Only DRAFT article can be published");
    }

    @Test
    @DisplayName("offline - PUBLISHED 게시글만 OFFLINE으로 변경한다")
    void offlineChangesPublishedArticleToOffline() {
        Article published = article("article-1", "title", "content", "PUBLISHED");
        Article offline = article("article-1", "title", "content", "OFFLINE");
        when(articleMapper.selectByCode("article-1")).thenReturn(published, offline);

        Article result = articleService.offline("article-1");

        ArgumentCaptor<Article> captor = ArgumentCaptor.forClass(Article.class);
        verify(articleMapper).updateArticle(captor.capture());
        assertThat(captor.getValue().getStatus()).isEqualTo("OFFLINE");
        assertThat(result.getStatus()).isEqualTo("OFFLINE");
    }

    @Test
    @DisplayName("offline - PUBLISHED가 아니면 오프라인 전환에 실패한다")
    void offlineThrowsWhenArticleIsNotPublished() {
        when(articleMapper.selectByCode("article-1")).thenReturn(article("article-1", "title", "content", "DRAFT"));

        assertThatThrownBy(() -> articleService.offline("article-1"))
                .isInstanceOf(BusinessException.class)
                .hasMessage("Only PUBLISHED article can be offline");
    }

    @Test
    @DisplayName("delete - 게시글 존재 확인 후 논리 삭제한다")
    void deleteChecksArticleAndLogicalDeletes() {
        when(articleMapper.selectByCode("article-1")).thenReturn(article("article-1", "title", "content", "DRAFT"));

        articleService.delete("article-1");

        verify(articleMapper).logicalDeleteByCode("article-1");
    }

    @Test
    @DisplayName("search - 키워드가 2자 미만이면 빈 목록을 반환한다")
    void searchReturnsEmptyListWhenKeywordIsTooShort() {
        assertThat(articleService.search("c", false)).isEmpty();
        assertThat(articleService.search(" ", false)).isEmpty();
    }

    @Test
    @DisplayName("search - 키워드를 trim하고 portalMode를 전달한다")
    void searchDelegatesTrimmedKeywordAndPortalMode() {
        List<Article> expected = List.of(article("article-1", "CMS", "content", "PUBLISHED"));
        when(articleMapper.search("cms", true)).thenReturn(expected);

        List<Article> result = articleService.search(" cms ", true);

        assertThat(result).isEqualTo(expected);
        verify(articleMapper).search(eq("cms"), eq(true));
    }

    @Test
    @DisplayName("getByCode - 게시글이 없으면 실패한다")
    void getByCodeThrowsWhenArticleDoesNotExist() {
        when(articleMapper.selectByCode("missing")).thenReturn(null);

        assertThatThrownBy(() -> articleService.getByCode("missing"))
                .isInstanceOf(BusinessException.class)
                .hasMessage("Article not found");
    }

    private Article article(String articleCode, String title, String contentMd, String status) {
        Article article = new Article();
        article.setArticleCode(articleCode);
        article.setFolderCode("folder-1");
        article.setTitle(title);
        article.setContentMd(contentMd);
        article.setStatus(status);
        return article;
    }
}
