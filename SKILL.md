---
name: vintage-doodle-video
description: 将任意文章、口播稿、会议纪要或主题一句话，一键生成复古牛皮纸手绘风格的动画解说视频（内置4大原创骨骼角色 + 8套p5.js物理隐喻动效 + 免API Key漫剧配音 + 原创无版权BGM与卡通音效）。当用户想做复古手绘动画、漫剧科普视频、文档转动态解说短视频，或使用 p5.js 生成带原创卡通角色的视频时使用。
---

# Vintage Doodle Video · 复古手绘漫剧动画生成器

本技能把所有 `p5.js` 角色骨骼、物理动效、字幕排版和配音混音都封死在本地脚本中。**你绝对不需要手写任何 HTML / CSS / JavaScript 代码**，只需把用户给的内容拆成一份极简分镜 JSON，然后运行一条 Python 命令即可出片。

## 极简 2 步直出流程（省额度、不折腾环境！）

> **重要**：**不要**浪费轮次手动建虚拟环境、手动 `pip install` 或手动找 `ffmpeg`！`scripts/render_doodle_video.py` 启动时会自动补齐 `/opt/homebrew/bin` 等常用路径并自动引导隔离 `edge-tts` 运行环境。直接做下面 2 步即可：

### 第 1 步：把用户内容写成 1 份极简分镜 JSON（保存为 `storyboard.json`）

每条视频拆成 **4–6 幕**，**每幕口播控制在 20–40 个中文字**（约 3–4.5 秒，节奏紧凑不拖沓）。

直接照下面模板填空（每幕只需填 6 个字段）：

```json
{
  "title": "视频主标题（15字以内）",
  "voice_preset": "yunxi_comic",
  "scenes": [
    {
      "scene": "vessels",
      "character": "boing",
      "palette": "vintage_red",
      "mood": "pour",
      "callout": { "style": "stack", "lines": ["不是想太多", "是主体性丢了"] },
      "voiceover": "高敏感人总内耗，真不是你想太多！而是你的主体性，被别人倒满了！"
    },
    {
      "scene": "balance",
      "character": "mochi",
      "palette": "mustard_gold",
      "mood": "sweat",
      "callout": { "style": "compare", "left": "别人期待", "right": "找回自己" },
      "voiceover": "别人期待压死左盘，自己感受轻得像羽毛，一加核心砝码立马翻盘！"
    }
  ]
}
```

#### 可选枚举表（只能从下面选，相邻两幕不要用相同的 `scene` 和 `palette`）

- **`character`（4 大原创骨骼角色）**：
  - `boing`：阿球（针织帽元气主角，通用主讲/开场/收尾）
  - `professor`：博士鸮（金丝圆框眼镜猫头鹰，商业分析/科普/雷达拆解）
  - `mochi`：团子兔（情绪垂耳萌兔，高敏感/共情/痛点吐槽/清理内耗）
  - `spark`：发条豆（复古天线小机器人，AI 工具/效率/流程/机械齿轮）

- **`scene`（8 套内置 `p5.js` 物理隐喻动效）**：
  - `vessels`：实验室工作台 + 摆动压力表 + 连通器倒水（适合：开场抛痛点、能量耗尽、信息过载）
  - `balance`：量角器天平失衡 → 金砝码落下礼花翻盘（适合：利弊对比、投入产出反转）
  - `gravity`：红球焦虑乱撞 → 金色椭圆轨道归位 + 亮灯（适合：混乱变秩序、拿回掌控感）
  - `radar`：黄铜雷达扫描 + 示波器降噪 + 杂音点扫灭（适合：过滤干扰、抓住核心）
  - `gears`：5 枚咬合机械齿轮卡顿 → 拔除线团顺滑提速（适合：工作流跑通、AI 提效、系统运转）
  - `museum`：双顶射灯博物馆展板 + 扫帚扫飞焦躁线团（适合：金句沉淀、清理旧观念）
  - `domino`：8 块递增复古多米诺骨牌级联破局（适合：杠杆效应、连锁成果、多步骤复盘）
  - `airflow`：真实弯曲伯努利机翼流线 + 云朵纸飞机起飞（适合：结尾升华、顺势起飞）

- **`palette`（4 套复古牛皮纸配色）**：`vintage_red`（酒红）| `mustard_gold`（芥末黄）| `teal_night`（深青）| `parchment`（羊皮纸）
- **`mood`（角色情绪）**：`explain` | `sweat` | `dizzy` | `aha` | `focus` | `joy` | `pour` | `sweep`
- **`callout`（大字金句，每行 4–6 字最佳）**：
  - 叠行金句：`{ "style": "stack", "lines": ["第一行", "第二行"] }`（适合 `vessels` / `radar` / `domino`）
  - 箭头对比：`{ "style": "compare", "left": "旧状态", "right": "新状态" }`（适合 `balance` / `gravity` / `gears`）
  - 博物馆展板：`{ "style": "plaque", "lines": ["四字标题", "四字副标"] }`（专配 `museum`）
  - 顶部横幅：`{ "style": "banner", "lines": ["四字主标", "四字收尾"] }`（专配 `airflow`）
- **`voice_preset`（免 Key 漫剧配音）**：
  - `yunxi_comic`（云希 · 漫剧男声，默认）
  - `xiaoxiao_story`（晓晓 · 温暖知性女声）
  - `xiaoyi_anime`（晓伊 · 灵动卡通女声）
  - `yunjian_passion`（云健 · 高燃剧情男声）

### 第 2 步：一条命令直出成片（自动处理依赖、配音、渲染与验收截图）

```bash
python3 scripts/render_doodle_video.py \
  --script storyboard.json \
  --output output_video.mp4 \
  --ratio 16:9
```

- 如需竖屏抖音/小红书海报版，把 `--ratio 16:9` 改为 `--ratio 9:16`。
- 如果用户直接丢来一篇长文档，也支持一步自动拆幕直出：`python3 scripts/render_doodle_video.py --from-text article.md --output output_video.mp4`。
- 命令跑完会在终端输出 JSON 验收报告（含成片路径、时长、大小、音频峰值和 3 张预览截图路径）。请查看预览截图确认无异常后再交付给用户。

## 硬约束（防呆守则）
1. **禁止手写前端动画代码**：严禁修改 `assets/engine/` 或重写 HTML；只编写 `storyboard.json` 并调用 `scripts/render_doodle_video.py`。
2. **禁止在画面金句里塞网址、二维码或超长段落**：每行金句保持 4–7 个字，每幕口播 20–45 字。
3. **不要自行编造用户文章里不存在的数字**：如基于用户文档改写，数据必须与原件一致。
