package com.cms.article;

import com.cms.auth.JwtAuthenticationFilter;
import com.cms.auth.JwtTokenProvider;
import com.cms.common.GlobalExceptionHandler;
import com.cms.config.SecurityConfig;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ArticleController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, GlobalExceptionHandler.class})
class ArticleControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ArticleService articleService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @BeforeEach
    void setUpJwt() {
        when(jwtTokenProvider.validateToken("valid-token")).thenReturn(true);
        when(jwtTokenProvider.getUsername("valid-token")).thenReturn("admin");
        when(jwtTokenProvider.getRole("valid-token")).thenReturn("ADMIN");
    }

    @Test
    @DisplayName("GET /api/articles/{articleCode} - 게시글 상세를 조회한다")
    void getDetailReturnsArticle() throws Exception {
        when(articleService.getByCode("article-1")).thenReturn(article("article-1", "title", "content", "PUBLISHED"));

        mockMvc.perform(get("/api/articles/article-1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.articleCode").value("article-1"))
                .andExpect(jsonPath("$.data.status").value("PUBLISHED"));
    }

    @Test
    @DisplayName("POST /api/articles - 인증된 사용자는 게시글을 생성한다")
    void createReturnsArticleWhenAuthenticated() throws Exception {
        when(articleService.create(any(Article.class))).thenReturn(article("new-code", "new title", "new content", "DRAFT"));

        mockMvc.perform(post("/api/articles")
                        .header("Authorization", "Bearer valid-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"folderCode\":\"folder-1\",\"title\":\"new title\",\"contentMd\":\"new content\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.articleCode").value("new-code"))
                .andExpect(jsonPath("$.data.status").value("DRAFT"));
    }

    @Test
    @DisplayName("POST /api/articles - 제목/본문이 비어 있으면 validation 실패 응답을 반환한다")
    void createReturnsValidationFailWhenInputIsInvalid() throws Exception {
        mockMvc.perform(post("/api/articles")
                        .header("Authorization", "Bearer valid-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"\",\"contentMd\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(400));
    }

    @Test
    @DisplayName("POST /api/articles - 인증이 없으면 차단된다")
    void createIsRejectedWithoutAuthentication() throws Exception {
        mockMvc.perform(post("/api/articles")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"new title\",\"contentMd\":\"new content\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("PUT /api/articles/{articleCode} - 인증된 사용자는 게시글을 수정한다")
    void updateReturnsArticleWhenAuthenticated() throws Exception {
        when(articleService.update(eq("article-1"), any(Article.class)))
                .thenReturn(article("article-1", "updated title", "updated content", "DRAFT"));

        mockMvc.perform(put("/api/articles/article-1")
                        .header("Authorization", "Bearer valid-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"folderCode\":\"folder-1\",\"title\":\"updated title\",\"contentMd\":\"updated content\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.title").value("updated title"))
                .andExpect(jsonPath("$.data.status").value("DRAFT"));
    }

    @Test
    @DisplayName("PUT /api/articles/{articleCode} - 인증이 없으면 차단된다")
    void updateIsRejectedWithoutAuthentication() throws Exception {
        mockMvc.perform(put("/api/articles/article-1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"updated title\",\"contentMd\":\"updated content\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("DELETE /api/articles/{articleCode} - 인증된 사용자는 게시글을 삭제한다")
    void deleteReturnsDeletedWhenAuthenticated() throws Exception {
        doNothing().when(articleService).delete("article-1");

        mockMvc.perform(delete("/api/articles/article-1")
                        .header("Authorization", "Bearer valid-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").value("deleted"));
    }

    @Test
    @DisplayName("PUT /api/articles/{articleCode}/publish - 인증된 사용자는 게시글을 발행한다")
    void publishReturnsPublishedArticleWhenAuthenticated() throws Exception {
        when(articleService.publish("article-1")).thenReturn(article("article-1", "title", "content", "PUBLISHED"));

        mockMvc.perform(put("/api/articles/article-1/publish")
                        .header("Authorization", "Bearer valid-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.status").value("PUBLISHED"));
    }

    @Test
    @DisplayName("PUT /api/articles/{articleCode}/offline - 인증된 사용자는 게시글을 오프라인으로 전환한다")
    void offlineReturnsOfflineArticleWhenAuthenticated() throws Exception {
        when(articleService.offline("article-1")).thenReturn(article("article-1", "title", "content", "OFFLINE"));

        mockMvc.perform(put("/api/articles/article-1/offline")
                        .header("Authorization", "Bearer valid-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.status").value("OFFLINE"));
    }

    @Test
    @DisplayName("GET /api/search - 키워드와 portalMode로 게시글을 검색한다")
    void searchReturnsArticles() throws Exception {
        when(articleService.search("cms", true)).thenReturn(List.of(article("article-1", "CMS", "content", "PUBLISHED")));

        mockMvc.perform(get("/api/search")
                        .param("keyword", "cms")
                        .param("portalMode", "true"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data[0].articleCode").value("article-1"));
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
