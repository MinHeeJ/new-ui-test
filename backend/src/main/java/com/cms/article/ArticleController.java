package com.cms.article;

import com.cms.common.Result;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class ArticleController {
    private final ArticleService articleService;

    @GetMapping("/api/articles/{articleCode}")
    public Result<Article> getDetail(@PathVariable String articleCode) {
        return Result.ok(articleService.getByCode(articleCode));
    }

    @PostMapping("/api/articles")
    public Result<Article> create(@Valid @RequestBody ArticleRequest request) {
        return Result.ok(articleService.create(request.toArticle()));
    }

    @PutMapping("/api/articles/{articleCode}")
    public Result<Article> update(@PathVariable String articleCode, @Valid @RequestBody ArticleRequest request) {
        return Result.ok(articleService.update(articleCode, request.toArticle()));
    }

    @DeleteMapping("/api/articles/{articleCode}")
    public Result<String> delete(@PathVariable String articleCode) {
        articleService.delete(articleCode);
        return Result.ok("deleted");
    }

    @PutMapping("/api/articles/{articleCode}/publish")
    public Result<Article> publish(@PathVariable String articleCode) {
        return Result.ok(articleService.publish(articleCode));
    }

    @PutMapping("/api/articles/{articleCode}/offline")
    public Result<Article> offline(@PathVariable String articleCode) {
        return Result.ok(articleService.offline(articleCode));
    }

    @GetMapping("/api/search")
    public Result<List<Article>> search(@RequestParam(defaultValue = "") String keyword,
                                        @RequestParam(defaultValue = "false") Boolean portalMode) {
        return Result.ok(articleService.search(keyword, portalMode));
    }

    @Getter
    @Setter
    public static class ArticleRequest {
        private String folderCode;
        @NotBlank
        private String title;
        @NotBlank
        private String contentMd;

        private Article toArticle() {
            Article article = new Article();
            article.setFolderCode(folderCode);
            article.setTitle(title);
            article.setContentMd(contentMd);
            return article;
        }
    }
}
