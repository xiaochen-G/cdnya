# Observatory · 静默观测站 v2

CF-Server-Monitor 第三方主题，浅色星云编辑风（方角细边、Sora/JetBrains Mono/Noto Sans SC）：

- 总览：在线/需关注/实时吞吐/累计传输卡、待关注条、CPU 频谱圆环信号面板、节点阵列（搜索/状态/排序/分组筛选）
- 值班室：按分组房间、工位状态（工作/吃紧/告警/摸鱼/离线）、本房间概览、工位表、值班日志、小剧场图鉴
- 流量：累计上传/下载/双向/实时吞吐、吞吐柱状图、24 小时排行、节点流量明细
- 链路：三网+BGP 拨测矩阵（延迟柱 + 丢包）、拨测目标
- 星图：地区/在线/三网中位/离线卡、节点星图、地区实时下行
- 账本：月均合计/年度估算/下次续费/剩余价值/30 天内续费、续费日历、月均构成、账单明细
- 详情：负载曲线与历史图表；深浅色自动切换、动效开关

仅使用官方公开 API（`/api/config`、`/api/servers`、`/api/server`、`/api/history/all`、WS `/api/ws`），见上游 `theme-develop.md`。目录结构：`index.html` + `assets/app.css` + `assets/app.js`，无构建步骤。旗帜走面板自带 `/flags/<code>.svg`。

在面板后台把主题地址填为本目录的 GitHub tree 连接即可。
