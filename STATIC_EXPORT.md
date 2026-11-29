# resume_wang 静态导出改造说明

日期：2026-11-29
工作副本：`C:\Work\Home\resume_wang`（基于你 fork 的 `jatison/resume_wang`，HEAD `1a042a4`）
目标：改造成 Next.js 静态导出，部署到 Cloudflare Pages（Static HTML Export 预设）

## 为什么要改

原项目是全栈 Next.js：`/api/pdf/*`（puppeteer 服务端 PDF）、`/api/image-proxy`、`middleware.ts`（访问密码）、多个 `force-dynamic` 路由。
Cloudflare Pages 只托管静态文件，选 `Next.js (Static HTML Export)` 预设时会去找 `out/` 目录；
原项目 `next build` 产出的是 `.next/`，所以部署报 `Output directory "out" not found`。

## 改了什么

### 1. `next.config.mjs`
- 加 `output: 'export'`（产出 `out/`）
- 移除无效的 `eslint` 配置项（Next 16 已不支持）

### 2. 移除的服务端文件（全部移到 `C:\Work\Home\作废\resume_wang-before-static-20261129\`，未删除）
- `app/api/*`（5 个 API route：auth、image-proxy、pdf、pdf/[filename]、pdf/health）
- `middleware.ts`（访问密码）
- `app/auth/page.tsx` + `components/auth-form.tsx`（密码登录页）

### 3. 动态路由改为 query 参数（静态导出无法预生成动态 id，id 存在 localStorage）
| 原路由 | 新路由 |
|---|---|
| `/edit/[id]` | `/edit?id=xxx` |
| `/view/[id]` | `/view?id=xxx` |
| `/pdf/preview/[filename]` | `/pdf/preview?filename=xxx` |

改了 `components/user-center.tsx`（查看/编辑跳转）、`components/export-button.tsx`（PDF 预览跳转）。

### 4. `app/print/page.tsx`
- 去掉 `runtime="nodejs"` 和 `force-dynamic`
- 用浏览器 `atob` + `TextDecoder` 替代 Node 的 `Buffer` 解码 base64
- 改为 `"use client"` + `useSearchParams` + `Suspense`

### 5. `components/pdf-viewer.tsx`
- 固定 `FORCE_PRINT=true`、`FORCE_SERVER=false`，跳过 `/api/pdf/health` 探测，直接用浏览器打印
- 提示文案改为"已使用浏览器打印导出 PDF"

### 6. `components/export-button.tsx`
- 移除 `/api/image-proxy` 依赖（静态版没有该接口），远程图片改用 `crossOrigin="anonymous"` 直连

## 本地验证结果

```
corepack pnpm install    # 成功
corepack pnpm build      # 成功，8/8 静态页全部生成
```

构建产物：`out/` 目录，100 个文件约 22 MB，包含 `index.html`、`edit.html`、`view.html`、`print.html`、`pdf/preview.html` 等。

本地预览（0.0.0.0:4174）验证：首页 / 编辑 / 预览 / PDF 预览 / 打印 全部 HTTP 200，局域网地址也可访问。

## CF Pages 部署设置（推送后）

- Framework preset：`Next.js (Static HTML Export)`
- 构建命令：`npx next build`
- 构建输出目录：`out`
- 无需配置环境变量

## 推送步骤

```bash
cd C:/Work/Home/resume_wang
git add -A
git commit -m "refactor: 静态导出改造，适配 Cloudflare Pages"
git push origin main
```

推送内容只有源码改动（`.gitignore` 已排除 node_modules / out / .next / .env*）。
推送后 CF Pages 会自动重新构建，这次应能找到 `out/` 目录并部署成功。
