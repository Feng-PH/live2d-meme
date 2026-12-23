# Live2D Meme 手书

一个能把角色立绘、表情和音乐做成卡点短片的 Codex Skill。用分层 PNG 和关节动画呈现 Live2D 风格，输出 H.264 MP4、封面和结尾图。无需 Cubism，不导出可编辑模型。

![原创企鹅卡点示例，约两倍速无声预览](assets/preview.gif)

## 安装到 Codex

将仓库克隆到 Codex 的 skills 目录。使用 Node.js 20 或更高版本。下面的示例适用于 PowerShell，其他环境可将目标目录换成相应的 `$CODEX_HOME/skills/live2d-meme`。

```powershell
git clone https://github.com/Feng-PH/live2d-meme.git "$HOME/.codex/skills/live2d-meme"
Set-Location "$HOME/.codex/skills/live2d-meme"
npm ci
```

在新对话中输入 `$live2d-meme 用我的角色和音乐做《撤离一把我就睡》，保留七连败和 Q 版收尾。`

## 先看一个完整示例

```sh
node scripts/demo.cjs ../penguin-demo
```

示例在本地绘制企鹅、生成配乐和工程，并写入 `../penguin-demo/out/meme.mp4`。换一个空目录即可再跑。优先使用支持 libx264 的系统 FFmpeg，也可用环境变量 `FFMPEG_PATH` 指定可执行文件。支持的平台会从 npm 安装备用 FFmpeg。中文建议使用微软雅黑、苹方或思源黑体等 CJK 字体。

## 固定画风

| 角色 | 动作 | 机身图案 |
| --- | --- | --- |
| 小麦 · 麦小雯 | 红色发束与紫色羽饰回弹 | 红底纸飞机 |
| 露娜 | 猫耳帽轻弹，银白马尾延后跟随 | 黑紫月牙 |
| 疾风 · 红发版 | 铜红卷发分层摆动，保留鼻梁创可贴 | 深青闪电 |

仓库提供三套独立的动作、构图、配色和表情绑定。角色图、游戏截图和原片音乐保存在使用者本机。按 [角色手册](references/characters.md) 放置自己的素材后，可以直接指定角色。

```sh
node scripts/cast.cjs 小麦 ../shot-01
node scripts/cast.cjs 露娜 ../shot-02
node scripts/cast.cjs 疾风 ../shot-03
```

为其他角色制作时，参见 [项目配置](references/project.md)。在示例中编辑图层和时间线后执行 `node scripts/render.cjs ../penguin-demo/project.json ../take-02`。原素材不要放进公开提交。
