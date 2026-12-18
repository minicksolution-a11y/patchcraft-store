# 刺绣布贴独立站（仿 Patch Collection 架构）Shopify 落地实施指南

本指南配套当前目录的可交互前端原型（[index.html](file:///Users/lemy/.gemini/antigravity/scratch/patchcraft-store/index.html)），帮助你在 Shopify 后台 **1 天内搭出同款「现货 B2C + 发图定制」独立站并开通欧美收款**。

---

## 一、Shopify 主题选型（最贴近 Patch Collection）

| 方案 | 推荐主题 | 费用 | 适用阶段 |
| --- | --- | --- | --- |
| **零成本起步** | **Dawn** 或 **Refresh**（Shopify 官方免费） | 免费 | 冷启动测品，结构干净、加载快、移动端体验好 |
| **高转化进阶** | **Impulse** 或 **Prestige** | $380–$400 一次性 | 多 SKU 布贴站，支持侧边栏多维筛选、Mega Menu 大图导航 |

### 顶部导航栏结构（完全对标 Patch Collection）
1. `Sports` → Collection: Sports Patches
2. `Movies & TV` → Collection: Movies & TV Patches
3. `Music` → Collection: Music Patches
4. `Pop Culture` → Collection: Pop Culture Patches
5. `Travel` → Collection: Travel Patches
6. `Custom Patches`（高亮按钮）→ 指向专门的发图定制商品页 `/products/custom-embroidered-iron-on-patches`

---

## 二、核心功能：「发图定制（Custom Patches）」插件配置

要像原型里那样实现 **「上传图片 + 选尺寸/形状/背胶 + 阶梯价实时计算 + 直接进 Shopify 原生结账页付款」**，按预算选 1 个插件即可：

1. **轻量高性价比方案（推荐起步）**：**Globo Product Options** 或 **Tepo Product Options**（免费版 / $12–$19/月）
   - 在后台新建 1 个名为 `Custom Embroidered Iron-On Patches` 的商品。
   - 用插件给该商品挂上：
     - **File Upload**（允许客户上传 `.png / .jpg / .svg / .pdf` 设计图，随订单直接进后台）
     - **Button Swatches**：形状（Circle / Square / Shield / Die-Cut）、尺寸（2" / 3" / 3.5" / 4"）、背胶（Iron-On 免费 / Velcro +$1.5）
     - 搭配 **Shopify 原生自动折扣 / Volume Discounts（如 Kaching Bundle）** 实现 5片 -15%、10片 -30%、25片 -45% 阶梯价。
2. **可视化实时预览方案（高客单进阶）**：**Kickflip** 或 **Customily**
   - 支持客户上传图片后，在页面上实时看到贴片形状裁切与刺绣边框预览，直接加购结账。
3. **50 片以上大货询价单**：
   - 使用 Shopify 官方免费的 **Shopify Forms** 在定制页底部或 Tab 挂一个 `Bulk Quote (50+ pcs)` 表单，收集大客户邮箱、数量与设计图。

---

## 三、欧美收款、物流与信任配置清单

1. **收款通道**：
   - **Shopify Payments**（支持 Visa / Mastercard / Amex / Apple Pay / Shop Pay，欧美转化率最高）
   - **PayPal Express Checkout**（欧洲与美国老客必备）
2. **多币种**：开启 **Shopify Markets**，自动按访客 IP 切换 `USD $` / `EUR €` / `GBP £`。
3. **包邮门槛**：设置满 **$35 包邮**（单片售价 $6.99–$11.99，诱导客户凑 4–5 片，直接拉高客单价）。
4. **详情页转化必备**：
   - 每款现货布贴固定展示 **尺寸（英寸 + 厘米）**、**背胶类型（Iron-On Heat Seal）**、**30 秒熨烫教程（How to Iron-On）** 与微距刺绣实拍图。
