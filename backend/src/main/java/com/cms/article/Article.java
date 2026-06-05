package com.cms.article;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.cms.common.BaseEntity;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@TableName("cms_article")
public class Article extends BaseEntity {
    @TableId(type = IdType.AUTO)
    private Long id;

    @TableField("article_code")
    private String articleCode;

    @TableField("folder_code")
    private String folderCode;

    private String title;

    @TableField("content_md")
    private String contentMd;

    private String status = "DRAFT";

    @TableField("published_at")
    private LocalDateTime publishedAt;
}
