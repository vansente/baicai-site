#!/usr/bin/env node
"use strict";

/**
 * 采集脚本：调用淘宝联盟「物料搜索」API（taobao.tbk.dg.material.optional），
 * 清洗、过滤、去重后写入排期队列 queue/queue.json，由 publish.js 到点发布。
 *
 * 用法：
 *   node tools/collect.js                 # 正式模式，读取环境变量 TB_APP_KEY / TB_APP_SECRET / TB_ADZONE_ID
 *   node tools/collect.js --mock          # 模拟模式，不需要凭据，用内置样例数据验证流水线
 *   node tools/collect.js --dry-run       # 只打印结果，不写入队列
 *   node tools/collect.js --spacing=0     # 覆盖排期间隔（分钟），0 表示立即可发
 *   node tools/collect.js --max=3         # 覆盖本次最多新增条数
 *   node tools/collect.js --pages=2       # 覆盖每个关键词最多翻页数
 *
 * 可选环境变量：
 *   TB_SITE_ID   站点 ID（选填）
 *   TB_GATEWAY   API 网关，默认 https://eco.taobao.com/router/rest
 */

const crypto = require("crypto");
const path = require("path");
const { loadSiteData, loadQueue, saveQueue, fmtDateTime } = require("./lib");
const config = require("./config");

const args = process.argv.slice(2);
const MOCK = args.includes("--mock");
const DRY_RUN = args.includes("--dry-run");

function argValue(name) {
  const hit = args.find(function (a) {
    return a.startsWith("--" + name + "=");
  });
  return hit ? hit.split("=").slice(1).join("=") : null;
}

const filters = config.filters || {};
const schedule = config.schedule || {};
const spacing =
  argValue("spacing") != null ? Number(argValue("spacing")) : Number(schedule.spacingMinutes || 30);
const firstDelay =
  argValue("first-delay") != null
    ? Number(argValue("first-delay"))
    : Number(schedule.firstDelayMinutes || 5);
const pageSize = Math.min(100, Math.max(1, Number(config.pageSize || 20)));
const maxPages = Math.max(1, Number(argValue("pages") || config.maxPages || 1));
const maxNew = Math.max(1, Number(argValue("max") || config.maxItemsPerRun || 6));

const API_METHOD = "taobao.tbk.dg.material.optional";
const GATEWAY = process.env.TB_GATEWAY || "https://eco.taobao.com/router/rest";

/* ---------------- 淘宝开放平台签名与请求 ---------------- */

function topSign(params, appSecret) {
  const keys = Object.keys(params)
    .filter(function (k) {
      return (
        k !== "sign" &&
        params[k] !== undefined &&
        params[k] !== null &&
        params[k] !== ""
      );
    })
    .sort();
  const raw = keys
    .map(function (k) {
      return k + params[k];
    })
    .join("");
  return crypto
    .createHash("md5")
    .update(appSecret + raw + appSecret, "utf8")
    .digest("hex")
    .toUpperCase();
}

async function topRequest(businessParams) {
  const appKey = process.env.TB_APP_KEY;
  const appSecret = process.env.TB_APP_SECRET;
  const params = Object.assign(
    {
      method: API_METHOD,
      app_key: appKey,
      timestamp: fmtDateTime(new Date()),
      format: "json",
      v: "2.0",
      sign_method: "md5"
    },
    businessParams
  );
  params.sign = topSign(params, appSecret);

  const res = await fetch(GATEWAY, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded;charset=utf-8" },
    body: new URLSearchParams(params).toString(),
    signal: AbortSignal.timeout(20000)
  });
  if (!res.ok) {
    throw new Error("网关 HTTP " + res.status + "：" + (await res.text()).slice(0, 300));
  }
  const json = await res.json();
  if (json.error_response) {
    const e = json.error_response;
    throw new Error(
      "接口报错 " +
        (e.code || "") +
        " " +
        (e.msg || "") +
        (e.sub_msg ? "（" + e.sub_msg + "）" : "")
    );
  }
  return json;
}

async function fetchCandidates() {
  const out = [];
  const keywords =
    Array.isArray(config.keywords) && config.keywords.length ? config.keywords : [""];

  for (const kw of keywords) {
    for (let page = 1; page <= maxPages; page++) {
      const business = {
        adzone_id: process.env.TB_ADZONE_ID,
        page_no: page,
        page_size: pageSize
      };
      if (kw) business.q = kw;
      if (process.env.TB_SITE_ID) business.site_id = process.env.TB_SITE_ID;
      if (config.requireCoupon !== false) business.has_coupon = true;
      if (filters.minPrice > 0) business.start_price = filters.minPrice;
      if (filters.maxPrice > 0) business.end_price = filters.maxPrice;
      if (filters.minCommissionRate > 0) business.start_tk_rate = filters.minCommissionRate;
      if (config.sort) business.sort = config.sort;

      const json = await topRequest(business);
      const resp = json.tbk_dg_material_optional_response || {};
      const list =
        (resp.result_list && resp.result_list.map_data) || [];
      list.forEach(function (it) {
        out.push({ it: it, keyword: kw });
      });
      console.log(
        "关键词「" + (kw || "推荐物料") + "」第 " + page + " 页：返回 " + list.length + " 条"
      );
      if (list.length < pageSize) break;
    }
  }
  return out;
}

/* ---------------- 模拟数据（--mock 时使用） ---------------- */

function mockCandidates() {
  const samples = [
    {
      item_id: "900000001",
      title: "【模拟】每日坚果混合装 30包 750克",
      short_title: "每日坚果 30包",
      zk_final_price: "69.90",
      coupon_amount: "30.00",
      tk_total_commi_rate: "1500",
      volume: 18000,
      shop_title: "坚果优选旗舰店",
      level_one_category_name: "零食/坚果",
      coupon_click_url: "https://example.com/promo/mock-900000001"
    },
    {
      item_id: "900000002",
      title: "【模拟】加厚抽纸 30包整箱装",
      short_title: "加厚抽纸 30包",
      zk_final_price: "39.90",
      coupon_amount: "10.00",
      tk_total_commi_rate: "1200",
      volume: 52000,
      shop_title: "居家好物旗舰店",
      level_one_category_name: "居家日用",
      coupon_click_url: "https://example.com/promo/mock-900000002"
    },
    {
      item_id: "900000003",
      title: "【模拟】氨基酸洁面乳 120g",
      short_title: "氨基酸洁面乳",
      zk_final_price: "25.00",
      coupon_amount: "0",
      tk_total_commi_rate: "800",
      volume: 9000,
      shop_title: "清颜护肤专营店",
      level_one_category_name: "个护",
      coupon_click_url: "https://example.com/promo/mock-900000003"
    },
    {
      item_id: "900000001",
      title: "【模拟】重复条目（应被去重）",
      short_title: "重复条目",
      zk_final_price: "10.00",
      coupon_amount: "1.00",
      coupon_click_url: "https://example.com/promo/dup"
    },
    {
      item_id: "900000004",
      title: "【模拟】预售 虚拟商品（应被屏蔽词过滤）",
      short_title: "预售虚拟",
      zk_final_price: "10.00",
      coupon_amount: "1.00",
      coupon_click_url: "https://example.com/promo/blocked"
    }
  ];
  return samples.map(function (it) {
    return { it: it, keyword: "模拟" };
  });
}

/* ---------------- 清洗与字段映射 ---------------- */

function yuan(n) {
  return String(Math.round(n * 10) / 10);
}

function normalize(it, keyword) {
  const itemId = String(it.item_id || "").trim();
  const title = String(it.short_title || it.title || "").trim();
  if (!itemId || !title) return null;

  const zk = Number(it.zk_final_price != null ? it.zk_final_price : it.reserve_price);
  if (!Number.isFinite(zk)) return null;
  const coupon = Math.max(0, Number(it.coupon_amount || 0));
  const finalPrice = Math.max(0, zk - coupon);

  if (filters.minPrice > 0 && finalPrice < filters.minPrice) return null;
  if (filters.maxPrice > 0 && finalPrice > filters.maxPrice) return null;

  const rate = Number(
    it.tk_total_commi_rate != null ? it.tk_total_commi_rate : it.commission_rate || 0
  );
  if (filters.minCommissionRate > 0 && rate < filters.minCommissionRate) return null;

  const blocked = (filters.blockWords || []).some(function (w) {
    return w && title.indexOf(w) !== -1;
  });
  if (blocked) return null;

  const link = String(it.coupon_click_url || it.click_url || it.item_url || "").trim();
  if (!/^https?:\/\//i.test(link)) return null;

  const price = coupon > 0 ? "券后" + yuan(finalPrice) + "元" : yuan(finalPrice) + "元";
  let excerpt =
    coupon > 0
      ? "券后约 " + yuan(finalPrice) + " 元，可领 " + yuan(coupon) + " 元优惠券"
      : "到手价约 " + yuan(finalPrice) + " 元";
  if (it.volume) excerpt += "，月销 " + it.volume;
  if (it.shop_title) excerpt += "，" + it.shop_title;

  const tags = [];
  [it.shop_title, it.level_one_category_name, keyword, coupon > 0 ? "优惠券" : ""].forEach(
    function (t) {
      t = String(t || "").trim();
      if (t && tags.indexOf(t) === -1 && tags.length < 4) tags.push(t);
    }
  );

  return { title: title, price: price, link: link, excerpt: excerpt, tags: tags };
}

/* ---------------- 主流程 ---------------- */

async function main() {
  if (!MOCK) {
    ["TB_APP_KEY", "TB_APP_SECRET", "TB_ADZONE_ID"].forEach(function (k) {
      if (!process.env[k]) {
        throw new Error("缺少环境变量 " + k + "，请在 GitHub 仓库 Secrets 中配置");
      }
    });
  }

  const data = loadSiteData();
  const queue = loadQueue();
  const seen = new Set();
  data.articles.forEach(function (a) {
    if (a.itemId) seen.add(String(a.itemId));
  });
  queue.items.forEach(function (x) {
    if (x.itemId) seen.add(String(x.itemId));
  });

  const candidates = MOCK ? mockCandidates() : await fetchCandidates();

  let nextId = 1;
  data.articles.concat(queue.items).forEach(function (x) {
    nextId = Math.max(nextId, (Number(x.id) || 0) + 1);
  });

  const now = Date.now();
  const added = [];
  for (const c of candidates) {
    if (added.length >= maxNew) break;
    const itemId = String(c.it.item_id || "").trim();
    if (!itemId || seen.has(itemId)) continue;
    const art = normalize(c.it, c.keyword);
    if (!art) continue;

    const publishAt = new Date(now + (firstDelay + added.length * spacing) * 60000);
    added.push(
      Object.assign(
        {
          id: nextId++,
          itemId: itemId,
          keyword: c.keyword,
          status: "queued",
          publishAt: publishAt.toISOString(),
          author: config.author || "白菜君"
        },
        art
      )
    );
    seen.add(itemId);
  }

  console.log(
    "候选 " + candidates.length + " 条，过滤/去重后新增 " + added.length + " 条" +
      (MOCK ? "（模拟模式）" : "")
  );
  added.forEach(function (x) {
    console.log("  + #" + x.id + " [" + fmtDateTime(new Date(x.publishAt)) + "] " + x.title);
  });

  if (DRY_RUN) {
    console.log("dry-run：未写入队列");
    return;
  }
  if (added.length) {
    queue.items.push.apply(queue.items, added);
    saveQueue(queue);
    console.log("已写入 queue/queue.json，当前队列共 " + queue.items.length + " 条");
  } else {
    console.log("没有新增条目，队列不变");
  }
}

main().catch(function (err) {
  console.error("采集失败：" + err.message);
  process.exit(1);
});
