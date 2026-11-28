# 2027.01.20 05:00

一个无文字页面的倒计时。页面只显示 `天 : 时 : 分 : 秒` 的数字和分隔符。

## 行为

- 目标时刻：`2027-01-20T05:00:00+08:00`（北京时间，固定时刻）。
- 倒计时会高频地短促乱码：数字随机替换为符号、抖动、错位和色散，然后恢复真实时间。
- 背景是单张画布上的远近三层随机几何图形，从右向左移动。每层的景深、尺寸、透明度和速度都不同，远景和近景带柔焦光晕；速度和纵向位置用低差异序列铺开，避免扎堆。
- 背景以 30fps 独立绘制，倒计时和乱码更新不受背景帧率影响。
- 没有外部 CDN、统计脚本或接口，直接打开 `index.html` 即可运行。

## 文件

```text
index.html
css/style.css
js/main.js
assets/favicon.svg
assets/fonts/chakra-petch-600-latin.woff2
assets/fonts/OFL.txt
assets/not-displayed.png   ← 故意未在页面中引用
```

`assets/not-displayed.png` 是一张 1800×1200 的抽象几何图，被刻意排除在 HTML / CSS / JS 的引用之外；它只存在于网站文件结构中，不会显示在页面上，也不会被浏览器请求。

## 本地预览

```bash
python3 -m http.server 4173
```

打开 <http://localhost:4173>。

## 部署

GitHub Pages，`main` 分支根目录，入口 `index.html`。
