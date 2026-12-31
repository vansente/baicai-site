/**
 * 白菜优选 —— 轻量导购站前端逻辑
 * 基于 hash 路由：
 *   #/              首页文章列表
 *   #/article/<id>  文章详情
 *   #/tag/<标签>    标签筛选页
 * 数据来自 window.SITE_DATA（js/data.js），文章按发布时间倒序排列。
 */
(function () {
  "use strict";

  var DATA = window.SITE_DATA;
  var articles = (DATA.articles || []).slice();
  var appEl = document.getElementById("app");
  var navEl = document.getElementById("nav");

  // 按日期倒序（最新在前）
  articles.sort(function (a, b) {
    return a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id;
  });

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function tagList(tags) {
    return (tags || [])
      .map(function (t) {
        return '<a class="tag" href="#/tag/' + encodeURIComponent(t) + '">' + esc(t) + "</a>";
      })
      .join("");
  }

  function renderArticleCard(a) {
    return (
      '<article class="article-card">' +
      '<a class="card-title" href="#/article/' + a.id + '">' + esc(a.title) + "</a>" +
      '<div class="card-meta">' +
      '<span>' + esc(a.date) + "</span>" +
      '<span>作者：' + esc(a.author) + "</span>" +
      '<span class="price-tag">' + esc(a.price) + "</span>" +
      "</div>" +
      '<p class="card-excerpt">' + esc(a.excerpt) + "</p>" +
      '<div class="card-tags">' + tagList(a.tags) + "</div>" +
      '<a class="btn-buy" target="_blank" rel="noopener" href="' + esc(a.link) + '">' +
      esc(a.price) + " 点我</a>" +
      "</article>"
    );
  }

  function renderHome() {
    var html = '<h2 style="font-size:18px;margin:0 0 14px;">最新好价</h2><div class="article-list">' +
      articles.map(renderArticleCard).join("") +
      "</div>";
    appEl.innerHTML = html;
  }

  function renderDetail(id) {
    var a = null;
    for (var i = 0; i < articles.length; i++) {
      if (String(articles[i].id) === String(id)) { a = articles[i]; break; }
    }
    if (!a) {
      appEl.innerHTML = '<div class="empty-hint">文章不存在或已下架。</div>' +
        '<p style="margin-top:12px;"><a class="back-link" href="#/">返回首页</a></p>';
      return;
    }
    var html =
      '<div class="article-detail">' +
      '<a class="back-link" href="#/">← 返回首页</a>' +
      '<h1 class="detail-title">' + esc(a.title) + "</h1>" +
      '<div class="detail-meta">' + esc(a.date) + " · 作者：" + esc(a.author) +
      ' · <span class="price-tag">' + esc(a.price) + "</span></div>" +
      '<p class="detail-excerpt">' + esc(a.excerpt) + "</p>" +
      '<div class="detail-cta"><div class="label">购买链接</div>' +
      '<a class="btn-buy" target="_blank" rel="noopener" href="' + esc(a.link) + '">' +
      esc(a.price) + " 立即查看（点我）</a></div>" +
      '<div class="card-tags">' + tagList(a.tags) + "</div>" +
      "</div>";
    appEl.innerHTML = html;
  }

  function renderTag(tag) {
    var list = articles.filter(function (a) {
      return (a.tags || []).indexOf(tag) !== -1;
    });
    var html = '<h2 style="font-size:18px;margin:0 0 6px;">标签：' + esc(tag) + "</h2>" +
      '<p style="color:var(--muted);font-size:13px;margin:0 0 14px;">共 ' + list.length + " 篇文章</p>";
    if (list.length === 0) {
      html += '<div class="empty-hint">该标签下暂无文章。</div>';
    } else {
      html += '<div class="article-list">' + list.map(renderArticleCard).join("") + "</div>";
    }
    appEl.innerHTML = html;
  }

  function renderTagsIndex() {
    var counts = {};
    articles.forEach(function (a) {
      (a.tags || []).forEach(function (t) { counts[t] = (counts[t] || 0) + 1; });
    });
    var tags = Object.keys(counts).sort();
    var html = '<div class="tag-cloud"><h2>全部标签</h2><div class="card-tags">' +
      tags.map(function (t) {
        return '<a class="tag" href="#/tag/' + encodeURIComponent(t) + '">' +
          esc(t) + "（" + counts[t] + "）</a>";
      }).join("") +
      "</div></div>";
    appEl.innerHTML = html;
  }

  function renderNav(route) {
    var homeActive = route === "home" || route === "tags";
    var tagActive = route === "tag";
    navEl.innerHTML =
      '<a href="#/" class="' + (homeActive ? "active" : "") + '">首页</a>' +
      '<a href="#/tags" class="' + (route === "tags" ? "active" : "") + '">标签</a>';
  }

  function route() {
    var hash = location.hash.replace(/^#/, "") || "/";
    var parts = hash.split("/").filter(Boolean);
    var routeName = parts[0] || "home";

    if (routeName === "article" && parts[1]) {
      renderNav("article");
      renderDetail(parts[1]);
      return;
    }
    if (routeName === "tag" && parts[1]) {
      renderNav("tag");
      renderTag(decodeURIComponent(parts[1]));
      return;
    }
    if (routeName === "tags") {
      renderNav("tags");
      renderTagsIndex();
      return;
    }
    renderNav("home");
    renderHome();
  }

  window.addEventListener("hashchange", route);
  route();
})();
