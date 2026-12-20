# Knowledge Explainer Studio

> 隶属于 `ai-videos-workflow` 总仓的知识讲解类视频工作流子目录。

面向 **Codex**、**DeepSeek-Harness**、**Claude Code** 的代码化知识讲解视频生产工作流（`1920×1080 @ 60fps`），内置「手账剪纸定格风」（Paper Collage Theme）Remotion 组件库、MiniMax 真人感配音与时间轴锁定管线、抽帧视觉质检及成片音画验收脚本。

## 环境要求
- `Node.js >= 20`（已验证 Node 24）
- `Python >= 3.10`
- `FFmpeg` & `ffprobe`（macOS 可通过 `brew install ffmpeg` 安装）

## 快速开始（在 `knowledge-explainer-studio/` 目录下执行）
1. 安装 Remotion 依赖：
   ```bash
   cd studio && npm install
   ```
2. 复制环境变量模板并填入你的 MiniMax API Key：
   ```bash
   cp .env.example .env
   ```
   可使用内置脚本按关键词查询可用音色 ID：
   ```bash
   python3 scripts/find_voice.py 闺蜜
   ```
3. 在本目录打开 **Codex** / **DeepSeek-Harness** / **Claude Code**，直接下达任务：
   > 请阅读 `AGENTS.md` 和 `skills/knowledge-video/SKILL.md`，为选题《60秒讲透什么是 MCP》制作一期手账剪纸风知识讲解视频。
4. 本地预览与成片渲染：
   - 实时预览：`cd studio && npm run studio`
   - 抽帧质检：`node scripts/qa_frames.mjs --project projects/<slug> --composition <CompositionId>`
   - 渲染并重封装音轨：见 `skills/knowledge-video/SKILL.md` Step 6
   - 音画同步校验：`python3 scripts/verify_export.py --project projects/<slug> --video projects/<slug>/output/<slug>.mp4`

## 目录结构
- `AGENTS.md`：Coding Agent 工程总控规则与画面安全区约束
- `skills/knowledge-video/SKILL.md`（及 `.agents/skills/knowledge-video/SKILL.md`）：6 步端到端视频生产 SOP
- `scripts/tts_minimax.py`：MiniMax T2A v2 逐句配音（带哈希缓存）+ 呼吸停顿拼轨 + 广播级人声 EQ + 60fps `timeline.json` 生成
- `scripts/find_voice.py`：查询 MiniMax 系统及克隆音色 ID
- `scripts/qa_frames.mjs`：按章节自动抽取 QA 关键帧
- `scripts/verify_export.py`：校验 1080p60 规格、零解码错误与音频波形相关性（`corr > 0.90`）
- `studio/src/themes/paper-collage/`：手账剪纸定格风组件母版库
- `studio/src/projects/registry.ts`：Remotion Composition 注册表（本地制作新视频时在此注册）
- `projects/<slug>/`（本地生成，默认 `.gitignore` 忽略）：每期视频的选题卡、脚本、配音、时间轴、质检图与成片
