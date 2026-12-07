# Vintage Doodle Video Skill (`vintage-doodle-video`)

> 把任意文章、口播稿或工作纪要，一键变成 **复古牛皮纸手绘风 + 4 大原创骨骼角色 + 8 套 `p5.js` 物理隐喻动效 + 免 API Key 漫剧配音** 的 1080p 动画短视频。
>
> **0 版权风险 · 0 付费 API Key · 0 Node.js 依赖 · 低智力模型也能 100% 稳定复现。**

## 成品效果预览（实测生成动画）

> 以下 6 幕高光动图与关键帧均由本 Skill 读取纯文本文档后自动拆幕、配音、渲染直出（4 大原创角色 + 6 种物理动效 + 4 套复古配色）：

![实测成品6幕动态预览](docs/demo_preview.gif)

![实测成品6幕关键帧全览](docs/scene_gallery.jpg)

### 4 大原创骨骼角色定妆表

![4大原创骨骼角色定妆表](docs/cast_sheet.png)

---

## 核心亮点

- **4 大原创骨骼角色（纯 `p5.js` 程序化绘制，零外部图片）**：
  | 角色 ID | 名称 | 特色造型与联动 | 推荐场景 |
  |---|---|---|---|
  | `boing` | 阿球 | 条纹针织帽 + 弹簧绒球 + 胶靴 | 通用主讲、心理成长、开场/收尾 |
  | `professor` | 博士鸮 | 金丝圆框眼镜 + 领结 + 开口联动鸟喙 | 商业分析、科普拆解、雷达聚焦 |
  | `mochi` | 团子兔 | 情绪联动长垂耳（焦虑下垂/开心直竖）+ 领巾 | 高敏感共情、痛点吐槽、清理内耗 |
  | `spark` | 发条豆 | 复古 CRT 面屏 + 亮灯弹簧天线 + 机械臂 | AI 工具、流程提效、机械系统 |

- **8 套高丰富度 `p5.js` 物理与隐喻动效**：
  - `vessels`（实验室连通器倒水 + 摆动压力表 + 水花飞溅 + 刻度气泡）
  - `balance`（量角器天平 + 金砝码落下冲击波与星花礼花 + 左盘石块弹跳）
  - `gravity`（焦虑红球拖尾乱撞 → 引力波扩散 + 金色椭圆轨道归位）
  - `radar`（黄铜雷达扫描 + 实时示波器降噪曲线 + 杂音点扫灭火花）
  - `gears`（5 枚精确咬合机械齿轮 + 卡顿线团弹飞 + 顺滑加速与流向箭头）
  - `museum`（双顶射灯博物馆展板 + 扫帚将焦躁线团抛物线扫飞出画）
  - `domino`（8 块递增复古多米诺骨牌级联破局 + 金牌礼花）
  - `airflow`（真实弯曲伯努利机翼流线 + 视差云朵 + 纸飞机 + 闪星起飞）

- **零电流棚感漫剧音频引擎（纯开源零 Key）**：
  - 内置 4 档免 Key 漫剧配音（`yunxi_comic` 云希 / `xiaoxiao_story` 晓晓 / `xiaoyi_anime` 晓伊 / `yunjian_passion` 云健），经过去毛刺低通与平滑淡入淡出处理，**0 电流声 0 削波**；
  - 纯 Python 合成 124 BPM 无版权复古马林巴 BGM + 纯乐音卡通拟音（零白噪声、零版权纠纷）。

- **纯 Python 零外部渲染器依赖**：
  - 直接通过 Python 标准库驱动本机 Chrome / Edge 无头浏览器并发截帧并直出 `ffmpeg`，**无需安装 Node.js / npm / Playwright**，24 秒 1080p 成片约 **15–20 秒**出片！

- **低智力模型防呆容错**：
  - 自动剥离 Markdown 代码块与尾逗号、支持中英文别名容错（写 `"团子兔"` / `"齿轮"` / `"酒红"` 也能自动映射）、超长口播自动拆幕、缺省金句自动提取、长金句自动缩字防溢出。

---

## 1 分钟快速开始

### 1. 环境准备
需要本机已装 **Python 3.9+**、**FFmpeg** 以及 **Chrome 或 Edge 浏览器**，然后安装唯一 Python 依赖：

```bash
pip install -r requirements.txt
python3 scripts/check_env.py
```

### 2. 一键出片（跑内置示例）

```bash
# 横屏 16:9（推荐，高敏感主体性 6 幕 4 角色完整示例）
python3 scripts/render_doodle_video.py \
  --script examples/01_psychology_subjectivity.json \
  --output demo_16x9.mp4

# 竖屏 9:16（抖音 / 小红书海报框版）
python3 scripts/render_doodle_video.py \
  --script examples/02_ai_workflow_efficiency.json \
  --output demo_9x16.mp4 \
  --ratio 9:16

# 直接丢一篇 Markdown / TXT 文章自动拆幕出片
python3 scripts/render_doodle_video.py \
  --from-text my_notes.md \
  --output notes_video.mp4 \
  --voice xiaoxiao_story
```

---

## 作为 Agent Skill 安装

将整个 `vintage-doodle-video` 文件夹放入你所用 AI 桌面助手的 Skills 目录（或直接导入 GitHub 仓库），然后对助手说：

> 「用 vintage-doodle-video 技能，把我这份文档整理成一条 25 秒的复古手绘动画解说视频，保存为 `output.mp4`。」

---

## 开源协议

- 引擎与脚本代码采用 **MIT License**，详见 [LICENSE](LICENSE)。
- 内置字体 `ZCOOLKuaiLe.ttf` 采用 **SIL Open Font License 1.1**；`p5.min.js` 采用 **LGPL-2.1**。
