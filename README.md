# 约球 · 匹克球（PWA）

约人打球、自动编排对阵、边打边记分、赛后看战绩。做成 iPhone 网页 App（PWA）：用 Safari 打开后「添加到主屏幕」，就和原生 App 一样全屏启动，不需要 Apple 开发者账号，也不需要 Mac。

## 线上地址

- **站点**：<https://congchen2017.github.io/pickleball-app/>
- **仓库**：<https://github.com/CongChen2017/pickleball-app>（`master`，GitHub Pages）
- **iPhone 安装**：Safari 打开站点 →「分享」→「添加到主屏幕」。

## 现在能做什么

- **活动**：新建约球（日期、时间、场地、单打/双打、计分规则），一键分享邀请文案给球友。
- **球友**：管理球友名单和水平（2.0–5.5），可写备注。
- **编排**：按水平「强带弱」配对成队，循环赛圆桌法生成每轮对阵；也可手动加一场。
- **记分**：大屏记分板，支持传统「发球得分」（只有发球方赢球才加分，接发方赢球只换发球）和「每球得分」；可撤销一球、提前结束、赛后修改比分。
- **战绩**：个人胜场、胜率、场次统计；活动内排名；最近赛果。
- **备份**：数据存在本机浏览器，可导出/导入 JSON，支持复制到剪贴板。

## 本地预览

需要一个本地静态服务器（Service Worker 在 `file://` 下不工作）：

```powershell
# 用机器自带的 Python
& 'D:\dsh-home\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe' -m http.server 8765 --bind 127.0.0.1
# 然后打开 http://127.0.0.1:8765/
```

iPhone 上真机预览：让手机和电脑在同一个 Wi-Fi，用电脑的局域网 IP 访问，例如 `http://192.168.x.x:8765/`（把服务器 `--bind` 改成 `0.0.0.0`，并在 Windows 防火墙放行 8765）。

## 部署到 GitHub Pages

1. 在 GitHub 新建仓库（建议名 `pickleball-app`，公开）。
2. 本地 `git remote add origin https://github.com/CongChen2017/pickleball-app.git`，推 `master`。
3. 仓库 Settings → Pages → Source 选 `Deploy from a branch`，分支 `master`，目录 `/ (root)`。
4. 约 40 秒后访问 `https://congchen2017.github.io/pickleball-app/`。
5. 用 iPhone Safari 打开该地址 →「分享」→「添加到主屏幕」。

> 改了 `styles.css` / `js/*` 之后，记得把 `sw.js` 里的 `CACHE` 版本号加一（如 `yueqiu-v2` → `yueqiu-v3`），否则老用户可能短时间看到旧界面。

## iPhone 上的安装与使用

- **安装**：Safari 打开站点 → 底部「分享」→「添加到主屏幕」。图标、全屏、状态栏都会按 App 处理（`apple-touch-icon`、`apple-mobile-web-app-capable`、安全区适配都已配好）。
- **首次使用**：活动页有「先载入示例数据看看」，可以先看效果再清空。
- **数据**：全部在本机 localStorage。清浏览器数据 / 卸载主屏幕图标会丢，**换手机前先导出备份**。
- **离线**：Service Worker 缓存了应用外壳，装到主屏幕后断网也能打开和记分。

## 目录结构

```
index.html            应用壳（顶栏 / 视图 / 底栏 / 弹层容器）
styles.css            全部样式（含深色模式、安全区）
js/logic.js           纯逻辑：配对、循环赛编排、计分、统计（可单测）
js/store.js           数据层：localStorage、备份导入导出、示例数据
js/app.js             界面层：渲染、路由、弹层、表单、事件处理
manifest.webmanifest  PWA 清单
sw.js                 Service Worker（导航网络优先，静态资源缓存优先）
icons/                图标（180 / 192 / 512 / maskable）
tools/make_icons.py   用 Pillow 重新生成图标
tools/test-logic.cjs  Node 下跑逻辑单测
test.html             浏览器里查看逻辑单测结果（可直接访问 /test.html）
```

## 测试

```powershell
# 逻辑单测（39 项）
& 'D:\dsh-home\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe' tools\test-logic.cjs

# 浏览器里跑：http://127.0.0.1:8765/test.html
```

端到端点击测试在 `.preview/e2e.html`（本地预览目录，不提交）：在 iframe 里模拟「建活动 → 生成对阵 → 记分 → 保存 → 看战绩」全流程。

## 已知限制（v1）

- 数据只在本机，**多人实时同步**（各自手机看同一场比分）没有做，需要后端才行。
- 没有登录、没有云端账号。
- 双打按「固定搭档」编排；需要自由轮换搭档的话要另做算法。
- 记分只记发球方球队，不区分双打的一发/二发。
