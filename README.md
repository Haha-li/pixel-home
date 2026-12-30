# Pixel Home

一个 16-bit 像素风个人主页，兼作浏览器起始页和 Markdown 博客。

[在线预览](https://pixel-home-1ou.pages.dev) · [管理端](https://pixel-home-1ou.pages.dev/admin) · [RSS](https://pixel-home-1ou.pages.dev/rss.xml)

## 功能

- **昼夜主题**：按访客本地时间切换，06:00 晴空、17:00 黄昏、20:00 星夜。右上角可手动切换，也可切回自动模式。
- **天气与开场**：首页根据天气显示晴空、云层、雨、雪或雷雨，页面背景点缀随机悬浮砖块。每个标签页会话首次打开首页时，随机播放水管传送或砖墙碎裂动画。点击画面或按 `Esc` 跳过；开启系统「减少动态效果」时不播放。
- **像素互动**：顶砖收集金币、分类水管长蘑菇，页脚有巡逻探险家和食人花。点击右下角手柄启动 **HUHU RUN**：按空格或轻触画面二段跳、顶问号砖、踩蘑菇怪和飞鸟，按 `P` 暂停。游戏记录本机最高分并提示破纪录，收集的金币计入主页总数。
- **搜索与导航**：支持站内搜索、Google、Bing 和 GitHub；手机端使用折叠导航和分类标签。
- **写作与配图**：Markdown 工具栏支持分屏和纯预览，可设置发布日期，自动提取摘要并估算阅读时长。正文支持外链图片，也可粘贴截图、拖入文件或选择本地图片上传到 D1。正文以 React 元素渲染，不执行原始 HTML。
- **阅读与订阅**：首页展示最新 6 篇，文章页展示全部，按发布日期从新到旧排成双列瀑布流，手机端改为单列。阅读页支持折叠目录、代码复制、图片放大、百分比像素进度条和上下篇切换。每篇文章都有独立地址 `/post/<id>`，支持复制链接、刷新直达和浏览器前进后退。页脚提供 RSS 2.0 订阅源 `/rss.xml`。
- **侧边栏**：最近 84 天发文热力图（每日 4 篇及以上为最深色）、年度进度和可选目标日倒计时。
- **站点管理**：可修改标题、品牌、菜单名称、角色档案、友链和关于页。文章与友链可选 8 款内置 SVG 封面，也可上传图片生成像素封面。建议使用 8:3 横图，其他比例会等比缩放并用边缘色补齐背景。站内确认框、日历、悬浮提示和轻提示采用统一的像素风格。
- **管理端安全**：登录后使用 HMAC-SHA256 签名的会话 Cookie，最长有效 24 小时。Cookie 设置 `HttpOnly`、`SameSite=Strict` 和 `Path=/api`，HTTPS 下启用 `Secure`。前端不再将管理员密钥写入浏览器存储。切换栏目或离开管理端前会提醒保存修改。
- **首屏加载**：Cloudflare 在返回 HTML 前注入站点标题，文章页使用文章标题和摘要生成分享元数据。前台优先显示浏览器缓存，再请求最新数据；管理端不使用首屏缓存。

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

   迁移会创建文章、快捷入口、站点配置和图片表，并将初始金币设为 0。[图片表迁移](migrations/0003_images.sql) 使用 `CREATE TABLE IF NOT EXISTS`，旧站点首次上传图片时也会自动建表。

4. 在 Cloudflare 控制台创建 **Pages** 项目，连接 GitHub 仓库。生产分支选 `main`，构建命令填 `npm run build`，输出目录填 `dist`，根目录使用仓库根目录。
5. 在生产环境确认 D1 绑定 `DB` 指向新库。在 **Settings → Variables and Secrets** 中新增加密密钥 `ADMIN_TOKEN`，使用独立的强随机值。不要提交到 Git，也不要以 `VITE_` 开头。修改密钥后重新部署。
6. 访问 `/api/bootstrap` 确认返回 JSON，再进入 `/admin` 登录。若提示「未配置 ADMIN_TOKEN」，检查密钥所在环境和当前生效的部署版本。

## 日常维护

- **发布文章**：`/admin → 文章管理 → 新建文章`。填写标题、分类和正文，选择封面，点击「保存并发布」。摘要留空时自动从正文提取前 90 字。分类按文章自动生成。
- **调整主页**：在「站点设置」中编辑文案、友链和倒计时；在「快捷入口」中新增、编辑或拖拽排序，地址支持 `https://`、`http://` 和 `mailto:user@example.com`。保存后刷新前台即可，无需重新构建。
- **管理图片**：单张上传上限为 750 KB。较大的静态图片在浏览器中压缩，超限 GIF 需自行缩小。保存或删除文章、保存站点设置时，会自动清理上传已满 24 小时且未被已保存内容引用的图片。管理端「清理未用图片」不设宽限期，**请先保存所有草稿**。
- **更新代码**：本地测试和构建通过后推送 `main`，已关联 Git 的 Pages 项目会自动部署。数据库结构变化需单独检查迁移记录，手工建过表的旧库不要重复执行初始化脚本。

## 目录结构

```text
src/
  App.tsx          页面切换、首屏数据和主题状态
  components/      首页、像素插画、阅读页与管理端
  data/            默认设置、分类和发文统计
  types/           数据模型与封面清单
  utils/           API、时间、存储、音效及单元测试
    route.ts       页面路径和文章独立链接
    runner.ts      HUHU RUN 物理与碰撞逻辑
    image.ts       图片压缩与像素封面生成
functions/
  _middleware.ts   页面标题和分享元数据注入
  rss.xml.ts       RSS 2.0 订阅源
  api/             D1 读写、管理员鉴权与输入校验
    images.ts      上传与清理未引用图片
    images/[id].ts 按 ID 读取图片
migrations/        D1 建表和初始化脚本
  0003_images.sql  内置图床的图片表
public/            静态资源与像素图标
wrangler.toml      Pages 构建目录与 D1 绑定
```

## 新增像素封面

1. 在 [src/types/index.ts](src/types/index.ts) 的 `COVER_IDS` 和 `COVER_LABELS` 中添加唯一标识与显示名称。保留旧标识，避免已有文章和友链丢失封面。
2. 在 [PixelArt.tsx](src/components/PixelArt.tsx) 的 `Cover` 中补充背景色和对应的 SVG 图形，沿用 `160 × 60` 画布。文章编辑器、友链设置和后端校验会自动使用新清单。

## 开源协议

本项目基于 MIT 协议开源，详见 [LICENSE](LICENSE)。
