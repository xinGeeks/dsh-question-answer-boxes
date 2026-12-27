# 发布准备

这个目录是给 awesome-dsh-plugin 目录投稿用的，不会打包进 npm 包。

## 仓库信息

- 仓库：<https://github.com/xinGeeks/dsh-question-answer-boxes>
- 默认分支：`main`
- GitHub topic：`dsh-plugin`（已添加）
- 初始版本已推送到 `main`（提交 `92e78e3`）。

## 投稿步骤

1. fork `awesome-dsh-plugin/awesome-dsh-plugin`。
2. 把本目录的 `xinGeeks__dsh-question-answer-boxes.yml` 原样复制到 fork 的 `data/plugins/xinGeeks__dsh-question-answer-boxes.yml`。
3. 开 PR。PR 中只新增这一个 YAML 文件，不要编辑生成的 README；YAML 内不要加注释。

## 提交前自查

- `package.json` 已有 `dsh.bundle.patch`，且 `cordis.patch.yml` 就在旁边。
- GitHub 仓库必须创建满 1 天（README/CI 检查）。
- 仓库内必须有真实可用代码，不是占位仓库。
- `screenshots.json` 在 package.json 旁边，4 张截图都在 `assets/screenshots/` 内。
- 图标是 `assets/icon-180.png`（GitHub 托管的位图；不要用 `icon.svg` 作为目录 icon）。
- 条目英文描述为单行、以句号结尾；描述要与代码实际行为一致。
- `engines.dsh` 为 `^0.3.0-rc.5`，当前安装的 DSH 版本是 `0.3.0-rc.5`。
- 当前已去掉 `private`，并补了 `repository` / `homepage` / `bugs`。若要发 npm，只需换成可发布的 npm 包名并补 `license`；发布后确认 npm registry 的 `dist-tags.latest` 和 tarball 真能下载。新发布版本在 24h 内可能被 pnpm 默认跳过，测试安装时写明确版本号。

## 尚未完成

- 许可证。当前仓库还没有 `LICENSE`，公开发布前建议选 MIT、Apache-2.0 或其他许可证。
- 仓库满 1 天：GitHub 创建时间是 `2026-12-25 19:50:44 +08:00`，因此 PR 至少要等到 `2026-12-26 19:50:44 +08:00` 再提交，否则 CI 的 repo age 检查会失败。

## 可选

- 在 GitHub Release 上传一个预构建 `.tgz`，然后在条目中加 `tarball:`。这个插件全是 JS，从 GitHub 源码安装应该不需要预构建包。
- 真正公开前还需处理尚未完成的验证/解析边界问题；本机 E2E 记录在 `output/question-answer-boxes-e2e/REPORT.md`。

## 已提交

- 投稿 PR：<https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/27018>
- 提交分支：`xinGeeks:submit-xinGeeks-question-answer-boxes`（commit `eab91e80`）
- 本地 `node scripts/generate-readme.mjs` 校验通过；GitHub CI `check` 已通过，PR 当前为 open、mergeable。
