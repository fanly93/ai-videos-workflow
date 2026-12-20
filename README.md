# AI Videos Workflow

多方向 AI 视频生产工作流总仓（Monorepo），按视频品类拆分为独立子工作室，面向 **Codex**、**DeepSeek-Harness**、**Claude Code** 等 Coding Agent。

> 仓库仅托管纯净、可复用的工作流源码、视觉组件母版与生产 SOP；所有本地密钥（`.env`）、参考素材（`reference_videos/`）及生成的视频/音频产物均已通过 `.gitignore` 排除。

## 工作流目录

| 子工作室目录 | 视频方向 | 技术栈 | 状态 |
| :--- | :--- | :--- | :--- |
| [`knowledge-explainer-studio/`](./knowledge-explainer-studio/) | 知识讲解 / Vibe 知识大赏（1080p60 手账剪纸定格风） | Remotion 4 + MiniMax T2A v2 + FFmpeg + 抽帧 QA | 已可用 |
| *（待扩展）* | 其他 AI 视频方向（如产品演示、短剧/漫剧、资讯速览等） | 按方向独立规划 | 规划中 |

## 使用方式

1. **只专注某个方向制作视频**：直接在 IDE / Coding Agent 中打开对应子目录（例如 `ai-videos-workflow/knowledge-explainer-studio/`），只看到当前方向的工作流与规范，互不干扰。
2. **从总仓根目录启动**：Coding Agent 会先读取根目录 `AGENTS.md`，再按任务路由到对应子工作室的 `AGENTS.md` 与 `skills/`。
3. **新增一个视频方向**：在仓库根目录新建独立子目录（如 `<category>-studio/`），内置各自的 `AGENTS.md`、`README.md`、`skills/` 与代码工程，并更新本表即可。
