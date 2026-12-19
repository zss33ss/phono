<p align="center">
  <img src="dist/assets/pip.webp" alt="戴耳机的 Phono 小鸟" width="170">
</p>

<h1 align="center">Phono · 英语音标学习</h1>

<p align="center">
  <a href="https://zss33ss.github.io/phono/"><strong>开始学习</strong></a> ·
  <a href="https://zss33ss.github.io/phono/Phono-offline.zip">下载离线版</a> ·
  <a href="https://github.com/zss33ss/phono/issues">反馈问题</a>
</p>

点击音标，先听单音，再跟读例词。44 个音标按英式英语常用的音标体系编排，每个音标配有口型提示、易混音对比和 3 个例词。

## 第一次使用

1. 选择 **/iː/**，听一遍正常发音，再听慢速发音。
2. 点读 **sheep**，留意高亮的 **ee**。切到 **/ɪ/**，对比 **ship** 中的 **i**。
3. 点击星星收藏这两个音。在「听音练习」中选择「我的收藏」，用 5 道题试试能不能分辨。
4. 熟悉后点击「标记为已学」，首页会更新进度。

在电脑上按 `/` 搜索音标、单词或中文释义。点击右上角的设置，可在连播时加读首个例词，也可以隐藏卡片上的单词。

网页无需注册。进度、收藏和设置保存在当前浏览器。在线版、离线文件和其他设备之间不会自动同步。

## 离线使用

下载上方的离线压缩包，解压后用浏览器打开 `Phono.html`。音频、插画、字体和授权说明均已嵌入。访问外部参考链接需要联网。

## 维护与发布

网页源文件在 [dist](dist/) 中。可直接打开 [dist/index.html](dist/index.html) 进行本地预览。检查和打包需要 Node.js 22 或更新版本，无需安装项目依赖。

```sh
npm test
npm run offline
```

提交到 `main` 后，[GitHub Actions](https://github.com/zss33ss/phono/actions/workflows/pages.yml) 会先检查数据、音频对应关系和署名，再一起发布网页与离线包。提交合并请求时只运行检查与打包。详见[维护指南](MAINTENANCE.md)。

## 发音与素材

- [单音示范](dist/audio/sounds/CREDITS.md)来自多位发音人的真人录音。部分单音从音节或单词中截取，口音和音长会有差异。
- [例词](dist/audio/words/CREDITS.md)使用 Kokoro 的英式合成语音，按例词的音标和含义指定读音。
- [Noto Sans](dist/assets/OFL.txt) 和 [Noto Sans SC](dist/assets/OFL-SC.txt) 使用 SIL Open Font License。网页包含字体子集。
- 耳机小鸟插画使用 OpenAI 图像生成工具制作。

音频和字体各有适用的许可。使用或分发时，请保留相应的作者署名、来源和许可说明。
