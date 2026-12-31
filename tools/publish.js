#!/usr/bin/env node
"use strict";

/**
 * 发布脚本：把排期队列中「已到发布时间」的条目写入 js/data.js（站点唯一数据源）。
 *
 * 用法：
 *   node tools/publish.js                   # 发布所有 publishAt <= 当前时间的条目
 *   node tools/publish.js --dry-run         # 只打印，不写文件
 *   node tools/publish.js --ignore-schedule # 忽略排期，发布队列中全部条目（调试用）
 */

const { loadSiteData, saveSiteData, loadQueue, saveQueue, fmtDate } = require("./lib");

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const IGNORE_SCHEDULE = args.includes("--ignore-schedule");

const queue = loadQueue();
const now = Date.now();
const due = [];
const remain = [];

for (const item of queue.items) {
  const t = Date.parse(item.publishAt || "");
  const isDue = IGNORE_SCHEDULE || Number.isNaN(t) || t <= now;
  if (isDue) due.push(item);
  else remain.push(item);
}

if (due.length === 0) {
  console.log("没有到期文章（队列共 " + queue.items.length + " 条）");
  process.exit(0);
}

const data = loadSiteData();
for (const item of due) {
  data.articles.push({
    id: item.id,
    itemId: item.itemId,
    title: item.title,
    date: fmtDate(item.publishAt ? new Date(item.publishAt) : new Date()),
    author: item.author || "白菜君",
    price: item.price,
    link: item.link,
    excerpt: item.excerpt,
    tags: item.tags || []
  });
}

// 按日期倒序、同日按 id 倒序（与前端排序规则一致）
data.articles.sort(function (a, b) {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return (Number(b.id) || 0) - (Number(a.id) || 0);
});

console.log("本次发布 " + due.length + " 条，队列剩余 " + remain.length + " 条：");
due.forEach(function (x) {
  console.log("  → #" + x.id + " " + x.title);
});

if (DRY_RUN) {
  console.log("dry-run：未写入文件");
  return;
}

saveSiteData(data);
saveQueue({ items: remain });
console.log("已更新 js/data.js（共 " + data.articles.length + " 篇文章）与 queue/queue.json");
