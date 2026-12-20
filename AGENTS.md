# AI Videos Workflow — Monorepo 总控路由

本仓库是多个不同方向 AI 视频工作流的 Monorepo 总仓，每个视频方向独立存放在各自的一级子目录中。

## 子工作流路由
- **知识讲解类视频**：进入 `knowledge-explainer-studio/`，先阅读并严格遵循：
  - `knowledge-explainer-studio/AGENTS.md`
  - `knowledge-explainer-studio/skills/knowledge-video/SKILL.md`

## 仓库级铁律
1. **保持仓库纯净**：不要将任何 `.env` 密钥、`reference_videos/`、具体视频项目的生成产物（`projects/`、`*.mp4`、`*.wav`、`*.mp3`）提交到 Git。
2. **隔离扩展**：新增其他方向的 AI 视频工作流时，在仓库根目录新建独立子目录，不与已有子工作室混放依赖和脚本。
