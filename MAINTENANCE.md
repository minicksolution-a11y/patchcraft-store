# PATCHCRAFT 独立站日常维护手册

本手册面向非技术运营同事，日常改图、改联系方式、上线更新均可通过可视化后台完成。

## 1. 打开可视化维护后台
- 本地预览地址：`http://localhost:8090/admin.html`
- 上线后地址：`https://你的域名/admin.html`（已配置 `noindex, nofollow`，不会被 Google 收录）

## 2. 修改内容与一键发布
1. 在后台修改 **品牌名称、WhatsApp 号码、邮箱、工厂地址** 或 **首屏 3 屏轮播大图 URL**。
2. 填入 GitHub 仓库名（如 `yourname/patchcraft-store`）与 Personal Access Token，点击 **「一键发布到 GitHub」**，约 1 分钟自动生效。
3. 如无 Token，可点击 **「下载更新后的 data.js」**，手动上传替换仓库中的 `data.js`。

## 3. 免费上线部署步骤（GitHub Pages + Cloudflare）
1. 将本目录推送到 GitHub 仓库，在仓库 `Settings → Pages` 中启用 `main` 分支根目录。
2. 在 Cloudflare 添加你的域名并修改域名 NS，开启 HTTPS 即可实现全球免费 CDN 加速。
