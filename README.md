# Pixel Home

一个 16-bit 像素风个人主页，兼作浏览器起始页和 Markdown 博客。白天以文章为主，黄昏和夜间突出时钟、搜索与快捷入口。

[在线预览](https://pixel-home-1ou.pages.dev) · [管理端](https://pixel-home-1ou.pages.dev/admin)

## 功能

- **昼夜主题**：按访客本地时间切换，06:00 晴空、17:00 黄昏、20:00 星夜。右上角可手动切换，也可切回自动模式。
- **像素场景**：漂浮云层、流星、顶砖收集金币、分类水管长蘑菇和页脚食人花，支持系统的减少动态效果偏好。
- **搜索与导航**：支持站内搜索、Google、Bing 和 GitHub；手机端使用折叠导航和分类标签。
- **写作与阅读**：Markdown 工具栏、分屏预览、自动摘要和阅读时长、代码复制、阅读进度与上下篇切换。正文以 React 元素渲染，不执行原始 HTML；图片和链接仅允许 HTTP(S)。
- **侧边栏**：最近 84 天发文热力图（每日 4 篇及以上为最深色）、年度进度和可选目标日倒计时。
- **站点管理**：可修改标题、品牌、菜单名称、角色档案、友链和关于页。文章与友链共用 8 款内置 SVG 像素封面。
- **首屏加载**：Cloudflare 在返回 HTML 前注入站点标题。前台优先显示浏览器缓存，再请求最新数据；管理端不使用首屏缓存。

## 本地开发

技术栈：React 19、TypeScript、Vite 7、Tailwind CSS 4、Vitest、Cloudflare Pages Functions 和 D1。

建议使用 Node.js 24 和 npm。在仓库根目录执行：

```bash
npm install
npm run dev
```

打开终端显示的地址（通常为 http://localhost:5173）。首次启动没有示例文章，这是正常状态。

| 命令 | 用途 |
| --- | --- |
| `npm run test` | 运行 Vitest 单元测试 |
| `npm run build` | 执行 TypeScript 检查，并构建到 `dist/` |
| `npm run preview` | 本地预览静态构建产物 |

**Vite 不运行 Pages Functions。** 单独使用 `dev` 或 `preview` 时，`/admin` 仅提供保存在当前浏览器的站点设置，不会同步到 D1。要测试文章和快捷入口管理，在根目录创建已被 Git 忽略的 `.dev.vars`，设置仅供本地使用的 `ADMIN_TOKEN`，然后执行：

```bash
npm run build
npx wrangler d1 migrations apply pixel-home-db --local
npx wrangler pages dev dist
```

打开 Wrangler 输出地址下的 `/admin`。本地数据库与远端数据库相互独立。

## 首次部署到 Cloudflare Pages

> 以下步骤用于新建站点。仓库中的 `wrangler.toml` 指向原站数据库，部署自己的副本时请先替换绑定，勿直接对原库执行远端迁移。

1. 登录 Cloudflare 并创建 D1 数据库：

   ```bash
   npx wrangler login
   npx wrangler d1 create pixel-home-db
   ```

2. 修改 [wrangler.toml](wrangler.toml)：`name` 与你的 Pages 项目名一致；`database_id` 使用上一步返回的 UUID，`database_name` 与新库同名。**绑定名必须保留为 `DB`**。
3. 确认目标账号和数据库后，初始化新库：

   ```bash
   npx wrangler d1 migrations apply pixel-home-db --remote
   ```

   迁移会创建文章、快捷入口和站点配置表，并将初始金币设为 0。

4. 在 Cloudflare 控制台创建 **Pages** 项目，连接 GitHub 仓库。生产分支选 `main`，构建命令填 `npm run build`，输出目录填 `dist`，根目录使用仓库根目录。
5. 在生产环境确认 D1 绑定 `DB` 指向新库。在 **Settings → Variables and Secrets** 中新增加密密钥 `ADMIN_TOKEN`，使用独立的强随机值。不要提交到 Git，也不要以 `VITE_` 开头。修改密钥后重新部署。
6. 访问 `/api/bootstrap` 确认返回 JSON，再进入 `/admin` 登录。若提示「未配置 ADMIN_TOKEN」，检查密钥所在环境和当前生效的部署版本。

## 日常维护

- **发布文章**：`/admin → 文章管理 → 新建文章`。填写标题、分类和正文，选择封面，点击「保存并发布」。摘要留空时自动从正文提取前 90 字。分类按文章自动生成。
- **调整主页**：在「站点设置」中编辑文案、友链和倒计时；在「快捷入口」中维护网站链接。保存后刷新前台即可，无需重新构建。
- **更新代码**：本地测试和构建通过后推送 `main`，已关联 Git 的 Pages 项目会自动部署。数据库结构变化需单独检查迁移记录，手工建过表的旧库不要重复执行初始化脚本。

## 目录结构

```text
src/
  App.tsx          页面切换、首屏数据和主题状态
  components/      首页、像素插画、阅读页与管理端
  data/            默认设置、分类和发文统计
  types/           数据模型与封面清单
  utils/           API、时间、存储、音效及单元测试
functions/
  _middleware.ts   HTML 标题注入
  api/             D1 读写、管理员鉴权与输入校验
migrations/        D1 建表和初始化脚本
public/            静态资源与像素图标
wrangler.toml      Pages 构建目录与 D1 绑定
```

## 新增像素封面

1. 在 [src/types/index.ts](src/types/index.ts) 的 `COVER_IDS` 和 `COVER_LABELS` 中添加唯一标识与显示名称。保留旧标识，避免已有文章和友链丢失封面。
2. 在 [PixelArt.tsx](src/components/PixelArt.tsx) 的 `Cover` 中补充背景色和对应的 SVG 图形，沿用 `160 × 60` 画布。文章编辑器、友链设置和后端校验会自动使用新清单。

## 开源协议

本项目基于 MIT 协议开源，详见 [LICENSE](LICENSE)。
