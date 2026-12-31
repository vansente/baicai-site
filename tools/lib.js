"use strict";

/**
 * tools/lib.js —— 采集/发布脚本共用工具
 * 负责：读写 js/data.js（window.SITE_DATA）、读写 queue/queue.json、北京时间格式化。
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const DATA_FILE = path.join(ROOT, "js", "data.js");
const QUEUE_DIR = path.join(ROOT, "queue");
const QUEUE_FILE = path.join(QUEUE_DIR, "queue.json");

function loadSiteData() {
  const code = fs.readFileSync(DATA_FILE, "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox, { timeout: 1000 });
  const data = sandbox.window.SITE_DATA;
  if (!data || !Array.isArray(data.articles)) {
    throw new Error("js/data.js 中未找到 window.SITE_DATA.articles");
  }
  return data;
}

function saveSiteData(data) {
  const out = "window.SITE_DATA = " + JSON.stringify(data, null, 2) + ";\n";
  fs.writeFileSync(DATA_FILE, out, "utf8");
}

function loadQueue() {
  if (!fs.existsSync(QUEUE_FILE)) return { items: [] };
  const raw = JSON.parse(fs.readFileSync(QUEUE_FILE, "utf8"));
  if (!Array.isArray(raw.items)) raw.items = [];
  return raw;
}

function saveQueue(queue) {
  fs.mkdirSync(QUEUE_DIR, { recursive: true });
  fs.writeFileSync(QUEUE_FILE, JSON.stringify(queue, null, 2) + "\n", "utf8");
}

function pad(n) {
  return String(n).padStart(2, "0");
}

// 统一使用北京时间（UTC+8），不依赖运行机器的时区
function cstParts(date) {
  const t = new Date(date.getTime() + 8 * 3600 * 1000);
  return {
    y: t.getUTCFullYear(),
    mo: t.getUTCMonth() + 1,
    d: t.getUTCDate(),
    h: t.getUTCHours(),
    mi: t.getUTCMinutes(),
    s: t.getUTCSeconds()
  };
}

// TOP API 要求的 timestamp 格式：yyyy-MM-dd HH:mm:ss（北京时间）
function fmtDateTime(date) {
  const c = cstParts(date || new Date());
  return (
    c.y + "-" + pad(c.mo) + "-" + pad(c.d) + " " + pad(c.h) + ":" + pad(c.mi) + ":" + pad(c.s)
  );
}

// 文章日期：YYYY-MM-DD（北京时间）
function fmtDate(date) {
  const c = cstParts(date || new Date());
  return c.y + "-" + pad(c.mo) + "-" + pad(c.d);
}

module.exports = {
  ROOT,
  DATA_FILE,
  QUEUE_FILE,
  loadSiteData,
  saveSiteData,
  loadQueue,
  saveQueue,
  fmtDateTime,
  fmtDate
};
