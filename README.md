# 药研智库 — 全球药典与制药工程数字知识平台

> 面向制药行业从业者（QA / QC / 生产验证 / 制剂研发 / 法规注册）及药学研究者的全栈中文数字知识枢纽。集成 **25,998 份全库药典与制药文献资源库**、**全球八大药典精编专论检索引擎**、**7 套 Three.js 互动式制药三维仿真设备实训台**、**16 项制药工程与质控计算工具**、**GMP/SOP 技术知识库**、**非覆盖式日期增量更新流水线**、**全功能后台管理系统**，并支持一键构建 **Windows 64位/32位便携与安装版（`.exe`）**、**苹果 macOS（`.dmg`/`.zip`）**、**Linux（`.AppImage`/`.deb`/`.rpm`）** 与 **Android 手机端（`.apk`）**。

---

## 目录

1. [核心功能全景](#1-核心功能全景)
2. [技术架构与小白通俗解读](#2-技术架构与小白通俗解读)
3. [项目文件结构与每个文件的作用详解](#3-项目文件结构与每个文件的作用详解)
4. [本地运行与零基础快速上手](#4-本地运行与零基础快速上手)
5. [环境变量配置保姆级教程（Web / PC `.exe` / 手机 `.apk` 全平台）](#5-环境变量配置保姆级教程web--pc-exe--手机-apk-全平台)
6. [非覆盖式日期增量数据更新指南（保留源文件）](#6-非覆盖式日期增量数据更新指南保留源文件)
7. [相对路径构建与双模式运行原理](#7-相对路径构建与双模式运行原理)
8. [多平台保姆级部署教程](#8-多平台保姆级部署教程)
   - [8.1 GitHub Actions 自动工作流（月末 00:00:00 定时唤醒 + 可手动启停 + 推 `gh-pages` 分支部署）](#81-github-actions-自动工作流月末-000000-定时唤醒--可手动启停--推-gh-pages-分支部署)
   - [8.2 Cloudflare Pages 部署](#82-cloudflare-pages-部署)
   - [8.3 Vercel 部署](#83-vercel-部署)
   - [8.4 Netlify 部署](#84-netlify-部署)
   - [8.5 独立云服务器 / VPS 全栈部署（推荐生产环境）](#85-独立云服务器--vps-全栈部署推荐生产环境)
   - [8.6 传统虚拟主机部署（宝塔面板 / cPanel / FTP）](#86-传统虚拟主机部署宝塔面板--cpanel--ftp)
   - [8.7 Windows(64/32位) · macOS · Linux 桌面端与 Android `.apk` 全平台打包教程](#87-windows6432位--macos--linux-桌面端与-android-apk-全平台打包教程)
9. [移动端（APK）与多设备桌面端适配特性](#9-移动端apk与多设备桌面端适配特性)
10. [编程与部署常见踩坑与排错指南](#10-编程与部署常见踩坑与排错指南)
11. [许可协议（CC BY-NC-SA 4.0 · 禁止未经授权商用）](#11-许可协议cc-by-nc-sa-40--禁止未经授权商用)

---

## 1. 核心功能全景

| 模块 | 包含功能与数据 | 适用场景 |
| :--- | :--- | :--- |
| **全站药典与文献资源文库** | 已脱敏并结构化收录 **25,998 份** 全球药典专著（Monograph）、完整药典卷册（USP-NF / BP / EP / JP / IPh / ChP / IP）、SOP 模板、药学电子教材与合规表单；支持中文药名/CAS 号自动映射英文通用名检索、多关键词（含 `|` 或条件）组合筛选、Google Drive **在线 PDF 预览**，并可一键跳转到对应中文精编专论。 | 下载或在线查阅完整药典 PDF，或直达中文质量标准解读 |
| **全球八大药典精编检索引擎** | 支持 **ChP（中国药典）**、**USP-NF（美国药典）**、**EP（欧洲药典）**、**BP（英国药典）**、**JP（日本药局方）**、**IP（印度药典）**、**IPh（国际药典）**、**GHP（德国顺势疗法药典）**；除中英文结构化标准外，右侧详情与左侧搜索**与 25,998 份资源文库实时双向互通**，搜任意英文药名可直接在线预览原版 PDF。 | 质量标准中文精编对照与原版 PDF 联合检索 |
| **互动式学习 · 制药三维仿真（7 套 3D 设备）** | 基于 **Three.js + WebGL** 纯代码构建的 7 台核心制药与分析仪器三维实验室：**ZP17 旋转式压片机**、**手工胶囊充填机**、**高效液相色谱虚拟实验室（HPLC）**、**药物溶出度试验仪（USP I/II）**、**紫外-可见分光光度计（UV-Vis）**、**恒温数显磁力搅拌器**、**实验室高速离心机**；支持 **360° 自由旋转、点击部件高亮聚焦解剖、结构爆炸分解视图、实时调参联动计算（停留时间/保留时间/吸光度/RCF/溶出曲线）、SOP 分步演练** 与 **GMP 常见故障排查矩阵**。 | 制药工程教学、新员工仪器实操培训、机械与分析原理演示 |
| **16 项制药工程与质控计算器** | **生产工艺（4）**：原料药批次投料折算、多组分辅料配比表、压片停留时间（Dwell Time）、收率与物料平衡。<br>**设备产能（5）**：混合机装料容积、胶囊充填机产能、旋转压片机产能、圆柱+锥形料斗容积、搅拌桨叶尖线速度（Tip Speed）。<br>**制剂处方（4）**：微丸胶囊装量与囊号匹配、颗粒胶囊净装量与总重、粉末空心胶囊号估算（000#–5#）、干混悬剂 API 投料。<br>**质控稳定性（3）**：有效期与剩余效期占比、片剂表观密度/体积、片剂脆碎度（USP &lt;1216&gt; 自动合格判定）。支持 **存证日志** 与 **报告打印**。 | 工艺放大、车间排产、片重/装量核算、QC 判定 |
| **GMP / SOP 技术知识库** | 覆盖 QA（BMR/CAPA/QMS/APR）、QC（天平/溶出仪/UV校准）、微生物（USP &lt;61&gt;/&lt;62&gt;/&lt;71&gt;/&lt;85&gt;/&lt;51&gt;）、验证管理（VMP/HVAC/清洁验证 PDE/CSV GAMP5）、色谱分析（HPLC/C18维护/ALCOA+）、生产洁净与法规指南（ICH Q12/OEB 分级）。 | SOP 模板查阅、员工 GMP 培训、合规审计准备 |
| **管理后台** | 统一 **账号 + 密码** 鉴权体系（支持 **`ADMIN_USERNAME` + `ADMIN_PASSCODE` 环境变量** 在 **Web 服务端 / 纯静态托管 / 桌面客户端 / Android `.apk`** 全端统一配置，未配环境变量时支持首次安全初始化）；包含数据总览与 JSON 导出、精编专论 CRUD、**全库 25,998+ 资源链接 CRUD**、SOP 文章多章节编辑器、16 项计算器开关与警戒阈值实时配置、计算审计日志与用户工单受理回复。 | 管理员维护药典标准、管理海量文献链接、更新 SOP 与处理用户工单 |
| **专论申请与反馈中心** | 免责声明、平台收录范围说明、在线提交新增药典品种或技术咨询工单至后台受理队列。 | 用户提交缺失品种或反馈意见 |
| **全平台离线桌面与手机客户端** | 基于 **Electron 35** 与 **Capacitor 7** 独立子工程构建：输出 **Windows 64位/32位便携版与安装版（`.exe`）**、**苹果 macOS（`.dmg`/`.zip`）**、**Linux（`.AppImage`/`.deb`/`.rpm`）** 与 **Android 安装包（`.apk`）**，均内置 25,998 份全库文献索引与 7 套 3D 制药仿真实验室，断网也能正常检索与演练。 | 内网车间离线电脑、Mac/Linux 研发机、无网实验室平板与手机随身查阅 |

---

## 2. 技术架构与小白通俗解读

可以把本项目想象成一家**现代化数字药学图书馆 + 实验室**：

- **前端（用户看到的网页界面）**：使用 **React 19 + TypeScript + Tailwind CSS v4 + Three.js** 开发。负责在手机、平板和电脑上渲染美观的页面、检索 2.6 万份文献、执行 16 项计算器的实时数学公式运算，并在客户端**零外部模型文件依赖**直接实时生成 7 套交互式 WebGL 3D 制药设备场景（哪怕在 GitHub Pages 等纯静态空间也完全零 404）。
- **构建打包工具（把源码变成浏览器能直接跑的文件）**：使用 **Vite 8**。运行 `npm run build` 后，会把 `src/` 与 `public/` 里的代码和数据打包进 `dist/` 文件夹，并自动设置 **相对路径（`base: './'`）**，保证放到任何域名或子目录都能打开。
- **后端服务（数据大管家与安全门卫）**：使用 **Node.js + Express (`server.ts`)**。它做三件核心大事：
  1. 在开发和云服务器全栈运行时，把精编专论、SOP、计算日志、用户工单持久化保存在 `data/pharma-db.json`；
  2. 通过 `server/resourcesDb.ts` 将近 2.6 万条文献加载进内存高速缓存，提供分页、多关键词与分面检索接口 `/api/resources`；
  3. 对管理员密码使用 Node 原生 `crypto.scryptSync` 加盐哈希加密，防止未登录的人篡改后台数据。
- **双模式自适应降级（重点亮点）**：
  - 如果你把项目部署在 **独立云服务器 / Node.js 环境**，前端会自动连接后端 `/api/*` 接口，实现真正的跨设备多人实时持久化。
  - 如果你只把 `dist/` 打包上传到 **GitHub Pages / Cloudflare Pages / Vercel / Netlify / 虚拟主机** 等无 Node 后端的纯静态空间，代码检测到连不上 `/api/` 时会 **自动切换为纯静态本地模式**（直接异步读取打包在 `dist/data/pharma-resources.json` 中的 25,998 条资源，并将用户收藏、工单与后台试编辑增量保存在浏览器 `localStorage` 中），页面绝对不会白屏报错！

---

## 3. 项目文件结构与每个文件的作用详解

下面是项目里**每一个目录与文件**的完整清单，方便新手快速定位“想改某个东西该找哪个文件”：

```text
.
├── .github/
│   └── workflows/
│       ├── build-apps.yml           # 全平台客户端云打包工作流：云端编译 Windows 64/32位 .exe、苹果 macOS .dmg/.zip、Linux .AppImage/.deb/.rpm 与 Android .apk
│       └── deploy.yml               # GitHub Actions 网页工作流：月末(28–31日)00:00:00定时唤醒执行 scripts + 可手动启停 + 相对路径推 gh-pages 部署
├── data/                            # 【后端核心数据目录】永远保留历史日期快照，不覆盖源文件
│   ├── pharma-db.json               # 服务端核心业务库（精编专论 / SOP 文章 / 计算器配置 / 审计日志 / 工单 / 管理员账号与 scrypt 哈希）
│   ├── pharma-resources.json        # 已清洗脱敏的全站 25,998 条数字文献基准源文件（约 9.1 MB）
│   └── resources-manifest.json      # （增量更新后自动生成）记录当前生效的带日期快照文件名与更新历史
├── desktop/                         # 【跨平台桌面端独立子工程（Windows 64/32位 · macOS · Linux）】与网页端依赖完全隔离
│   ├── .npmrc                       # 桌面端 npm 策略配置（legacy-peer-deps=true）
│   ├── assets/
│   │   ├── icon.ico                 # Windows 多尺寸应用图标（由 scripts/generate-app-icons.mjs 自动生成）
│   │   └── icon.png                 # 桌面端 512×512 PNG 应用图标（兼作 macOS .icns 与 Linux .png 图标源）
│   ├── scripts/
│   │   └── prepare-dist.mjs         # 打包前置脚本：同步版本号到 desktop/package.json 并将 dist/ 拷贝到 desktop/app-dist/
│   ├── main.cjs                     # Electron 主进程：内嵌 127.0.0.1 本地服务（含 `.env` 环境变量/local scrypt 后台鉴权 API）、跨三系统菜单与标题栏版本号
│   ├── package.json                 # Electron + electron-builder 配置：定义 Windows x64/ia32 (Portable+Setup)、macOS (.dmg/.zip) 与 Linux (.AppImage/.deb/.rpm) 规则
│   └── preload.cjs                  # Electron 预加载安全桥接脚本：通过 contextBridge 暴露受控桌面端能力标识
├── mobile/                          # 【Android 手机端独立子工程】基于 Capacitor 7，与网页端依赖完全隔离
│   ├── .npmrc                       # 移动端 npm 策略配置（legacy-peer-deps=true）
│   ├── assets/
│   │   ├── icon.png                 # Android 主图标源文件（512×512 PNG）
│   │   └── mipmap-*/ic_launcher.png # Android 各分辨率桌面启动图标（mdpi / hdpi / xhdpi / xxhdpi / xxxhdpi）
│   ├── scripts/
│   │   ├── build-apk.mjs            # 自动识别签名密钥、按动态版本号命名产物并调用 Gradle 编译可直接安装到手机的 .apk（输出至 mobile/release/）
│   │   └── prepare-android.mjs      # 同步 dist/ -> mobile/www/、写入递增版 Android versionCode/versionName、清理自适应图标并适配 Android 15 导航栏防遮挡
│   ├── capacitor.config.json        # Capacitor 配置文件（应用包名 org.pharmaresearch.hub、中文名“药研智库”、HTTPS 本地容器协议）
│   └── package.json                 # Capacitor Core / CLI / Android 依赖清单与一键编译脚本
├── public/
│   ├── data/
│   │   └── pharma-resources.json    # 纯静态打包副本（npm run build 时自动拷贝进 dist/data/，供 GitHub Pages/桌面端/手机端离线使用）
│   ├── favicon.ico                  # 网页浏览器标签页 Favicon（与 Windows .exe 及手机端完全同源同一套矢量算法生成）
│   └── logo.png                     # Web/PC/APK 顶部导航栏通用高清 Logo（512×512，与三端应用图标 100% 一致）
├── scripts/
│   ├── build_links8.py              # Python 离线制表脚本：把采集明细与专论汇总为 8 列 Excel 与 Markdown 文档
│   ├── generate-app-icons.mjs       # 零依赖 Node 图标生成器：同源渲染并输出 Windows .ico/.png、Android 全套 mipmap 及网页 favicon.ico/logo.png
│   ├── incremental-update.mjs       # Node.js 非覆盖式日期增量更新脚本：先复制原文件加日期后缀，再增量合并清洗
│   └── sync-version.mjs             # 三端统一版本号自动递增与同步引擎（本地构建自增 patch / CI 按构建号或标签生成唯一版本）
├── server/
│   ├── db.ts                        # 业务数据库读写器（原子写入防损坏）、scrypt 密码加密验证、首页统计计算
│   ├── resourcesDb.ts               # 全站资源文库查询与保存引擎（自动识别最新带日期快照，防止覆盖基准源文件）
│   └── seedData.ts                  # 系统首次启动时自动灌入的初始数据（14条精编药典、8篇长SOP、16项计算器配置）
├── src/
│   ├── assets/
│   │   └── images/                  # 存放 4 张制药实验室与设备高清实景图（打包时自动复制到 dist/src/assets/images/）
│   ├── components/
│   │   ├── AboutContactView.tsx     # 「联系与关于」页面：平台介绍、合规免责声明、用户反馈/专论申请表单
│   │   ├── AdminConsole.tsx         # 「管理后台」完整界面：Web/桌面/手机三端统一账号密码鉴权、备份、精编专论/全库资源/SOP/计算器/工单管理
│   │   ├── CalculatorsView.tsx      # 「计算工具」页面：包含全部 16 项制药与 QC 计算器的数学公式、输入界面及存证打印
│   │   ├── DrivePreviewModal.tsx    # 公用在线 PDF 预览弹窗组件：供「药典检索」与「资源文库」共同调用（88dvh + 顶部/底部安全区自适应）
│   │   ├── Footer.tsx               # 网站底部栏：品牌徽标+版本号、手机端对称双列快捷触控网格+日夜间切换+返回顶部、桌面端单行排版
│   │   ├── HomePage.tsx             # 「首页」：搜索横幅、4项核心数据栏、2/4列响应式八大药典入口网格、三大模块展示
│   │   ├── ImageWithFallback.tsx    # 图片安全加载组件：如果图片意外加载失败会自动显示优雅的占位卡片，防止出现裂图图标
│   │   ├── KnowledgeView.tsx        # 「知识库」页面：按 QA/QC/微生物/验证/色谱等分类筛选、SOP 全文阅读、收藏与打印
│   │   ├── MobileTabBar.tsx         # 移动端底部拇指导航栏（仅小屏/APK 显示：首页 / 药典 / 文库 / 3D仿真 / 计算，带超窄屏与安全区适配）
│   │   ├── Navbar.tsx               # 顶部导航栏：统一显示 ./logo.png 品牌图标、电脑端三区单行与登录态按钮，手机端可滚动抽屉+日夜间切换
│   │   ├── PharmacopoeiaView.tsx    # 「药典检索」页面：八大药典筛选 + 与全库 25,998 份原版 PDF 专著实时联动预览
│   │   ├── ResourceLibraryView.tsx  # 「资源文库」页面：25,998 条文献检索、中文/CAS 号扩展映射及一键直达对应中文精编专论
│   │   └── SimulationsView.tsx      # 「3D 仿真」页面：无遮挡独立画布视口（顶部标题栏 + 纯净 Canvas + 部件聚焦栏 + 底部控制条）、SOP 演练与故障排查台
│   ├── data/
│   │   └── staticFallback.ts        # 纯静态部署时的内置兜底数据与 localStorage 读写工具
│   ├── services/
│   │   └── api.ts                   # 前端通信与三端鉴权总管：自适应对接 Web 后端 / Electron `/api/desktop-auth` / 静态加盐校验器
│   ├── simulations/                 # 【三维仿真引擎模块】100% 纯代码过程化 PBR 建模，零外部资源依赖
│   │   ├── builders/
│   │   │   ├── analyticalBuilders.ts    # 分析仪器 3D 构建器：HPLC 液相色谱、USP I/II 溶出仪、UV-Vis 分光光度计
│   │   │   ├── generalLabBuilders.ts    # 通用设备 3D 构建器：恒温数显磁力搅拌器、台式高速离心机
│   │   │   ├── index.ts                 # 场景装配统一分发入口
│   │   │   └── manufacturingBuilders.ts # 固体制剂 3D 构建器：ZP17 旋转式压片机、手工胶囊充填机
│   │   ├── catalog.ts               # 7 套设备的中文部件注释、SOP 标准步骤、GMP 培训要点、故障排查及公式计算配置
│   │   ├── threeHelpers.ts          # Studio IBL 环境光、程序化拉丝金属/台面纹理、射线点击高亮、软件光栅降级适配
│   │   └── types.ts                 # 三维仿真参数、部件焦点与每帧上下文的 TypeScript 类型定义
│   ├── types/
│   │   └── pharma.ts                # 全项目共享的 TypeScript 数据结构定义（规定药典、资源、SOP、计算器、工单的数据格式）
│   ├── utils/
│   │   ├── cryptoHash.ts            # 纯 TypeScript SHA-256 加盐凭据校验工具（兼容 HTTP / HTTPS / Android WebView）
│   │   └── resourceMatcher.ts       # 药典检索与资源文库双向互通引擎（中文/CAS 自动转英文 INN 检索词、反查对应中文专论）
│   ├── App.tsx                      # 前端总调度器：管理页面路由切换、双向传参跳转、深色模式、移动底部防遮挡留白及管理员登录态
│   ├── index.css                    # 全局样式表：Tailwind CSS v4、刘海/手势条安全区、.pb-mobile-dock、scroll-padding 防遮挡与 iOS 16px 输入保护
│   ├── main.tsx                     # React 启动入口文件：把 App.tsx 挂载到 index.html 的 #root 节点上
│   └── vite-env.d.ts                # 全局编译期常量类型声明（如 `__APP_VERSION__`、`__BUILD_TIME__`、`__STATIC_ADMIN_VERIFIER__`）
├── .dockerignore                    # Docker 构建忽略清单（排除本地依赖与客户端编译目录，不打包敏感配置）
├── .env.example                     # 环境变量模板文件（说明 ADMIN_USERNAME、ADMIN_PASSCODE、SESSION_SECRET、UPSTREAM_SITE_URL 等参数）
├── .gitignore                       # Git 忽略清单（防止把 node_modules、dist、.env 私密配置上传到 GitHub）
├── .npmrc                           # npm 解析策略文件（启用 legacy-peer-deps=true 防止 CI/Cloudflare 遇可选同级依赖报错）
├── bun.lock                         # 若本地使用 Bun 安装依赖生成的锁文件
├── Dockerfile                       # 全栈 Web 服务端 Docker 容器打包文件（自动发布至仓库右侧 GitHub Packages / ghcr.io）
├── LICENSE                          # 非商业许可协议文件（CC BY-NC-SA 4.0，禁止未经书面授权的商业使用）
├── README.md                        # 本保姆级使用手册（功能全景、全文件逐一讲解、环境变量、多平台部署与常见踩坑指南）
├── index.html                       # 网页 HTML 骨架：引入相对路径 ./favicon.ico 与 ./logo.png、设置中文语言声明、SEO 描述与 Google 字体引用
├── metadata.json                    # 平台应用元信息描述文件（名称与能力声明）
├── netlify.toml                     # Netlify 平台自动部署配置文件（指定发布目录为 dist 并开启单页路由重写）
├── package.json                     # 项目身份证与脚本清单（列出依赖包，以及 dev / build / start / lint / sync:data 命令）
├── server.ts                        # 后端总入口：启动 Express 服务器，提供所有 /api/* 接口，并在开发/生产模式下托管前端页面
├── tsconfig.json                    # TypeScript 编译器配置（决定语法检查严格度与 @ 路径别名）
├── vercel.json                      # Vercel 平台自动部署配置文件（指定 dist 输出目录与路由重写）
└── vite.config.ts                   # Vite 打包配置：设置 base: './' 相对路径、注入加盐静态鉴权哈希、禁用 HMR 时拦截 WS 及生成 .nojekyll
```

---

## 4. 本地运行与零基础快速上手

### 第一步：准备运行环境
1. 在电脑上安装 **Node.js**（推荐 **v22.x LTS** 及以上版本，下载地址：<https://nodejs.org/>）。
2. 打开终端（Windows 可用 PowerShell 或 CMD，Mac 用终端 Terminal），进入项目根目录后验证环境：
   ```bash
   node -v
   npm -v
   ```

### 第二步：安装项目依赖
```bash
npm install
```
> 若国内网络安装缓慢，可临时指定镜像源：`npm install --registry=https://registry.npmmirror.com`

### 第三步：配置管理员账号密码等环境变量（可选，Web / PC / APK 通用）
复制 `.env.example` 为 `.env`：
```bash
cp .env.example .env
```
- 如果你希望通过环境变量统一指定**管理后台登录账号与密码**，请在 `.env` 中填入：
  ```env
  ADMIN_USERNAME=admin
  ADMIN_PASSCODE=你的强密码
  ```
- 如果留空，首次打开页面或客户端里的 **「管理后台」** 时，系统会自动弹出 **「首次启用：设置管理员账号与密码」** 表单，由你自行设定（设定后立即持久化并锁定初始化入口）。

### 第四步：启动全栈开发服务器
```bash
npm run dev
```
看到控制台输出 `Server listening on http://localhost:3000` 后，用浏览器访问：**`http://localhost:3000`**。

### 第五步：常用命令速查
| 命令 | 作用 |
| :--- | :--- |
| `npm run dev` | 启动前后端一体化开发服务（端口 `3000`） |
| `npm run build` | 使用 Vite 打包生产版纯静态文件到 `dist/` 目录（相对路径模式，含 `dist/data/pharma-resources.json`） |
| `npm run lint` | 运行 `tsc --noEmit` 检查全项目是否有 TypeScript 类型或语法错误 |
| `npm run start` | 以生产模式运行 `server.ts`（需先执行 `npm run build` 生成 `dist/`） |
| `npm run sync:data` | 执行非覆盖式日期增量数据更新脚本（先复制原文件并加日期后缀，再增量合并去重） |
| `npm run version:bump` | 手动递增三端统一版本号（默认 patch +1，支持 `-- minor` / `-- major`）并同步根目录、`desktop/` 与 `mobile/` |
| `npm run version:set -- 1.2.0` | 手动指定统一版本号（例如 `1.2.0`），同时写入 Web / Windows / Android 配置文件 |
| `npm run build:icons` | 同源重新生成完全一致的 Windows（`.ico`/`.png`）、Android（`mipmap-*`）与网页（`favicon.ico`/`logo.png`）图标 |
| `npm run build:win` | **自动递增版本号**、构建前端并同时打包 **Windows 64位 (`x64`) + 32位 (`ia32`) 便携版与安装版 `.exe`**（输出到 `desktop/release/`） |
| `npm run build:win:x64` | 仅打包 **Windows 64位 (`x64`)** 便携版 + 安装版 `.exe` |
| `npm run build:win:ia32` | 仅打包 **Windows 32位 (`ia32`)** 便携版 + 安装版 `.exe`（兼容老旧 32 位实验电脑） |
| `npm run build:win:portable` | **自动递增版本号**并打包 **Windows 64位 & 32位便携版 `.exe`**（单文件绿色免安装，直接双击运行） |
| `npm run build:win:setup` | **自动递增版本号**并打包 **Windows 64位 & 32位安装版 `.exe`**（支持自定义安装路径与创建桌面快捷方式） |
| `npm run build:mac` | **自动递增版本号**并在 macOS 上编译 **苹果 macOS `.dmg` 与 `.zip`**（同时兼容 M 芯片 `arm64` 与 Intel `x64`） |
| `npm run build:linux` | **自动递增版本号**并在 Linux 上编译 **`.AppImage`、`.deb`（Ubuntu/Debian/统信UOS）与 `.rpm`（Fedora/CentOS）** |
| `npm run build:apk` | **自动递增版本号与 Android `versionCode`**、同步 Capacitor 工程并编译 **Android `.apk`**（输出到 `mobile/release/`） |

---

## 5. 环境变量配置保姆级教程（Web / PC `.exe` / 手机 `.apk` 全平台）

> 💡 **小白理解“环境变量”**：你可以把它看作软件运行前读取的一张**“私密配置小纸条”**（如管理后台账号密码、数据更新网址等）。把密码写在环境变量而不是直接写死在代码里，既**安全不泄露**，又能让你不改一行代码就换密码或换配置。

### 5.1 全部环境变量一览表
项目根目录自带模板文件 **`.env.example`**（已附全中文注释）：

| 变量名 | 是否必填 | 默认值 | 适用端 | 用途与填法说明 |
| :--- | :--- | :--- | :--- | :--- |
| **`ADMIN_USERNAME`** | 选填 | `admin`（当仅配了密码时） | Web / PC `.exe` / Android `.apk` | **管理后台登录账号**（至少 2 个字符，建议纯字母/数字，如 `pharma_admin`） |
| **`ADMIN_PASSCODE`** | 选填 | 空（留空则进页面首次初始化） | Web / PC `.exe` / Android `.apk` | **管理后台登录密码**（至少 6 位强密码）。配置后会禁用首次初始化页面 |
| **`SESSION_SECRET`** | 生产推荐 | 自动生成随机串 | Web 全栈服务端 (`server.ts`) | 服务端签名管理员登录令牌（Token）的随机密钥，建议 32 位以上随机字符串 |
| **`UPSTREAM_SITE_URL`** | 选填 | 空 | 增量脚本 / GitHub Actions | `scripts/incremental-update.mjs` 与月末定时任务自动拉取增量数据的源地址 |
| **`NODE_ENV`** | 生产必填 | `development` | Web 全栈服务端 (`server.ts`) | 云服务器部署时设为 `production`，告知后端托管打包好的 `dist/` 静态前端 |
| **`WORKFLOW_PAUSED`** | 选填 | `false` | GitHub Actions Variables | 设为 `true` 时一键暂停月末定时增量与自动构建部署；改回 `false` 即恢复 |
| **`ANDROID_KEYSTORE_*`** | 选填 | 走标准调试签名 | Android `.apk` 正式版打包 | 包括 `ANDROID_KEYSTORE_PATH` / `PASSWORD` / `ALIAS` / `KEY_PASSWORD` 四项 |

---

### 5.2 不同部署平台分别在哪里配置环境变量？

#### ① 本地开发 & 独立云服务器 / VPS（最常用 `.env` 文件）
1. 在项目根目录复制模板生成真正生效的 `.env` 文件：
   ```bash
   cp .env.example .env
   ```
   *(Windows 用户也可直接在文件管理器复制 `.env.example` 重命名为 `.env`)*
2. 用记事本、VS Code 或 `nano .env` 打开并填入（**注意：等号 `=` 左右不要留空格**）：
   ```env
   NODE_ENV=production
   ADMIN_USERNAME=pharma_admin
   ADMIN_PASSCODE=MyStrongPass@2026
   SESSION_SECRET=change_this_to_a_32_char_random_secret_string
   UPSTREAM_SITE_URL=
   ```
3. 保存后重启服务（本地重启 `npm run dev`，服务器执行 `pm2 restart pharma-wiki`）。`.gitignore` 已自动排除 `.env`，**绝不会误传到 GitHub**。

#### ② GitHub Pages + GitHub Actions 云端打包（网页 / `.exe` / `.apk` 共用）
打开你的 GitHub 仓库网页 → 顶部点 **Settings** → 左侧展开 **Secrets and variables** → 点击 **Actions**：
1. 切换到 **`Variables`** 标签页 → 点击 **`New repository variable`**：
   - 添加 **`ADMIN_USERNAME`**（例如 `admin`）
   - 如需月末定时增量同步，添加 **`UPSTREAM_SITE_URL`**（填入源站地址）
2. 切换到 **`Secrets`** 标签页 → 点击 **`New repository secret`**：
   - 添加 **`ADMIN_PASSCODE`**（填入你的强密码，GitHub 会永久加密隐藏该密码，任何人都看不到明文）
3. 配置完成后，重新运行一次 **部署工作流 (`deploy.yml`)** 或 **客户端编译工作流 (`build-apps.yml`)**，新生成的网页、`gh-pages` 分支、Windows `.exe` 和 Android `.apk` 就会自动受此账号密码保护！

#### ③ Cloudflare Pages 部署配置
1. 登录 Cloudflare Dashboard → 进入你的 Pages 项目 → 点击 **Settings → Environment variables**。
2. 在 **Production**（以及按需在 Preview）下分别点 **Add variable**：
   - `ADMIN_USERNAME` = `你的账号`
   - `ADMIN_PASSCODE` = `你的密码`
   - 可选：`NODE_VERSION` = `22`
3. 保存后到 **Deployments** 页面点击最近一次部署右侧 `...` → **Retry deployment** 重新打包生效。

#### ④ Vercel 部署配置
1. 打开 Vercel 控制台 → 进入项目 → **Settings → Environment Variables**。
2. 填入 **`ADMIN_USERNAME`** 与 **`ADMIN_PASSCODE`**，勾选 Production / Preview 后点击 **Save**。
3. 前往 **Deployments** 对最新记录点击 **Redeploy** 触发重新构建。

#### ⑤ Netlify 部署配置
1. 打开 Netlify 控制台 → **Site configuration → Environment variables → Add a variable**。
2. 添加 **`ADMIN_USERNAME`** 与 **`ADMIN_PASSCODE`** 并保存。
3. 切换到 **Deploys → Trigger deploy → Deploy site** 重新打包生效。

#### ⑥ Windows PC 桌面端（便携版 / 安装版 `.exe`）免重新打包改密码！
Windows 桌面端支持**三层环境变量读取**，无需重编 `.exe` 就能改后台密码：
- **方式 1（便携版 `.exe` 最推荐）**：在 `YaoYanZhiKu-Portable-<版本号>-win-x64.exe` **同级文件夹**下新建 `.env` 文件，写入：
  ```env
  ADMIN_USERNAME=admin
  ADMIN_PASSCODE=12345678
  ```
  关闭软件再双击打开，即刻使用新账号密码登录！
- **方式 2（安装版 `.exe` 推荐）**：按 `Win + R` 输入 `%APPDATA%\药研智库` 回车，把 `.env` 文件放进该目录即可。
- **方式 3**：若你未放外置 `.env` 文件，桌面端会自动回退到 GitHub 云端构建时注入的 `ADMIN_USERNAME` / `ADMIN_PASSCODE`；若两者均未配，则首次打开桌面的 **「管理后台」** 直接在界面上设置并加密保存。

#### ⑦ Android 手机端（`.apk`）
- **推荐做法**：按上面「② GitHub Actions 云端打包」提前在仓库 Variables/Secrets 配好 `ADMIN_USERNAME` 和 `ADMIN_PASSCODE`，再点击云端编译 `.apk`（构建期会转为随机盐 SHA-256 校验器写进安装包，**反编译 APK 也看不到明文密码**）。
- **免配置做法**：如果你打包时完全没填环境变量，首次在手机上打开 App 的 **「管理后台」**，系统会引导你现场设置一次账号与密码并加密存储在手机本地。

---

### 5.3 环境变量生效优先级与新手避坑
1. **生效优先级（从高到低）**：
   - Windows 桌面端：`同级/userData 外置 .env` &gt; `Windows 系统环境变量` &gt; `打包期 GitHub Secrets` &gt; `首次界面初始化`
   - Web 全栈版：`.env / 服务器进程环境变量` &gt; `data/pharma-db.json 中首次初始化的加密账号`
   - 静态网页 / Android APK：`构建期环境变量 (ADMIN_USERNAME / ADMIN_PASSCODE)` &gt; `设备本地首次初始化`
2. **Windows 记事本建 `.env` 变成 `.env.txt` 的坑**：Windows 默认隐藏已知文件后缀，用记事本保存时若选错了类型，文件名实际上是 `.env.txt`，程序读不到！请在文件夹顶部菜单「查看 → 勾选 **文件扩展名**」，确认名字严格是 `.env`（没有 `.txt` 后缀）。
3. **静态托管改了环境变量不生效的坑**：GitHub Pages / Cloudflare / Vercel / Netlify / APK 都是在 **`npm run build` 打包那一刻** 把账号密码编译成加密校验器的，改完后台环境变量**一定要重新点一次 Deploy / Run workflow** 才会生效。

---

## 6. 非覆盖式日期增量数据更新指南（保留源文件）

为了在**上游数据源更新或导入新抓取批次**时确保**绝对不破坏、不覆盖任何原始数据文件**，项目内置了 **`scripts/incremental-update.mjs`**（纯 Node.js 零额外依赖脚本）。

### 核心保护机制（怎么做到绝不覆盖源文件？）
1. **自动寻找当前最新基准文件**：优先查找 `data/` 下最新的带日期文件 `pharma-resources_YYYY-MM-DD.json`，若没有则读取初始基准文件 `data/pharma-resources.json`。
2. **先完整复制，再追加日期命名**：把原文件完整复制成 **`data/pharma-resources_YYYY-MM-DD.json`**（例如 `data/pharma-resources_2026-12-10.json`；如果当天已经跑过一次，会自动追加时分秒变成 `pharma-resources_2026-12-10_143022.json`，**连同日旧快照也绝不覆盖**）。
3. **自动清洗脱敏 + 智能去重**：
   - 自动剥离任何上游站点 URL、品牌名称、HTML 实体（如 `&ndash;`、`&#12297;`）、`%20` 编码、无效 `${fileId}` 模板及表单链接；
   - 按 **Google Drive 文件 ID** 或标准化 URL 自动去重：全新条目分配递增编号 `res-26001` 追加进新文件；同一文件的不同网盘链接则补充进 `urlVariants`（备用镜像）。
4. **更新索引清单与静态副本**：
   - 更新 `data/resources-manifest.json` 指向最新日期文件名；
   - 服务端 `server/resourcesDb.ts` 会自动热加载清单里指向的最新日期快照，**无需改动代码**；
   - 同时仅将最新生效的那一份写入 `public/data/pharma-resources.json`（这样 `data/` 目录保存了所有历史日期文件方便追溯，而 `dist/` 只打包最新那一份约 9.1 MB 的文件，不会让部署包体积翻倍）。

### 常用增量更新命令

1. **先模拟演练（`--dry-run`），不生成也不修改任何文件，提前看会新增几条**：
   ```bash
   node scripts/incremental-update.mjs --input ./new_scan.jsonl --dry-run
   ```

2. **从本地采集/导出文件增量合并**（支持 `scripts/build_links8.py` 使用的 `full_scan.jsonl`、`se_monographs.json` 或 JSON 数组）：
   ```bash
   npm run sync:data -- --input ./new_scan.jsonl
   ```

3. **从上游站点公开 Feed 自动拉取新增文章并合并**（通过参数或环境变量传入地址，不硬编码在项目源码中）：
   ```bash
   npm run sync:data -- --source https://你的上游数据源域名
   ```
   或通过环境变量运行：
   ```bash
   UPSTREAM_SITE_URL=https://你的上游数据源域名 npm run sync:data
   ```

4. **手动指定日期后缀**（例如补跑昨天的数据快照）：
   ```bash
   npm run sync:data -- --input ./patch.json --date 2026-12-09
   ```

5. **配套 Python 制表工具（`scripts/build_links8.py`）**：
   - 如果你需要离线把原始 `full_scan.jsonl` 与 `se_monographs.json` 整理成 **8 列 Excel 表格**和 **Markdown 清单**，可安装 Python 依赖 `pip install openpyxl` 后按该脚本中的目录配置运行 `python3 scripts/build_links8.py`。

---

## 7. 相对路径构建与双模式运行原理

很多新手部署到 **GitHub Pages**（地址常为 `https://你的名字.github.io/仓库名/`）或者 **虚拟主机子目录** 时，常常遇到“首页白屏、CSS 加载失败、图片/JSON 404”的坑。原因在于默认打包生成的路径是绝对根路径 `/assets/xxx.js`，浏览器会去域名根目录寻找，从而找不到文件。

**本项目已从底层彻底解决此问题：**
1. `vite.config.ts` 中已配置 **`base: './'`**，打包出的 `dist/index.html` 中所有 JS/CSS 引用均为 `./assets/...` 相对路径；
2. 首页图片路径统一使用 **`./src/assets/images/...`** 相对路径，且打包钩子会自动把 `src/assets` 复制到 `dist/src/assets`，同时自动写入 **`.nojekyll`** 空文件；
3. `public/data/pharma-resources.json` 在打包时会自动进入 `dist/data/pharma-resources.json`，前端静态模式通过相对路径 **`./data/pharma-resources.json`** 直接加载 25,998 条资源，放到任何子目录下都能零配置正常检索；
4. `src/services/api.ts` 中请求接口统一转换为 `./api/...` 相对路径，并在纯静态托管环境自动降级为内置数据 + `localStorage` 增量补丁（既不触发 5MB 存储爆仓，又能保存你在本地预览时的修改）。

---

## 8. 多平台保姆级部署教程

### 8.1 GitHub Actions 自动工作流（月末 00:00:00 定时唤醒 + 可手动启停 + 推 `gh-pages` 分支部署）

项目已内置一体化工作流文件 **`.github/workflows/deploy.yml`**，包含三大核心能力：

1. **阶段 1 (`incremental-data-sync`) — 月末（28–31 日）凌晨 00:00:00 自动唤醒执行 `scripts`**：
   - 使用 Cron 定时器 **`0 0 28-31 * *`**：每月 28、29、30、31 日凌晨 `00:00:00 (UTC)` 唤醒（如需按北京时间 UTC+8 凌晨 `00:00:00` 运行，可将 YAML 中该行改为 `0 16 28-31 * *`）；
   - 通过日期判断 `[ "$(date -u -d '+1 day' '+%d')" = "01" ]`，精准识别**当月最后一天**（平年 2 月 28 日、闰年 2 月 29 日、小月 30 日、大月 31 日），只在真正的月末最后一天自动运行 `scripts/incremental-update.mjs` 与校验 `scripts/build_links8.py`，其余几天自动跳过；
   - 若拉取到新资源，会**先复制原文件并加日期后缀**生成 `data/pharma-resources_YYYY-MM-DD.json` 同步推回 `main` 分支（原文件绝不覆盖），再自动流转到下一阶段重新打包发布上线。
2. **阶段 2 (`build-and-push-gh-pages`) — 相对路径打包并推送 `gh-pages` 分支**：
   - 拉取最新 `main` 分支源码 → 安装依赖 → `npm run build`（相对路径 `./` 打包，自动带入 `dist/data/pharma-resources.json` 与 `.nojekyll`）→ 强制推送产物到 **`gh-pages`** 分支。
3. **阶段 3 (`deploy-gh-pages`) — 检出 `gh-pages` 分支正式部署 Pages**：
   - 检出 **`gh-pages`** 分支产物 → 上传 Pages Artifact → 部署发布到 GitHub Pages。

#### 如何首次配置、自动/手动启动与随时停止？
1. **开启仓库写入权限**：打开 GitHub 仓库 → **Settings → Actions → General → Workflow permissions**，勾选 **`Read and write permissions`** 后点击 **Save**（否则工作流无法推送 `gh-pages` 或自动提交月末日期快照）。
2. **设置 Pages 发布源**：左侧进入 **Settings → Pages** → **Build and deployment / Source** 下拉选择 **`GitHub Actions`**。
3. **配置数据源与管理后台环境变量（可选）**：
   - 进入仓库 **Settings → Secrets and variables → Actions → Variables**：可新建 **`UPSTREAM_SITE_URL`**（月末增量数据源）与 **`ADMIN_USERNAME`**（管理员登录账号，不填默认 `admin`）；
   - 进入 **Secrets**：可新建 **`ADMIN_PASSCODE`**（管理员登录密码）。工作流在打包网页、Windows `.exe` 与 Android `.apk` 时会自动把凭据转为安全加盐哈希注入校验器。
4. **手动启动（随时按需执行）**：打开仓库顶部 **Actions** → 选中工作流 → 点击右侧 **`Run workflow`**，在下拉选项中选择模式即可立即手动运行：
   - `sync-and-deploy`：立即执行增量脚本 + 打包推送并部署 `gh-pages`
   - `sync-only`：仅运行 `scripts` 生成带日期的新数据快照，暂不重新部署网页
   - `deploy-only`：跳过同步脚本，直接打包部署最新代码到 `gh-pages`
   - `dry-run`：仅模拟检测是否有新增条目，不复制也不写入任何文件
5. **如何自动或手动停止 / 暂停工作流？**
   - **运行中立即中止**：在 Actions 任务详情页右上角点击 **`Cancel workflow`**，即可立刻停止当前运行；
   - **一键暂停自动触发（推荐）**：在仓库 **Variables** 新建或修改变量 **`WORKFLOW_PAUSED`** = `true`，无需改代码即可让定时器与自动构建全部安全跳过（改为 `false` 即恢复）；
   - **彻底关闭定时器**：在 Actions 左侧点击工作流右上角 `...` → 选择 **`Disable workflow`**，即可完全停用定时任务与触发器（需要时点 `Enable workflow` 恢复）。

---

### 8.2 Cloudflare Pages 部署

Cloudflare Pages 全球 CDN 访问速度快且免费额度极高（单文件上限 25 MiB，本项目静态资源 JSON 约 **9.1 MB**，完全合规且加载迅速），提供两种部署方式：

#### 方式 A：绑定 GitHub 仓库自动构建（推荐）
1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → 左侧菜单进入 **Workers & Pages** → 点击 **Create** → 选择 **Pages** → **Connect to Git**。
2. 授权并选择你的 GitHub 仓库。
3. 填写构建设置（Build settings）：
   - **Production branch**：`main`
   - **Framework preset**：`Vite`（或 `None`）
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
   - **Environment variables**：按需添加 `ADMIN_USERNAME`、`ADMIN_PASSCODE`（可选加 `NODE_VERSION` = `22`）
4. 点击 **Save and Deploy**，约 1 分钟后即可通过 `*.pages.dev` 域名访问（支持绑定自己的域名并自动签发 SSL 证书）。

#### 方式 B：本地打包后直接网页上传 `dist/`
1. 在本地运行：
   ```bash
   npm install
   npm run build
   ```
2. 在 Cloudflare Pages 选择 **Upload assets**，直接把生成的整个 **`dist`** 文件夹拖入上传即可上线！

---

### 8.3 Vercel 部署

项目根目录已内置 `vercel.json`，Vercel 会自动识别构建配置：

1. 打开 [Vercel](https://vercel.com/) 并使用 GitHub 账号登录。
2. 点击 **Add New...** → **Project** → 导入本项目 GitHub 仓库。
3. 核对默认参数（已被 `vercel.json` 自动接管）：
   - **Framework Preset**：`Vite`
   - **Build Command**：`npm run build`
   - **Output Directory**：`dist`
   - **Environment Variables**：可按第 5 节填入 `ADMIN_USERNAME` 与 `ADMIN_PASSCODE`
4. 点击 **Deploy** 等待构建完成即可获得线上访问域名。

> 命令行部署方式（适合本地一键发布）：
> ```bash
> npm i -g vercel
> npm run build
> vercel --prod
> ```

---

### 8.4 Netlify 部署

项目根目录已内置 `netlify.toml`，支持 Git 自动构建与拖拽上传两种方式：

#### 方式 A：连接 Git 自动部署
1. 登录 [Netlify](https://app.netlify.com/) → 点击 **Add new site** → **Import an existing project**。
2. 选择 GitHub 并关联你的仓库。
3. 确认构建配置（`netlify.toml` 会自动填入）：
   - **Build command**：`npm run build`
   - **Publish directory**：`dist`
   - **Environment variables**：可按第 5 节填入 `ADMIN_USERNAME` 与 `ADMIN_PASSCODE`
4. 点击 **Deploy site**。

#### 方式 B：极简拖拽部署（无需连接 Git）
1. 本地执行 `npm run build` 得到 `dist` 文件夹。
2. 打开 [Netlify Drop](https://app.netlify.com/drop)，把 `dist` 文件夹直接拖进浏览器虚线框内，30 秒即刻生成公网网址！

---

### 8.5 独立云服务器 / VPS 全栈部署（推荐生产环境）

如果你希望**开启完整 Node.js 后端、让所有用户的数据真实保存在服务器硬盘上、使用正式管理员密码登录并执行定时增量更新**，请部署在腾讯云、阿里云、AWS、DigitalOcean 或任意 Linux VPS 上。

#### 1. 安装 Node.js 22 与进程守护工具 PM2
以 Ubuntu / Debian 为例：
```bash
# 安装 Node.js 22
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs

# 验证版本
node -v

# 全局安装 PM2（保证服务器重启或程序异常退出后自动拉起）
sudo npm install -g pm2
```

#### 2. 上传源码、构建并配置环境变量
```bash
# 假设项目放在 /var/www/pharma-wiki
cd /var/www/pharma-wiki

# 安装依赖
npm install

# 打包前端静态资源到 dist/
npm run build

# 配置生产环境变量
cp .env.example .env
nano .env
```
在 `.env` 中写入生产配置：
```env
NODE_ENV=production
ADMIN_USERNAME=请设置管理员账号
ADMIN_PASSCODE=请设置一个高强度管理员密码
SESSION_SECRET=请设置一段至少32位的随机复杂字符串
# 如需定时增量拉取上游更新，可在此填写数据源地址
UPSTREAM_SITE_URL=
```

#### 3. 使用 PM2 启动全栈服务
> **注意**：为了兼容所有 Node 20/22 小版本，推荐生产环境直接用安装好的 `tsx` 启动 `server.ts`：
```bash
NODE_ENV=production pm2 start ./node_modules/.bin/tsx --name "pharma-wiki" -- server.ts
pm2 save
pm2 startup
```
此时后端与前端已在服务器 `3000` 端口运行，可先用 `curl http://127.0.0.1:3000/api/health` 测试是否返回 `{"status":"ok"}`。

#### 4. 配置 Nginx 反向代理与免费 HTTPS 证书
安装 Nginx：
```bash
sudo apt-get install -y nginx
```
创建站点配置 `/etc/nginx/sites-available/pharma-wiki`：
```nginx
server {
    listen 80;
    server_name 你的域名.com;

    # 可选：开启 Gzip 压缩大幅加速资源库与 JS 传输
    gzip on;
    gzip_types text/plain application/json application/javascript text/css;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```
启用站点并申请 Let's Encrypt HTTPS 证书：
```bash
sudo ln -s /etc/nginx/sites-available/pharma-wiki /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# 一键开启 HTTPS（Certbot）
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d 你的域名.com
```
> 别忘了在云厂商安全组控制台放行 **80** 和 **443** 端口！

---

### 8.6 传统虚拟主机部署（宝塔面板 / cPanel / FTP）

传统的 PHP/HTML 虚拟主机通常不支持长驻 Node.js 进程，此时可使用本项目的**纯静态相对路径打包模式**上传运行：

1. 在本地电脑运行打包命令：
   ```bash
   npm install
   npm run build
   ```
   *(若需预设虚拟主机站点后台密码，打包前先按第 5 节在本地 `.env` 配好 `ADMIN_USERNAME` 和 `ADMIN_PASSCODE` 再执行 `npm run build`)*
2. 打开生成的 **`dist/`** 文件夹，里面包含 `index.html`、`assets/`、`data/pharma-resources.json`、`src/assets/images/`、`.nojekyll`。
3. 通过 FTP（如 FileZilla）或虚拟主机文件管理器，把 **`dist/` 文件夹里面的全部内容** 上传到网站根目录（例如 `public_html/`、`htdocs/` 或 `/www/wwwroot/你的域名/`）。
   > ⚠️ **注意**：上传的是 `dist/` **里面的内容**（保证 `index.html` 直接位于网站根目录或指定子目录下），不要把源码 `src/` 或 `node_modules/` 传上去！
4. **宝塔面板 / Nginx 伪静态配置**（确保刷新不报错）：
   ```nginx
   location / {
     try_files $uri $uri/ /index.html;
   }
   ```
5. **Apache 虚拟主机（cPanel）`.htaccess` 配置**：在上传目录新建 `.htaccess` 文件写入：
   ```apache
   <IfModule mod_rewrite.c>
     RewriteEngine On
     RewriteBase /
     RewriteRule ^index\.html$ - [L]
     RewriteCond %{REQUEST_FILENAME} !-f
     RewriteCond %{REQUEST_FILENAME} !-d
     RewriteRule . /index.html [L]
   </IfModule>
   ```

---

### 8.7 Windows(64/32位) · macOS · Linux 桌面端与 Android `.apk` 全平台打包教程

本项目已为客户端离线运行做好完全隔离的子工程设计（`desktop/` 与 `mobile/` 独立管理依赖，不会影响网页端部署速度），支持 **Windows 64位 & 32位、苹果 macOS、Linux 与 Android** 全平台打包，并提供 **云端零环境一键构建（最推荐小白）** 与 **本地命令行手动编译** 两种方式。

#### 方式 A：GitHub Actions 零环境云端一键编译下载（最简单，本地不用装任何编译环境！）
项目内置 **`.github/workflows/build-apps.yml`**，每次构建会自动按「基础版本 + 构建序号」或你的 `v*` 标签生成**全新递增版本号**（例如第 3 次构建自动生成 `1.0.3` / `v1.0.3`），同时为你生成全平台离线客户端安装包：
- **Windows 64位 & 32位（共 4 个 `.exe`）**：
  - `YaoYanZhiKu-Portable-<版本号>-win-x64.exe` / `YaoYanZhiKu-Portable-<版本号>-win-ia32.exe`（**便携版**：单文件绿色免安装，U 盘直插即用，32位兼容老旧仪器电脑）
  - `YaoYanZhiKu-Setup-<版本号>-win-x64.exe` / `YaoYanZhiKu-Setup-<版本号>-win-ia32.exe`（**安装版**：中文安装向导，可自选安装目录、建桌面快捷方式与卸载）
- **苹果 macOS（`.dmg` / `.zip`）**：
  - `YaoYanZhiKu-<版本号>-mac-arm64.dmg` & `.zip`（Apple Silicon **M1/M2/M3/M4** 芯片 Mac）
  - `YaoYanZhiKu-<版本号>-mac-x64.dmg` & `.zip`（Intel 老款 Mac）
- **Linux 系统（`.AppImage` / `.deb` / `.rpm`）**：
  - `YaoYanZhiKu-<版本号>-linux-x64.AppImage`（Linux 全发行版通用便携单文件，赋权即跑）
  - `YaoYanZhiKu-<版本号>-linux-x64.deb`（Debian / Ubuntu / Deepin / 统信 UOS / Mint）
  - `YaoYanZhiKu-<版本号>-linux-x64.rpm`（Fedora / CentOS / RHEL / openSUSE）
- **Android 手机端（`.apk`）**：
  - `YaoYanZhiKu-Android-v<版本号>.apk`（同步更新原生 `versionName` 与递增 `versionCode`，手机直接覆盖升级不会提示版本冲突）

**操作步骤**：
1. 打开你的 GitHub 仓库 → 顶部点击 **Actions** → 左侧选择 **「构建全平台客户端 (...)」**。
2. 点击右侧 **`Run workflow`** 按钮：
   - **`build_target`**：选 `all`（全平台编译，含 Mac 打包通常需排队等待约 3–8 分钟），若暂时不需要苹果端可选 **`fast-win-linux-apk`**（仅 2–3 分钟极速产出 Windows + Linux + Android），也可按需单选 `desktop-all`、`windows-only`、`macos-only`、`linux-only` 或 `android-only`；
   - **`publish_release`**（默认已勾选）：编译完成后会自动在仓库右侧 **Releases** 页面生成公开下载页；
   - **`release_tag`**：默认 **`auto`**（每次构建自动递增为 `v1.0.1`、`v1.0.2`、`v1.0.3`...）；若需指定版本（如 `v1.2.0`），直接改写输入框即可；
   - **`publish_package`**（默认已勾选）：同时自动基于根目录 `Dockerfile` 构建携带同版本号的全栈 Web 容器包并推送至仓库右侧 **Packages (`ghcr.io`)**。
3. 等待约 3–6 分钟编译变成绿色勾勾 ✅ 后：
   - **各系统客户端安装包**：直接点击仓库右侧 **Releases**（位于 Packages 上方）即可全部下载，也可点进本次任务 **Summary → Artifacts** 分类下载（`windows-pc-executables`、`macos-apple-apps`、`linux-packages`、`android-apk`）；
   - **打开应用核对版本号**：网页与手机 App 可在底部栏或 **「免责声明与反馈 → 关于药研智库平台」** 右上角查看实时 `版本 v1.0.x` 与构建时间；桌面端窗口标题栏与「帮助」菜单也会直接显示 `v1.0.x`；
   - **全栈 Web 服务端容器包**：会自动出现在仓库右侧 **Packages** 中（`ghcr.io/你的用户名/仓库名:latest` 与对应 `v1.0.x` 标签），任何带 Docker 的云服务器 / NAS 一行命令即可拉起：
     ```bash
     docker run -d --name pharma-wiki -p 3000:3000 -e ADMIN_USERNAME=admin -e ADMIN_PASSCODE=你的密码 -v $(pwd)/data:/app/data ghcr.io/你的用户名/仓库名:latest
     ```
> **macOS 首次打开未签名安装包提示“已损坏或无法验证开发者”怎么放行？**
> 开源未购买苹果 $99/年开发者签名证书的应用均会遇到系统拦截，将“药研智库”拖入「应用程序」文件夹后，在终端执行一次：
> ```bash
> sudo xattr -cr /Applications/药研智库.app
> ```
> 即可永久放行打开（或右键点击图标 → 选择「打开」）。
> **Linux 使用小贴士**：`.AppImage` 只需执行 `chmod +x YaoYanZhiKu-*.AppImage && ./YaoYanZhiKu-*.AppImage`；`.deb` 可用 `sudo dpkg -i YaoYanZhiKu-*.deb` 安装；`.rpm` 可用 `sudo rpm -ivh YaoYanZhiKu-*.rpm` 安装。

#### 方式 B：在自己电脑上本地打包桌面端（Windows / macOS / Linux）
**前提条件**：已安装 Node.js 20/22+（建议各自系统在本机编译对应安装包）。
```bash
# 1. 首次使用前安装根目录依赖并生成图标（若尚未执行过）
npm install
npm run build:icons

# 2. 按当前电脑操作系统选择对应命令（均会自动递增版本号）：
npm run build:win            # 在 Windows 电脑同时打 64位 + 32位便携版与安装版 (共 4 个 .exe)
npm run build:win:x64        # 仅打 Windows 64位便携版 + 安装版
npm run build:win:ia32       # 仅打 Windows 32位便携版 + 安装版
npm run build:mac            # 在 Mac 电脑打 macOS arm64 + x64 (.dmg & .zip)
npm run build:linux          # 在 Linux 电脑打 .AppImage / .deb / .rpm（需系统装有 rpm）
```
> 打包完成后，成品位于 **`desktop/release/`** 目录（文件名自动带最新版本号）。若国内下载 Electron 内核缓慢，可先在终端设置镜像再跑命令：
> - PowerShell：`$env:ELECTRON_MIRROR="https://npmmirror.com/mirrors/electron/"`
> - Mac / Linux 终端：`export ELECTRON_MIRROR="https://npmmirror.com/mirrors/electron/"`

#### 方式 C：在自己电脑上本地编译 Android `.apk`
**前提条件**：电脑需安装 **Java JDK 21** 与 **Android SDK（API 35+，可通过 Android Studio 一键装好）**，并设置环境变量 `ANDROID_HOME`（或 `ANDROID_SDK_ROOT`）。
```bash
# 1. 首次使用前生成图标
npm run build:icons

# 2. 一键自动递增版本号、打包前端、同步原生 Android 工程并生成可安装 APK
npm run build:apk
```
> 打包完成后，成品位于 **`mobile/release/YaoYanZhiKu-Android-v<版本号>.apk`**，通过微信/数据线传到手机即可直接安装/覆盖升级（手机首次安装需允许“安装未知来源应用”）。

#### 三端（Web / Windows .exe / Android .apk）管理后台环境变量配置指南
管理后台现已全面启用 **「账号 + 密码」** 双重鉴权，且三端均直接支持通过环境变量配置：
| 运行平台 | 环境变量配置位置 | 未配置环境变量时的行为 |
| :--- | :--- | :--- |
| **Web 全栈版 (`server.ts`)** | 项目根目录 `.env` 或服务器进程环境变量中设置 `ADMIN_USERNAME` + `ADMIN_PASSCODE` | 首次打开后台进入“首次初始化”，提交后经 `scrypt` 加密保存在 `data/pharma-db.json` |
| **Web 纯静态版**（GitHub Pages / Cloudflare / Vercel / Netlify） | 在对应平台控制台（或 GitHub Variables/Secrets）配置 `ADMIN_USERNAME` + `ADMIN_PASSCODE`，构建期自动生成加盐 SHA-256 校验器（源码**零明文泄露**） | 首次打开后台进入“首次初始化”，本地加密保存在当前浏览器存储中 |
| **Windows PC 桌面端（便携版 / 安装版 `.exe`）** | 方式 1：**推荐**把 `.env` 文件放在 `.exe` 同级目录（便携版尤为方便）或 `%APPDATA%\药研智库\.env`，随时修改无需重打包；<br>方式 2：系统环境变量设置 `ADMIN_USERNAME` + `ADMIN_PASSCODE`；<br>方式 3：打包前通过 GitHub Secrets 预置 | 首次打开桌面端后台设置账号密码，经 Node `scrypt` 加密保存于本机应用数据目录 `desktop-admin-auth.json` |
| **Android 手机端（`.apk`）** | 在 GitHub 仓库 **Variables** 设置 `ADMIN_USERNAME`、**Secrets** 设置 `ADMIN_PASSCODE`（或本地构建前导出环境变量） | 首次在手机点开“管理后台”时自由设置手机端独立账号与密码 |

#### 进阶：配置正式发布签名（用于上架应用商店或长期覆盖升级）
默认情况下，未检测到签名证书时脚本会自动执行 `assembleDebug` 生成已带调试签名的可安装 APK（防止手机提示“未签名无法解析安装包”）。如果你要发布正式签名版：
1. 生成一次专属签名密钥库（记住密码并妥善备份，切勿上传到 Git）：
   ```bash
   keytool -genkey -v -keystore yaoyanzhiku-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias yaoyanzhiku
   ```
2. 编译前设置以下环境变量（或在 GitHub Secrets / 本地终端导出），`mobile/scripts/build-apk.mjs` 会自动切换到 `assembleRelease` 并使用 `apksigner` / `jarsigner` 完成签名：
   - `ANDROID_KEYSTORE_PATH`（`.jks` 文件路径）
   - `ANDROID_KEYSTORE_PASSWORD`（密钥库密码）
   - `ANDROID_KEY_ALIAS`（别名，如 `yaoyanzhiku`）
   - `ANDROID_KEY_PASSWORD`（别名密码，默认同密钥库密码）

---

## 9. 移动端（APK）与多设备桌面端适配特性

本项目已针对**超小屏/折叠屏外屏（`320px`–`360px`）**、**主流全面屏手机/APK（`375px`–`430px`）**、**平板与横屏（`768px`–`1024px`）**及 **Windows/macOS/Linux 桌面宽屏（`1280px`–`1440px+`）** 进行全链路视觉与交互适配：
- **移动端底部导航防遮挡全设备方案**：
  - `src/App.tsx` 使用动态视口 `min-h-dvh` 搭配 `src/index.css` 的 **`.pb-mobile-dock`**（`calc(5.5rem + env(safe-area-inset-bottom, 0px))`），在页面最底部自动预留高于底部固定栏（`57px + safe-area`）的安全呼吸间距，保证任何屏幕比例下滚到底部时 `<Footer />`、版权信息、免责入口与日/夜间切换按钮都**完全可见、不被 `MobileTabBar` 遮挡**；
  - 全局添加 `scroll-padding-top` 与移动端 `scroll-padding-bottom`，点击锚点跳转或弹出软键盘聚焦底部输入框时页面会自动避开上下固定栏；
  - `mobile/scripts/prepare-android.mjs` 针对 **Android 15（API 35+）强制 Edge-to-Edge** 自动生成 `res/values-v35/styles.xml`（`windowOptOutEdgeToEdgeEnforcement=true`），彻底避免安卓系统手势条/三大金刚键盖住应用底部导航栏；
  - 顶部移动端汉堡抽屉增加动态 `max-h` 与纵向滚动，横屏手机打开菜单也不会被底部栏截断；`MobileTabBar` 标签在 `320px`–`360px` 窄屏自动微调为 `10px` 防止文字换行折断。
- **移动端页脚重构美化与顶部导航抽屉**：`Footer.tsx` 在手机端由杂乱换行文字改为「品牌徽标 + 版本号 + 右侧日夜间快捷按钮 → 2×3 对称圆角触控导航网格（含 42px 点击热区）→ 细线合规版权栏与一键返回顶部」的三段式精致排版；顶部抽屉内置日/夜间主题切换按钮与 2 列大触控网格卡片，电脑端保持简洁三区单行与「管理后台 / 后台已登录」清晰边界态。
- **首页移动端卡片降噪与双列矩阵**：在手机/APK 上将首页「全球八大药典收载」优化为紧凑双列方块网格（`grid-cols-2`），核心数据栏与三大平台入口卡片采用圆角卡片与 `aspect-[16/10]` 自适应比例，信息主次清晰不拥挤。
- **跨平台桌面端窗口优化**：`desktop/main.cjs` 默认开启 `1400×900` 黄金办公比例（最小尺寸 `1024×680`），配合简洁中文化菜单栏与清晰亮白初始背景，启动无黑屏闪烁。
- **全库 2.6 万文献与弹窗移动适配**：超长化学名称采用 `overflow-wrap: anywhere` 自动换行，主容器使用 `min-w-0` 与 `overflow-x: clip` 消除横向滚动条；PDF 预览弹窗采用 `88dvh` + 上下 `env(safe-area-inset-*)` 安全边距，兼容不同手机刘海与浏览器地址栏。
- **3D 仿真视口零遮挡多端布局**：彻底取消盖在 WebGL `<canvas>` 上方的悬浮卡片与底部浮层，重构为「顶部设备信息栏 → 100% 纯净无遮挡 `<canvas>` 画布 → 部件聚焦提示条 → 底部控制栏」的正常文档流纵向结构；同时调用 `renderer.setSize(w, h, false)` 与 `min-w-0` 防止在电脑宽屏、Web 缩放或手机小屏下溢出相互遮挡，并显式开启 `touch-action: none` 单指拖拽 / 双指缩放。
- **iOS / Android WebView 防误放大**：`src/index.css` 对 `< 640px` 输入框统一设置 `16px` 下限与去除点击高亮阴影，输入更顺滑。

---

## 10. 编程与部署常见踩坑与排错指南

1. **坑 1：部署到 GitHub Pages（如 `xxx.github.io/my-repo/`）后打开白屏，控制台报 JS/CSS/图片/JSON 404**
   - **原因**：打包配置未启用相对路径，资源请求去了域名根目录 `/` 而非 `/my-repo/`。
   - **解决**：确保 `vite.config.ts` 中有 `base: './'`，且图片和静态数据路径用 `./src/...`、`./data/...` 而不是绝对斜杠 `/`。本项目已全部修好。

2. **坑 2：GitHub Actions 工作流运行到“推送 `gh-pages` 分支”这一步报 `Permission denied / 403`**
   - **原因**：GitHub 新建仓库默认只给了 Actions 只读权限。
   - **解决**：进入仓库 **Settings → Actions → General → Workflow permissions**，选中 **`Read and write permissions`** 并保存后重新运行工作流。

3. **坑 3：仓库里有 `bun.lock` 但 GitHub Actions 报错找不到 `package-lock.json` 导致 `npm ci` 失败**
   - **原因**：如果本地用 Bun 安装依赖没有提交 `package-lock.json`，CI 直接跑 `npm ci` 会报错退出。
   - **解决**：项目内置的 `.github/workflows/deploy.yml` 已做了自动判断：`if [ -f package-lock.json ]; then npm ci; else npm install; fi`，兼容无锁文件直接运行。

4. **坑 4：标准 Cron 不支持写 `L` 表示“每月最后一天”，直接写 `28-31` 会导致月末连续跑 4 天**
   - **原因**：GitHub Actions 仅支持标准 5 段式 UTC Cron，若只配 `0 0 28-31 * *` 而不做日期判定，每月 28、29、30、31 日都会各执行一次。
   - **解决**：`.github/workflows/deploy.yml` 先在 `28-31` 日每天 `00:00:00` 唤醒，再通过 `date -u -d '+1 day' '+%d'` 判断明天是不是 `01` 号，确保每月真正只有最后一天执行一次增量更新，同时搭配 `--skip-if-unchanged` 避免无新数据时重复提交 9MB 副本。

5. **坑 5：Vite 8 在 `middlewareMode` + `DISABLE_HMR=true` 环境下控制台报 `@vite/client` WebSocket 未捕获异常**
   - **原因**：Vite 8.3 在服务端 `middlewareMode` 模式下生成 `/@vite/client` 时即使配置了 `hmr: false` 仍可能默认拼接 `24678` 端口并尝试建连 `WebSocket`，导致预览环境报错 `createWebSocketModuleRunnerTransport/connect`。
   - **解决**：已在 `vite.config.ts` 增加 `disable-hmr-client-ws` 开发态插件与 `ws: false`，同时在 `server.ts` 显式绑定 `http.createServer(app)` 并在关闭 HMR 时传入 `ws: false`，从源码层彻底根治。

6. **坑 6：如果把 25,998 条资源全部塞进浏览器 `localStorage` 会直接超出 5 MB 配额崩溃**
   - **原因**：`pharma-resources.json` 文件体积约 9.1 MB，而绝大多数浏览器对单个域名的 `localStorage` 硬限制仅为 5 MB。
   - **解决**：在纯静态模式下，`src/services/api.ts` 不缓存全量库到 `localStorage`，而是直接按需读取静态包 `./data/pharma-resources.json` 到**内存变量**中；只将你在静态后台预览时**新增/修改/删除的那几条轻量差异补丁（delta patch）**存入 `localStorage`（仅几 KB），既快又永不爆仓。

7. **坑 7：为什么纯静态站点或 Android APK 里配置了 `ADMIN_USERNAME` / `ADMIN_PASSCODE`，在打包后的 JS 文件里却搜不到明文密码？**
   - **原因与安全设计**：如果把明文账号密码直接写进前端 JS 或手机 `.apk` 资源包里，任何人解压一下安装包就能看到密码。因此本项目在 `vite.config.ts` 中只把环境变量编译成**加随机盐的 SHA-256 校验器 (`__STATIC_ADMIN_VERIFIER__`)** 注入前端，浏览器或手机登录时对用户输入做同盐哈希比对，**绝不泄露明文凭据**。
   - **提示**：若要在静态托管（GitHub Pages/Cloudflare/Vercel/Netlify）或手机 APK 里更换已固化的环境变量密码，修改对应环境变量/Secrets 后重新触发一次构建即可；如果使用的是 **Windows PC 便携版 `.exe`**，直接修改 `.exe` 旁边的 `.env` 文件重启软件就能立刻生效，无需重新打包！

8. **坑 8：增量更新或重新部署时怕误覆盖 `data/` 里的原始数据？**
   - **原因**：直接覆盖写入或直接删除整个目录重建会导致历史版本或人工在后台录入的数据丢失。
   - **解决**：
     - 全站文献库增量同步请始终使用 **`npm run sync:data`**（`scripts/incremental-update.mjs`），它会先复制为带日期新文件 `data/pharma-resources_YYYY-MM-DD.json`，绝不改动原文件；
     - 在服务器升级覆盖代码前，请先在后台 **「数据总览与备份」** 点击 **「导出全库 JSON 备份」**，并保留服务器上原有的 `data/` 目录不要覆盖。

9. **坑 9：在服务器直接执行 `node server.ts` 报语法错误 `SyntaxError: Unexpected token` 或无法识别 `.ts`**
   - **原因**：只有 Node.js v22.18+ / v23.6+ 默认支持直接运行 TypeScript 文件，旧版 Node 18/20 不认识 `.ts` 后缀。
   - **解决**：推荐升级至 Node.js 22 最新版，或者使用项目已安装的 `tsx` 启动：`./node_modules/.bin/tsx server.ts`（或 `npm run dev`）。

10. **坑 10：本地启动 `npm run dev` 报错 `EADDRINUSE: address already in use :::3000` 或手机端更新后还是旧页面**
    - **端口占用解决**：Mac/Linux 可运行 `lsof -i :3000` 查出 PID 后 `kill -9 <PID>`；Windows 可运行 `netstat -ano | findstr :3000` 后在任务管理器结束对应进程。
    - **缓存旧页面解决**：Vite 打包的 JS/CSS 文件名自带内容哈希，只要在 Cloudflare / Nginx 配置中对 `index.html` 与 `data/pharma-resources.json` 设置 `Cache-Control: no-cache`（每次部署先校验），或手机端强制刷新即可立即加载最新版。

11. **坑 11：React 19 集成三维场景时遇到包冲突、外部 `.glb` 404 或无独显环境下页面卡死**
    - **React 19 依赖冲突**：部分旧版 `@react-three/fiber` 声明仅兼容 React 18，在 React 19 下会报错；本项目直接使用原生 **`three`** + `OrbitControls` 挂载在独立 `ref` 容器中，完全兼容 React 19。
    - **外部模型与 HDRI 404 坑**：若三维组件依赖外部 `.glb`/`.hdr` 文件，部署到 GitHub Pages 子目录极其容易路径丢失且加载缓慢；本项目在 `src/simulations/` 中采用 `RoomEnvironment` 程序化光照与纯代码 PBR 几何建造全部 7 台仪器，**零外部网络文件请求**。
    - **软件渲染卡死浏览器**：在云服务器 headless 或老旧核显设备（如 `SwiftShader` / `llvmpipe`）下满帧跑 `requestAnimationFrame` 会占满主线程；`src/simulations/threeHelpers.ts` 自动探测渲染器并在软件渲染模式下切换为 `afterDraw` 同步栅栏节流，确保操作丝滑不卡顿。

12. **坑 12：GitHub Actions 在 `build-and-push-gh-pages` 阶段报错 `Process completed with exit code 1` 或出现 `Node.js 20 is deprecated` 警告**
    - **依赖冲突原因 (`exit code 1`)**：若 `package.json` 中的 `esbuild`（如旧版 `^0.25.0`）低于最新版 Vite 8（需 `^0.27.0 || ^0.28.0`）的可选同级依赖声明，云端 `npm install` 会报 `ERESOLVE` 退出码 `1`。现已将 `esbuild` 升级至 `^0.27.0`，并添加 `.npmrc`（`legacy-peer-deps=true`）与 `--legacy-peer-deps` 保底。
    - **Node.js 20 弃用警告**：GitHub Actions 已强制将默认运行环境切换为 Node 24，旧版 `actions/checkout@v4`、`actions/setup-node@v4`、`peaceiris/actions-gh-pages@v4` 会触发弃用警告甚至失败。`.github/workflows/deploy.yml` 与 `build-apps.yml` 已全部升级至原生支持 Node 24 的 **`actions/checkout@v7`、`actions/setup-node@v7`、`actions/configure-pages@v6`、`actions/upload-pages-artifact@v5`、`actions/deploy-pages@v5`、`actions/setup-java@v6`、`actions/upload-artifact@v7`、`actions/download-artifact@v8`**，并用原生 `git push` 推送 `gh-pages` 分支彻底移除第三方 Node 20 动作依赖。

13. **坑 13：Electron 打包 Windows `.exe` 如果直接用 `win.loadFile('dist/index.html')`，打开后 25,998 条资源文库为空且控制台报 `file://` CORS 错误**
    - **原因**：Chromium 出于安全限制，不允许 `file://` 协议下的网页调用 `fetch('./data/pharma-resources.json')` 或挂载复杂本地模块。
    - **解决**：`desktop/main.cjs` 在应用启动时自动在本地 `127.0.0.1` 随机空闲端口启动一个极轻量的嵌入式只读 HTTP 静态服务来托管 `app-dist/`，使前端通过标准 `http://127.0.0.1:<port>/` 加载页面、`./data/pharma-resources.json` 与 Three.js 3D 场景，完全零跨域且 100% 离线可用；且对 `/api/*` 请求明确返回 404，让前端无缝走纯静态增量模式。

14. **坑 14：Android 打包如果直接跑 `gradlew assembleRelease` 却不配签名证书，生成的 APK 在手机上会提示“安装包已损坏 / 无法解析”；另外把 Electron 放进根目录会导致网页端部署超时**
    - **Android 未签名包陷阱**：Android 系统严禁安装未签名的 `*-release-unsigned.apk`。因此 `mobile/scripts/build-apk.mjs` 做了智能切换：检测到签名密钥环境变量时才跑正式签名发布包；否则自动走 `assembleDebug`（自带 Android 标准调试签名），确保无论是 GitHub Actions 还是新手本地编出来的 APK 传到手机就能直接安装；同时 `mobile/scripts/prepare-android.mjs` 会自动给 `AndroidManifest.xml` 注入 `android:hardwareAccelerated="true"`，保证手机 GPU 流畅渲染 7 套 WebGL 三维仿真设备。
    - **依赖隔离原因**：Electron 会额外下载约 150MB 二进制内核，如果写进根目录 `package.json`，会导致 Vercel / Cloudflare Pages / GitHub Pages 网页构建慢且易超限。把桌面端放在 `desktop/`、安卓端放在 `mobile/` 后，Web 端与客户端完全互不干扰。

15. **坑 15：浏览器或 Android WebView 在非 HTTPS 的局域网 `http://127.0.0.1` 下无法使用 `window.crypto.subtle` 导致登录校验报错**
    - **原因**：Web Crypto API (`crypto.subtle`) 在许多手机 WebView 或局域网非 `https://` 地址中会被系统禁用，从而导致前端密码哈希失败。
    - **解决**：本项目未依赖受限的 `crypto.subtle`，而是通过 `src/utils/cryptoHash.ts` 实现零依赖纯 TypeScript **SHA-256 + 恒定时间比对 (`timingSafeHexMatch`)**，同时配合 `server.ts` 与 `desktop/main.cjs` 的 Node 原生 **`scrypt`** 加盐哈希，保证无论在 `http://` 局域网、Electron 桌面端、还是 Android `.apk` 中都能 100% 稳定完成账号密码登录鉴权。

16. **坑 16：Android APK 桌面图标依然显示 Capacitor 默认机器人图标，或在 APK 端输入管理员账号密码登录不上**
    - **图标不一致原因（Android 8+ 自适应图标 XML 优先级更高）**：`npx cap add android` 会在原生工程 `res/mipmap-anydpi-v26/` 中生成 `ic_launcher.xml` 与 `ic_launcher_round.xml`，Android 8–15 系统会优先渲染这组矢量前景图而直接忽略传统 `mipmap-*/ic_launcher.png`！
    - **图标统一解决**：`scripts/generate-app-icons.mjs` 现已同源绘制并输出 **Windows `.exe`（`.ico`/`.png`）、Android（全套 `mipmap-*`）、Web 网页顶部 Logo 与浏览器 `favicon.ico`** 完全一模一样的品牌图标；同时 `mobile/scripts/prepare-android.mjs` 会自动删除原生工程中的 `mipmap-anydpi-v26` 与默认前景/背景 XML，强制手机桌面渲染统一品牌图标。
    - **APK 管理后台登录不上常见原因与解决**：
      1. **手机 WebView 离线识别与表单闪现**：Capacitor Android 容器运行在 `https://localhost`，旧版探测 `/api/admin/auth/status` 时若状态尚未返回会先闪现“登录框”，且登录成功后旧闭包状态竞争导致又跳回登录页。现已在 `src/services/api.ts` 对 Capacitor 原生环境直接走离线加盐校验器 / 本机存储、`AdminConsole.tsx` 增加状态加载等待并修复闭包状态同步；
      2. **手机输入法首字母自动大写**：手机键盘默认会把账号 `admin` 自动首字母大写成 `Admin` 导致不匹配。现已为输入框禁用 `autoCapitalize` 并在服务端/桌面端/静态校验器三端统一对**账号名忽略大小写与首尾空格**（密码仍严格区分大小写）；
      3. **GitHub 环境变量填写习惯差异**：`.github/workflows/build-apps.yml` 与 `deploy.yml` 现同时兼容读取 GitHub `Secrets` 与 `Variables`，以及 `ADMIN_*` 或 `VITE_ADMIN_*` 命名；
      4. **手误设错手机本机初始化密码**：若打包时未注入环境变量而在手机首次初始化时不慎输错密码，在手机端“管理后台”登录卡片底部新增了 **「重置本机初始化凭据」** 入口，二次确认即可立即重设。

17. **坑 17：重新打包后版本号一直是 `1.0.0`，导致分不清哪个是新包或手机覆盖安装失败**
    - **原因**：如果客户端 `desktop/package.json`、`mobile/package.json` 与 Android `app/build.gradle` 的 `versionCode 1` / `versionName "1.0"` 写死不动，不仅文件名永远覆盖旧包，Android 手机在检测相同 `versionCode` 时还可能拒绝覆盖升级；同时 Windows `.exe` 文件属性的 `FileVersion` 必须为纯数字三段式（如 `1.0.3`），不能带中文或 `-alpha`。
    - **解决**：本项目已内置 **`scripts/sync-version.mjs`** 与三端联动机制：
      - 本地每次执行 `npm run build:win` / `npm run build:mac` / `npm run build:linux` / `npm run build:apk` 会自动将末位修订号 `+1`（`1.0.0 -> 1.0.1`），并同步写入 `package.json`、`desktop/package.json`、`mobile/package.json` 与 Android `build.gradle`（自动换算严格递增的整数 `versionCode = 主*1000000 + 次*10000 + 修订`）；
      - GitHub Actions 工作流每次运行会自动以 `baseVersion + run_number`（或你的 `v*` 标签 / 手动指定版本号）同步输出新版网页、Windows 64/32位 `.exe`、macOS `.dmg/.zip`、Linux `.AppImage/.deb/.rpm`、Android `.apk`、GitHub Release 标签与 `ghcr.io` Docker 镜像标签，并在网页页脚、关于页面与桌面端窗口标题栏实时展示当前版本号。

18. **坑 18：Three.js 3D `<canvas>` 画面在手机端或桌面缩放窗口被悬浮按钮/标题遮挡，或 macOS / Linux / Windows 32 位打包报错**
    - **3D 画布遮挡原因**：旧版在 `<canvas>` 上方叠了 `position: absolute` 的标题浮层与底部拆解浮层，加上 `renderer.setSize(Math.max(w, 300), Math.max(h, 360))` 会强行把内联像素宽高设超小屏盒子，导致画面既被按钮挡住又会顶出栅格遮挡旁边参数栏。
    - **画布解决**：`src/components/SimulationsView.tsx` 现已改为纯文档流分层（`<header>` 标题栏 + 无任何浮层的 `<div ref={canvasMountRef}><canvas /></div>` + 底部 `<footer>` 控制栏），并使用 `renderer.setSize(w, h, false)` 由 CSS `w-full h-full` 严格贴合边界、父级网格加 `min-w-0`，在电脑端、Web 端与手机端均做到零遮挡不溢出。
    - **跨平台桌面打包坑**：
      1. **macOS 未签名卡死**：若未传入 Apple Developer ID 证书且不设置 `CSC_IDENTITY_AUTO_DISCOVERY=false` 与 `mac.identity: null`，云端编译可能失败；且首次在 Mac 本地运行需执行一次 `sudo xattr -cr /Applications/药研智库.app` 放行；
      2. **Linux 编译 `.deb`/`.rpm` 报错 `Please specify project homepage` 或找不到 `rpmbuild`**：`electron-builder` 打包 Linux `.deb`/`.rpm` 时（`FpmTarget`）强制要求 `desktop/package.json` 必须包含有效的 `homepage` 与 `author` 字段，且 Ubuntu Runner 默认没装 `rpm` 工具，需配置好 `homepage`/`author` 并在 CI 前置步骤安装 `sudo apt-get install -y rpm` 才能一次产齐 `.AppImage`、`.deb` 与 `.rpm`；
      3. **Windows 32位老旧实验室电脑兼容**：在 `desktop/package.json` 的 `win.target` 中同时声明 `"arch": ["x64", "ia32"]` 即可在 64 位 Windows 上顺便编译出 32 位便携版与安装版 `.exe`。

19. **坑 19：手机端（iPhone / Android 浏览器 / Capacitor APK）滑动到底部时，页脚按钮或最下端内容被底部菜单栏或手机手势条遮挡**
    - **原因**：
      1. 传统的 `pb-16`（`64px`）没有累加移动端的 **`env(safe-area-inset-bottom)`**，在带全面屏底部黑条的 iPhone 或手势导航手机上，固定底部栏总高度可达 `80px–91px`，直接把最下方的页脚和切换按钮盖住；
      2. 使用 `min-h-screen`（`100vh`）在手机浏览器地址栏展开时高度会超出实际可视区域；
      3. Capacitor 7 默认针对 **Android 15（API 35）** 构建，Android 15 系统会强制开启 Edge-to-Edge 沉浸模式，导致系统底部的手势条/虚拟按键直接压在 WebView 底部导航栏上。
    - **解决**：
      - 在 `src/App.tsx` 与 `src/index.css` 中启用 **`min-h-dvh`** + **`.pb-mobile-dock`**（`calc(5.5rem + env(safe-area-inset-bottom, 0px))`）与移动端 **`scroll-padding-bottom`**，保证任何手机滚到底部都有约 `30px` 以上纯净安全留白；
      - 使用 `overflow-x: clip` 替代会破坏吸顶定位的 `overflow-x: hidden`；
      - 在 `mobile/scripts/prepare-android.mjs` 自动为 API 35+ 生成 `values-v35/styles.xml` 声明 `windowOptOutEdgeToEdgeEnforcement=true`，防止 Android 15 系统栏与 App 底部菜单重叠。

---

## 11. 许可协议（CC BY-NC-SA 4.0 · 禁止未经授权商用）

本项目根目录已配置 **`CC BY-NC-SA 4.0`（署名-非商业性使用-相同方式共享 4.0 国际许可协议）**（见 [`LICENSE`](./LICENSE) 文件），并与 `package.json`、`desktop/package.json`、`mobile/package.json` 及源码 `SPDX-License-Identifier: CC-BY-NC-SA-4.0` 保持一致。

> **说明**：此前讨论的 MIT / Apache-2.0 均属于**允许免费商用**的宽松开源协议；为了明确**禁止未经授权的商业使用**，仓库已改为 **CC BY-NC-SA 4.0** 非商业协议，并保留商业授权权利。

- **允许范围（仅限非商业用途）**：个人学习、科研教学、非营利机构及内部非商业场景下可自由复制、修改与分发。
- **必须遵守的条件**：
  1. **署名（BY）**：须保留原作者版权声明、协议链接，并注明对原代码所做的修改；
  2. **非商业性使用（NC）**：**严禁未经书面许可将本作品或其衍生版本用于商业目的**（如直接售卖、付费 SaaS/托管、打包收费课程、商业产品集成变现等）；
  3. **相同方式共享（SA）**：基于本项目的任何修改或衍生版本，必须继续采用 **CC BY-NC-SA 4.0** 协议发布。
- **商业授权与补充说明**：如需商业使用、企业级定制部署或单独闭源许可，请联系 `support@pharmaresearch.org` 获取书面商业授权。GitHub 页面右上角可能因非 OSI 传统开源模板将 `LICENSE` 识别为 `Other`，这属于正常现象，不影响法律效力；若未来希望彻底禁止任何复制/修改分发（连非商业也禁止），也可直接将 `LICENSE` 替换为“保留所有权利（All Rights Reserved）”。


