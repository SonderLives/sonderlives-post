---
name: Sonderlives Blog
version: alpha
description: Sonderlives 个人博客的设计系统——「数字终端 × 极客手稿」气质的极简风格，提取自 thefivekey.com 并适配为纯静态博客实现。

colors:
  background: "#fcfcfc"
  on-background: "#22272a"
  heading: "#000000"
  on-surface: "#333333"
  text-secondary: "#555555"
  meta: "#666666"
  border-strong: "#666666"
  border-soft: "#e8e8e8"
  accent: "#ff1919"
  primary: "#b60101"
  warm-1: "#efede5"
  warm-2: "#dddbd2"
  code-text: "#2d2d2d"
  code-lang: "#9c9081"
  inline-code-bg: "#f5f5f5"
  chip: "#f0f0f0"
  chip-text: "#333333"
  chip-hover: "#e4e4e4"
  callout-bg: "#fafaf9"
  callout-text: "#444444"
  callout-cta-bg: "#fdf8f3"
  callout-cta-text: "#7a0000"
  callout-info-bg: "#f5faff"
  callout-info-text: "#1e3a8a"
  callout-warn-bg: "#fffbeb"
  callout-warn-text: "#78350f"
  callout-note-bg: "#faf7ff"
  callout-note-text: "#4c1d95"

typography:
  display:
    fontFamily: "IBM Plex Mono, Consolas, Liberation Mono, Menlo, Monaco, Source Han Sans CN, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: 34px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0
  heading-1:
    fontFamily: "IBM Plex Mono, Consolas, Liberation Mono, Menlo, Monaco, Source Han Sans CN, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.65
    letterSpacing: 0.01em
  heading-2:
    fontFamily: "IBM Plex Mono, Consolas, Liberation Mono, Menlo, Monaco, Source Han Sans CN, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: 0
  heading-3:
    fontFamily: "IBM Plex Mono, Consolas, Liberation Mono, Menlo, Monaco, Source Han Sans CN, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: 19px
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: 0
  section-title:
    fontFamily: "IBM Plex Mono, Consolas, Liberation Mono, Menlo, Monaco, Source Han Sans CN, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: 17.5px
    fontWeight: 700
    lineHeight: 1.65
    letterSpacing: 0
  body-article:
    fontFamily: "IBM Plex Mono, Consolas, Liberation Mono, Menlo, Monaco, Source Han Sans CN, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.8
    letterSpacing: 0
  body-intro:
    fontFamily: "IBM Plex Mono, Consolas, Liberation Mono, Menlo, Monaco, Source Han Sans CN, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: 16.8px
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0
  body-lg:
    fontFamily: "IBM Plex Mono, Consolas, Liberation Mono, Menlo, Monaco, Source Han Sans CN, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: 16.8px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0
  body-shell:
    fontFamily: "IBM Plex Mono, Consolas, Liberation Mono, Menlo, Monaco, Source Han Sans CN, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0
  meta:
    fontFamily: "IBM Plex Mono, Consolas, Liberation Mono, Menlo, Monaco, Source Han Sans CN, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: 12.8px
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0
  toc:
    fontFamily: "IBM Plex Mono, Consolas, Liberation Mono, Menlo, Monaco, Source Han Sans CN, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.35
    letterSpacing: 0
  code:
    fontFamily: "IBM Plex Mono, Consolas, Liberation Mono, Menlo, Monaco, Source Han Sans CN, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.75
    letterSpacing: 0
  chip:
    fontFamily: "IBM Plex Mono, Consolas, Liberation Mono, Menlo, Monaco, Source Han Sans CN, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0
  footer:
    fontFamily: "IBM Plex Mono, Consolas, Liberation Mono, Menlo, Monaco, Source Han Sans CN, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0
  label-caps:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0.15em

rounded:
  none: 0px
  sm: 4px
  md: 6px
  pill: 9999px

spacing:
  unit: 8px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  section: 48px
  section-xl: 72px
  page-width: 720px

motion:
  state-change:
    duration: 200ms
    delay: 0ms
    timingFunction: ease
  chip-feedback:
    duration: 200ms
    delay: 0ms
    timingFunction: ease
  indicator-follow:
    duration: 150ms
    delay: 0ms
    timingFunction: ease

components:
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-background}"
    typography: "{typography.body-shell}"
  article-body:
    textColor: "{colors.on-surface}"
    typography: "{typography.body-article}"
  link-article:
    textColor: "{colors.primary}"
  link-article-hover:
    textColor: "{colors.heading}"
  link-shell:
    textColor: "{colors.on-background}"
  link-shell-hover:
    textColor: "{colors.heading}"
  link-heading-hover:
    textColor: "{colors.accent}"
  more-link:
    textColor: "{colors.meta}"
    typography: "{typography.body-shell}"
  more-link-hover:
    textColor: "{colors.accent}"
  back-home:
    textColor: "{colors.primary}"
    typography: "{typography.label-caps}"
  post-list-item:
    textColor: "{colors.on-background}"
    padding: 6.8px
  post-list-date:
    textColor: "{colors.meta}"
    typography: "{typography.meta}"
  post-list-title:
    textColor: "{colors.on-background}"
    typography: "{typography.body-lg}"
  tag-chip:
    backgroundColor: "{colors.chip}"
    textColor: "{colors.chip-text}"
    typography: "{typography.chip}"
    rounded: "{rounded.pill}"
    padding: 4.8px 13.6px
  tag-chip-hover:
    backgroundColor: "{colors.chip-hover}"
    textColor: "{colors.heading}"
  tag-link:
    textColor: "{colors.primary}"
    typography: "{typography.body-shell}"
  tag-link-hover:
    textColor: "{colors.heading}"
  article-header-meta:
    textColor: "{colors.meta}"
    typography: "{typography.meta}"
  blockquote:
    textColor: "{colors.text-secondary}"
    padding: 0 0 0 20.8px
  code-block:
    backgroundColor: "{colors.warm-1}"
    textColor: "{colors.code-text}"
    typography: "{typography.code}"
    padding: 9.6px 19.2px 19.2px
  code-lang-label:
    textColor: "{colors.code-lang}"
  code-inline:
    backgroundColor: "{colors.inline-code-bg}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.sm}"
    padding: 2px 6px
  callout:
    backgroundColor: "{colors.callout-bg}"
    textColor: "{colors.callout-text}"
    rounded: "{rounded.md}"
    padding: 16px 22px
  callout-cta:
    backgroundColor: "{colors.callout-cta-bg}"
    textColor: "{colors.callout-cta-text}"
  callout-info:
    backgroundColor: "{colors.callout-info-bg}"
    textColor: "{colors.callout-info-text}"
  callout-warn:
    backgroundColor: "{colors.callout-warn-bg}"
    textColor: "{colors.callout-warn-text}"
  callout-note:
    backgroundColor: "{colors.callout-note-bg}"
    textColor: "{colors.callout-note-text}"
  toc-item:
    textColor: "{colors.meta}"
    typography: "{typography.toc}"
  toc-item-active:
    textColor: "{colors.heading}"
  mobile-nav:
    backgroundColor: "{colors.warm-1}"
    textColor: "{colors.heading}"
    padding: 16px
  mobile-nav-links:
    backgroundColor: "{colors.warm-2}"
  site-footer:
    textColor: "{colors.meta}"
    typography: "{typography.footer}"
---

# DESIGN.md — Sonderlives 博客设计系统

> 本文件遵循 Google [DESIGN.md 开放规范](https://github.com/google-labs-code/design.md)（Stitch DESIGN.md 格式）：YAML 令牌层是唯一权威数值来源，正文十个章节解释「为什么」与「怎么用」。设计提取自 [thefivekey.com](https://www.thefivekey.com/)，适配为 Astro 纯静态博客。站点已按本规范实现于 `src/styles/global.css`。

## Overview

这是一套<strong>「数字终端 × 极客手稿」</strong>气质的极简博客风格。整个页面像一台安静的打字机：近白的冷灰纸面上，等宽字体一笔一画排出全部内容，唯一的装饰是一抹纯正的红色——它只在链接悬停、标题锚点和「查看更多」处点亮，像终端里的光标提示。没有卡片、没有阴影、没有大面积色块；层级完全靠字号、灰度和留白建立。

气质关键词：**克制、专注书写、工程师审美、内容即界面**。信息密度刻意压低——720px 的窄栏居中，章节间距 72px，日期与标题排成基线对齐的「索引表」。整站唯一的暖色是代码块的米纸色底，像一张便签纸贴在冷灰页面上，是「写给写作者」的身份签名。配图只用黑白线稿或单色图形。

一句话口诀：**近白纸面 + 纯黑标题 + 石墨正文 + 灰色元信息 + 一抹信号红点缀 + 一块暖米色代码底。**

## Colors

### 基础层

- **纸白 `#fcfcfc`（background）**——全站背景，近白但比纯白柔和，长时间阅读不刺眼。
- **墨色 `#22272a`（on-background）**——外壳正文（首页、列表、导航）。带一点冷调，比纯黑柔和。
- **纯黑 `#000000`（heading）**——所有标题。与墨色拉开一档层级。
- **石墨 `#333333`（on-surface）**——文章正文。阅读区比外壳亮一档，形成节奏差。

### 强调色：双层红（本系统的核心规则）

- **信号红 `#ff1919`（accent）**——唯一强调色：链接悬停、「查看更多」悬停、标题锚点 6px 粗下划线、文末标签下划线。**只做点缀，永不做大面积。** 它在纸白上的对比度仅约 3.7:1，因此只用于悬停态与非正文元素。
- **深红 `#b60101`（primary）**——文章正文链接与返回链接，对比度约 5.1:1（AA），是红色系的「可读形态」。站点实现中对应 CSS 变量 `--color-link`。

替换成其他色相（蓝/绿/橙）时必须保持这个双层结构：亮色只做悬停点缀，深色用于正文链接。

### 文字层级

- **次级文本 `#555555`（text-secondary）**——引用块正文。
- **元信息灰 `#666666`（meta）**——日期、作者、TOC、页脚、图注，对比度约 5.6:1。所有「索引信息」统一用它。
- **边框灰 `#666666`（border-strong）**——移动端导航顶边等强边框；**浅边框 `#e8e8e8`（border-soft）**——行内代码与表格行分隔线。

### 暖色签名

- **米纸 `#efede5`（warm-1）**——代码块与移动端导航底色，全站唯一的暖色。
- **暖沙 `#dddbd2`（warm-2）**——移动端导航展开层，比米纸深一档。
- 代码文字 `#2d2d2d`（code-text）、语言标签 `#9c9081`（code-lang）、行内代码底 `#f5f5f5`（inline-code-bg）。

## Typography

### 双字体体系

- **IBM Plex Mono（身份字体）**——承担 95% 的界面与正文。等宽拉丁字形 + 中文黑体回退（思源黑体 → 苹方 → 雅黑）形成「拉丁等宽、中文黑体」的混排，这是本风格的核心质感，**不要给中文强配等宽字体**。完整字体栈：`"IBM Plex Mono", Consolas, "Liberation Mono", Menlo, Monaco, "Source Han Sans CN", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`。
- **Inter（UI 铭牌字体）**——只用于小型大写标签（`label-caps`：12px / 500 / 0.15em / 全大写）：文章页「← BACK TO HOME」和目录标题「CONTENT」。像设备铭牌，与等宽正文形成材质对比。

字重只用三档：400（正文）/ 500（文章大标题）/ 700（标题与强调）。

### 双排印系统（最容易被做错的地方）

| 系统 | 字号/行高 | 用途 |
|---|---|---|
| 外壳 Shell（`body-shell`） | 14px / 1.65 | 首页、列表、导航、页脚——一切「索引性」内容 |
| 文章 Article（`body-article`） | 17px / 1.8 | 文章正文——阅读面放大放松，与外壳形成节奏差 |

### 层级速查

文章大标题 `display` 34px/500 → 首页问候与页面标题 `heading-1` 28px/700 → 文章 h2 `heading-2` 24px/700 → 文章 h3 `heading-3` 19px/700 → 栏目标题 `section-title` 17.5px/700 → 列表标题 `body-lg` 16.8px → 外壳正文 `body-shell` 14px → 元信息 `meta` 12.8px。

### 排印原则

标题不加粗到夸张（大标题只有 500），层级靠字号与「标题黑、正文灰」的色彩差完成；标题 `letter-spacing: 0.01em`，其余不加字距；标题永远左对齐，全站无居中标题。

## Layout

### 网格与栏宽

单栏 720px（`page-width`）居中，无多栏网格、无侧边栏。所有页面共享同一栏宽——首页、文章、归档、标签页完全同构，只换内容。页面上下留白 4rem（64px），左右页边距 16px。

### 留白节奏

节奏梯度表达层级，而不是分割线或卡片：正文段距 16px → 组件间 24–32px → 栏目间 48px（`section`）→ **文章 h2 分节 72px（`section-xl`）**。首页只有问候语 + 文章列表 + 页脚三段，少即是多。

### 断点与导航策略

| 断点 | 行为 |
|---|---|
| ≥1200px | 左侧悬浮 TOC 出现；移动端底部导航隐藏 |
| 500–1200px | 仅右上角文字导航 |
| <500px | 右上角导航隐藏；底部固定导航条登场；列表退化单列（日期在上） |

### 亮暗模式

跟随系统（`prefers-color-scheme`）自动切换；导航右侧的太阳/月亮图标按钮可手动覆盖（localStorage 记忆，`<head>` 内联脚本在渲染前写入 `html[data-theme]` 防闪白）。切换是全站唯一的大面积动效：支持 View Transitions 的浏览器里新配色自按钮位置**圆形揭示**扩散（650ms），其余环境整页颜色 450ms 淡入；图标本体是一枚 SVG 字形在太阳与月亮之间**形变**（盘面缩放 + 遮罩圆啃出新月 + 光芒旋出淡出，520ms 弹性过渡）。令牌用 `light-dark()` 双值定义：暗色背景 `#17191d` 系、保红色相——信号红 `#ff1919` 双色共用，正文链接在暗色下提亮为 `#ff6b6b` 保对比度；代码块米纸色转为深暖棕 `#26241f`。

### 页面蓝图

**首页**：问候语 h1 → 简介两段（含 1–2 个深红链接）→ 订阅 RSS 图标行 → 「文章」栏目标题 → 十条文章索引 → 查看更多 → → 居中版权页脚。

**文章页**：← BACK TO HOME → 大标题 + 「作者 · 日期 ｜ 标签胶囊」两端对齐的 meta 行 → 正文（h2 以 72px 分节）→ 文末 #标签 → 页脚；≥1200px 时左侧留白带悬浮 CONTENT 目录。

**文章（归档）/ 标签**：文章页（导航「文章」→ `/archives/`）按年份分组，页面标题与导航同名（年标题 28px/700 + 索引列表）；标签页为胶囊云 + 计数；单标签页为「#标签名」标题 + 文章列表。

## Elevation & Depth

近乎全平：内容层没有阴影，层级靠灰度与留白。唯一的「悬浮」例外是必须叠在内容之上的元素——移动端底部导航条用 1px 边框 + 米纸色实底表达浮起；若实现表情反应条这类悬浮件，允许唯一的毛玻璃材质（白色 65% 透明度 + backdrop-blur + `0 2px 20px rgba(0,0,0,.1)` 阴影 + 50px 圆角）。**不要把这种材质用到常规组件上。**

## Shapes

圆角是稀缺资源，按尺寸分级：`sm` 4px 只属于行内代码；`md` 6px 只属于 Callout 提示块；`pill` 全圆角只属于标签胶囊。**除此之外一切直角**——代码块满宽贴边（无圆角无边框）、引用块、列表、表格、分割线全是方形。圆角越少，出现的那个越醒目。

## Motion & Micro-interactions

动效只表达「状态变化」，不表演：

- 颜色与背景过渡 **200ms ease**（`state-change`）：链接变黑、标签胶囊变灰、更多链接变红。
- TOC 指示条 **150ms ease**（`indicator-follow`）：2px 黑条沿导轨平滑跟随阅读位置。
- **下划线是动效的延伸**：标题锚点与文末标签用 background-image 渐变技法画 6px 信号红粗下划线（贴住文字底部）；正文链接用细而淡的红下划线（1px、35% 透明度、偏移 4px），悬停变黑。
- **三处 transform/clip 例外**（均服务于状态反馈，别处仍然禁止）：① 导航当前页的信号红横线横向展开（scale 0→1，350ms，载入时入场一次）；② 主题切换字形太阳⟷月亮形变（520ms 弹性）；③ 暗色切换的整页圆形揭示（clip-path，650ms，仅限支持 View Transitions 的浏览器）。以上均响应 `prefers-reduced-motion`（缩短或去除）。
- 除上述外，**禁止**动画布局与位移。

## Voice & Content Strategy

博客是「第二大脑」：把想不清楚的问题写成文章，写清楚的过程就是想清楚的过程。

- **第一人称，直接开口**。「我」是页面上的真实的人；避免「笔者」「本文将」这类公文体。
- **结论先行，过程其后**。技术文章先给可用答案，再讲为什么；散文不设结论，只留问题。
- **中文为主，术语保留原文**。设计/技术专有名词用英文原文（DESIGN.md、Content Collections），不硬造中文译名。
- **标题克制**：文章标题不加句号感叹号；小标题用短语而非完整句；强调用「」而不是引号堆叠。
- **列表先于长段**：三点能说清的，不写成一段。
- 元信息诚实：日期、标签真实反映内容；没有「猜你想读」，只有按时间排列的索引。

## Components

### 链接（最重要的组件）

| 场景 | 默认态 | 悬停态 |
|---|---|---|
| 外壳链接（`link-shell`） | 文本色、无下划线 | 普通下划线、变黑 |
| 文章/关于页链接（`link-article`） | 深红 + 细淡红下划线（1px、35%、偏移 4px） | 变黑，下划线变 `rgba(0,0,0,.45)` |
| 标题锚链接（`link-heading-hover`） | 继承标题色、无下划线 | 6px 信号红渐变下划线（贴底） |
| 查看更多（`more-link`） | 元信息灰、无下划线 | 信号红 |
| 文末标签（`tag-link`） | 深红 + `#` 前缀 + 2px 红下划线常驻 | 变黑 |

### 文章列表（首页/归档的核心）

日期列（`post-list-date`：最小宽 100px、右距 16px）+ 标题列（`post-list-title`），flex 基线对齐，行距紧凑（约 7–13px），整体像一张目录索引表。≥480px 起双列，以下单列日期在上。

### 标签

胶囊 `tag-chip`：`#f0f0f0` 底、全圆角、12px、悬停 `#e4e4e4` 变黑；用于文章头部与标签云。文末用 `tag-link`（`#` 前缀文字形态）。两种形态并存。

### 文章页头部

`← BACK TO HOME`（`back-home`：Inter 铭牌字体、深红、0.15em、全大写、下距 32px）→ 大标题左对齐（`display`）→ meta 行两端对齐：左「作者 · 日期」（`article-header-meta`），右标签胶囊组（间距 8px）。header 下边距与下内边距各 24px。

### 引用与提示块

引用块：左边框 **2px 实线纯黑**、左内边距 1.3em、`text-secondary` 色、**不用斜体**（中文斜体体验差，必须保留）、上下外距 32px。Callout（`callout` + 四变体）：6px 圆角、1px 边框 + 3px 彩色左边框、浅色底、内边距 16px 22px、0.95em、行高 1.7；标题行 600 字重、与变体同色；移动端字号降至 0.92em。

### 代码

行内代码（`code-inline`）：浅灰底、1px 浅边框、4px 圆角、0.9em。代码块（`code-block`）：米纸色满宽大底（无圆角无边框），顶部语言标签（0.7rem、uppercase、`code-lang` 色），正文 13px/1.75、横向滚动。Markdown/text 类代码块回退系统黑体栈，避免中文注释错位。

### 目录 TOC

仅 ≥1200px 显示：`position: fixed`，top 240px、left 50px，宽度上限 `calc((100vw - 720px) / 2 - 80px)`，绝不挤占正文。左缘 2px `rgba(0,0,0,.1)` 导轨 + 2px 黑色指示条（150ms 跟随）。标题「CONTENT」用 Inter 铭牌字体；条目 13px（`toc-item`），当前项变黑加粗（`toc-item-active`）。

### 导航

桌面（≥500px）：右上角悬浮文字导航（首页/文章/标签/关于 + 太阳/月亮图标切换按钮），13px 元信息灰，悬停变深不加线；**当前页链接下缘常驻 2px 信号红横线**（aria-current 驱动，文章页归入「文章」、标签详情页归入「标签」）。移动（<500px）：底部固定条（`mobile-nav`），米纸色底 + 1px 边框灰顶边，「☰ 菜单」与图标切换按钮并排，展开 `mobile-nav-links` 暖沙层四项均分、当前项同样带信号红横线；body 预留 76px 底部空间。

### 其他元素

- **分割线**：0.5px 虚线石墨色、透明度 0.5、上下距 20px。
- **表格**：无竖线无外框；th 底边 1px 近黑、内边距 16px 20px、700；≤600px 横向滚动。
- **图片**：figure 上下外距 32px；图注居中 0.85em 元信息灰；图文混排图占 35% 文占 65%。
- **页脚**（`site-footer`）：12px 元信息灰，居中版权行。
- **图标**：单色 SVG、1em 见方、`fill: currentColor`，仅用于联系类链接（RSS / 邮件 / GitHub）与汉堡菜单等功能性入口，不给普通文字链接配图标。
- **联系行**（关于页）：引导句单独成段，下一行放三个图标链接（RSS / 写信 / GitHub），flex 三等分、图标 + 文字居中，`a.icon` 悬停变信号红；邮箱只藏在 mailto 链接里不明文展示。
- **点赞**（文章页文末）：「社交证明句」形态——0.5px 虚线分割线下方一行可点文案，文案即状态：0 赞「还没有人点赞，做第一个吧」→ N 赞「**N** 人觉得有帮助，点个赞」（数字 500 字重、heading 黑）→ 已赞「你和 N-1 人觉得有帮助」（深红实心心）；悬停整行信号红；请求中省略号并禁用；失败文案融入按钮（信号红「失败了，点一下重试」），不旁挂提示；仅 200ms 颜色过渡。

## Do's and Don'ts

### 必须保留

- 等宽字体身份与中文黑体回退栈
- 720px 单栏、双排印系统（外壳 14 / 正文 17）
- 无卡片、无阴影、一切左对齐的扁平索引表
- 双层红结构（亮色点缀 / 深色正文链接）
- 中文引用不用斜体
- 文章 h2 的 72px 分节留白

### 可以替换

- 强调色色相（保持双层结构）
- 站名问候语、简介文案、写作声音的细节
- 配图主题（保持黑白线稿风）
- 表情反应条等可选悬浮组件（不实现亦可）

### 常见跑偏

1. **给中文强配等宽字体**——排版破碎；用黑体回退。
2. **红色用成大面积按钮底色**——红色只属于链接、下划线和悬停态。
3. **加卡片和阴影「现代化」**——扁平索引表正是风格本体。
4. **居中标题**——一切左对齐。
5. **外壳正文也用 17px/1.8**——双排印系统的节奏差就没了。
