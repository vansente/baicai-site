/**
 * 文章数据 —— 后续新增/修改文章，只需编辑这个数组即可。
 * 字段说明：
 *   id       文章唯一编号（数字，便于在浏览器地址栏用 #/article/<id> 访问）
 *   title    标题
 *   date     发布时间（YYYY-MM-DD）
 *   author   作者名
 *   price    价格卖点（如 "100元包邮"）
 *   link     淘宝客推广链接（原型中为占位地址，正式使用时替换为真实推广链接）
 *   excerpt  摘要（一句话卖点）
 *   tags     标签数组（用于标签筛选页）
 */
window.SITE_DATA = {
  siteName: "白菜优选",
  siteDesc: "精选天猫包邮好价，每日更新",
  articles: [
    {
      id: 1001,
      title: "盏如初 燕窝粥 嘉年燕禧礼盒 100元包邮",
      date: "2026-12-29",
      author: "白菜君",
      price: "100元包邮",
      link: "https://example.com/promo/yanwo-1001",
      excerpt: "爆款燕窝粥，9碗+3瓶，滋补好价",
      tags: ["盏如初", "燕窝", "礼盒"]
    },
    {
      id: 1002,
      title: "趣多多 喜事多多礼盒 366克 20元包邮",
      date: "2026-12-29",
      author: "白菜君",
      price: "20元包邮",
      link: "https://example.com/promo/quduoduo-1002",
      excerpt: "香浓醇厚，口口满足",
      tags: ["趣多多", "零食", "礼盒"]
    },
    {
      id: 1003,
      title: "佐佐木 无骨雨刷 15元包邮",
      date: "2026-12-29",
      author: "白菜君",
      price: "15元包邮",
      link: "https://example.com/promo/zuzuomu-1003",
      excerpt: "专车专用接口，安装方便",
      tags: ["佐佐木", "汽车用品"]
    },
    {
      id: 1004,
      title: "福益德 纯亚麻籽油 1.8L*2瓶 80元包邮",
      date: "2026-12-29",
      author: "白菜君",
      price: "80元包邮",
      link: "https://example.com/promo/fuyide-1004",
      excerpt: "亚麻酸含量高，零添加，冷压榨一级，不能高温油炸",
      tags: ["福益德", "食用油", "粮油"]
    },
    {
      id: 1005,
      title: "日本进口 花印 氨基酸洁面乳 60克*2支 15元包邮",
      date: "2026-12-29",
      author: "白菜君",
      price: "15元包邮",
      link: "https://example.com/promo/huayin-1005",
      excerpt: "温和不刺激，不紧绷",
      tags: ["花印", "护肤"]
    },
    {
      id: 1006,
      title: "喜美诺 多孔排插 1.2米 12元包邮",
      date: "2026-12-29",
      author: "白菜君",
      price: "12元包邮",
      link: "https://example.com/promo/ximeinuo-1006",
      excerpt: "大品牌品质，居家必备",
      tags: ["喜美诺", "家电", "插排"]
    },
    {
      id: 1007,
      title: "芬腾 男女士保暖内衣 40元包邮",
      date: "2026-12-29",
      author: "白菜君",
      price: "40元包邮",
      link: "https://example.com/promo/fenteng-1007",
      excerpt: "商场同款，保暖舒适",
      tags: ["芬腾", "保暖内衣", "服饰"]
    },
    {
      id: 1008,
      title: "得力 中性笔 3支 4.5元包邮",
      date: "2026-12-29",
      author: "白菜君",
      price: "4.5元包邮",
      link: "https://example.com/promo/deli-1008",
      excerpt: "白菜价，办公学习好物",
      tags: ["得力", "文具"]
    },
    {
      id: 1009,
      title: "雅鹿 男女士保暖内衣 2套 40元包邮",
      date: "2026-12-29",
      author: "白菜君",
      price: "40元包邮",
      link: "https://example.com/promo/yalu-1009",
      excerpt: "发热保暖，两套更划算",
      tags: ["雅鹿", "保暖内衣", "服饰"]
    },
    {
      id: 1010,
      title: "支付宝 红包 每日可领1-5元不等",
      date: "2026-12-29",
      author: "白菜君",
      price: "免费领",
      link: "https://example.com/promo/alipay-1010",
      excerpt: "直接打开支付宝扫描二维码即可领取",
      tags: ["支付宝红包", "福利"]
    },
    {
      id: 1011,
      title: "霸王 育发防脱洗发水 500毫升 29元包邮",
      date: "2026-12-28",
      author: "白菜君",
      price: "29元包邮",
      link: "https://example.com/promo/bawang-1011",
      excerpt: "科学防脱，育发护发",
      tags: ["霸王", "洗护"]
    },
    {
      id: 1012,
      title: "Jeep E2Pro 电动剃须刀 59元包邮",
      date: "2026-12-28",
      author: "白菜君",
      price: "59元包邮",
      link: "https://example.com/promo/jeep-1012",
      excerpt: "掌心便携，净剃防夹，双环弧面刀网，8500转/分高速马达",
      tags: ["Jeep", "个护"]
    }
  ]
};
