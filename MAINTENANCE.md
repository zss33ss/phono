# Phono 维护指南

主分支为 `main`。线上地址为 [https://zss33ss.github.io/phono/](https://zss33ss.github.io/phono/)。每次发布也会更新同一地址下的 [Phono-offline.zip](https://zss33ss.github.io/phono/Phono-offline.zip)。

## 在哪里修改

| 要改的内容 | 文件 |
| --- | --- |
| 首页布局、标题和资源引用 | [dist/index.html](dist/index.html) |
| 颜色、字号、手机布局 | [dist/style.css](dist/style.css) |
| 点读、听力练习、进度和动态提示 | [dist/app.js](dist/app.js) |
| 音标、发音要领、易混音、例词和释义 | [dist/data.js](dist/data.js) |
| 单音和例词 MP3 | [单音目录](dist/audio/sounds/) 和 [例词目录](dist/audio/words/) |
| 数据检查、离线打包 | [scripts](scripts/) |
| 自动发布 | [pages.yml](.github/workflows/pages.yml) |

## 日常更新

只改一处文字时，可以在 GitHub 打开对应文件，点击铅笔图标进行编辑，提交前对照修改内容。直接提交到 `main` 会触发发布。需要先检查的改动可以创建分支并提交 Pull Request。

在电脑上修改前，先进入仓库目录，确认工作区没有需要保留的未提交改动，然后同步主分支。

```sh
git status
git switch main
git pull --ff-only
```

修改后运行以下命令。最后三条以修改 `dist/data.js` 为例，请把文件名和说明换成本次实际改动。

```sh
npm run offline
git diff
git add dist/data.js
git commit -m "改进长短元音的跟读提示"
git push origin main
```

`npm run offline` 先执行 `npm test`，通过后生成 `build/Phono.html`。用浏览器打开它，检查改动涉及的音标、例词和练习。生成目录已忽略，提交源文件即可。

## 改动教材时

- 音标 ID 与学习进度、收藏、易混音和音频文件名相互关联。保持 01 至 44 的编号和顺序稳定。当前前 20 个为元音，后 24 个为辅音。
- 例词如 `['sh[ee]p', 'ʃiːp', '绵羊']`，方括号标记要高亮的字母。去掉方括号后的拼写对应 `dist/audio/words/sheep.mp3`。文件名使用小写，音标不带斜线。第一个例词也用于音标卡片和练习反馈。
- 更换录音时一并修订对应目录下的 `CREDITS.md`，执行 `npm run credits` 更新内嵌说明。提交时包括 MP3、说明文件和 `dist/credits.js`。
- 检查脚本核对编号、文件路径、MP3 文件头和授权说明。发音是否准确、音量是否合适仍需试听。新增字体、图片或脚本时，同步检查 `scripts/offline.mjs` 的嵌入逻辑。
- 本站在 `/phono/` 子目录下运行。站内资源用相对路径，如 `assets/logo.svg`。请勿上传凭证、私人配置、用户数据或临时文件。

## 检查与回退

1. 打开 [Actions](https://github.com/zss33ss/phono/actions/workflows/pages.yml)，找到本次提交对应的运行记录。先看 `check`，再看 `deploy`。
2. 如果检查失败，展开报错步骤，修复后重新提交。没有通过检查的版本不会替换已部署的网页。
3. 发布成功后，打开在线地址并刷新，测试一个音标、一个例词和一道听音题。检查离线版时请重新下载压缩包。
4. 已发布的普通提交如需撤销，在干净的最新主分支上执行 `git log --oneline -5` 找到提交号，再运行 `git revert 提交号`、`npm test` 和 `git push origin main`。这会产生一条撤销提交，历史记录仍然保留。

发布源在仓库 Settings → Pages 中，使用 GitHub Actions。流程只部署 `dist/` 及临时生成的离线压缩包。有关机制可查阅 [GitHub Pages 工作流文档](https://docs.github.com/zh/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)。
