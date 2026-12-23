# 分层项目

在 skill 根目录执行 `node scripts/demo.cjs ../sample --init` 生成一份含独立 PNG、原创建模示例、合成节拍与完整 JSON 的工作样本。所有媒体路径相对于项目 JSON。输出目录使用空目录。

## 替换自己的图层

项目字段覆盖 [时间线](../assets/timeline.json)。数组整体替换。使用自定义图层时省略 `character`。以下为精简项目。

```json
{
  "title": "最后一把",
  "caption": "又熬夜了T-T",
  "audio": {"src":"song.wav","offset":0},
  "map":"map.png",
  "chibi":"end.png",
  "layers":[
    {"motion":"hair","src":"back.png","pivot":[540,470]},
    {"motion":"body","src":"body.png"},
    {"motion":"head","src":"head.png"},
    {"motion":"face","states":{"smirk":"a.png","blink":"b.png","focus":"c.png","smile":"d.png","rage":"e.png"}},
    {"motion":"hands","src":"phone.png","pivot":[540,1100]}
  ]
}
```

图层自后向前。优先用同画布大小的透明图，头和五官共用轴点。遮挡处给脖颈和手机下面补底色。单张立绘可先按发束、头、身体、手与手机拆出图层，共用源图时要处理被移开处的重影。

| 字段 | 行为 |
| --- | --- |
| `width, height` | 输出为偶数像素的 4:5 画幅。布局坐标固定 1080 × 1350 |
| `src, states` | PNG 文件。若状态没有匹配项则使用该层 src |
| `at, crop, mask` | at 为布局中的 [x,y,宽,高]，crop 为源像素的同格式裁切，mask 为裁切后局部 SVG 路径字符串 |
| `motion, pivot` | still、body、hair、head、face、hands 或 prop。pivot 为布局坐标 [x,y] |
| `frames, fps, bpm` | 默认 911 帧、60 fps。bpm 控制循环动作，音乐保持原速 |
| `enter, end, cover` | 正片首帧、结尾首帧、封面帧。全部从 0 开始 |
| `marks, faces, heat` | 败场帧数组、[帧,表情名] 数组、[帧,0 到 1 的红色强度] 数组，各自递增，faces 首项对应 enter |
| `clockStart, clockRate` | 开始时的分钟数，每秒推进多少分钟 |
| `stamp, counter, sticker` | 贴纸文字、计数前缀、可选的透明贴纸图片 |
| `positions, ring` | 入场和收尾位置，按 marks 次序给每张贴纸一个 [中心 x,中心 y,角度,宽] |
| `audio` | 本地音频或视频。offset 以秒计。默认转 AAC，缺时补静音。零偏移且来源是时长足够的 AAC 可设 copy 为 true。不填则输出无声视频 |
| `font` | 可选字体文件路径。中文需合适的系统字体或自有字体 |

换帧率时按时间换算所有帧号，包括封面、开头、结尾、表情、热度和败场。参考片先粗取样再细看，如 `node scripts/inspect.cjs input.mp4 near.png 730 1 20 60` 查看从 730 帧开始的连续 20 帧。
