<p align="center"><img src="assets/sun.svg" width="72" alt="微笑的太阳从绿丘间升起"></p>
<h1 align="center">拾日 · Shiri</h1>
<p align="center">让工作日的自己，为休息日的自己准备一些惊喜。</p>
<p align="center"><a href="https://github.com/tianji22/life_cord/releases">下载与版本</a> · <a href="PHILOSOPHY.md">设计理念</a> · <a href="docs/REQUIREMENTS.md">最初的想法</a> · <a href="CHANGELOG.md">更新记录</a></p>

周三下班路过一家咖啡馆，想在周末坐到窗边去。等到周六早上，倒想不起这件事了。

拾日让你把那一刻写成一张卡。休息日没有主意时，抽一张看看。也许这回你会去喝咖啡，也许看到卡片，突然更想约朋友去散步。两种结果都很好。

> 过去的自己给未来的自己留下期待，现在的自己给未来的自己留下回忆。

## 界面预览

![拾日「今日」页截图：抽到「出门来一次主题摄影」，下方是灵感卡池](docs/screenshots/today.jpg)

## 在拾日里

| 入口 | 可以做的事 |
| --- | --- |
| **写张卡片** | 记下日期、想法和寄语。想做什么、为什么心动，都可以留给以后的自己。 |
| **今日** | 没有计划就随机抽一张。已有计划就选「我有想法了」，或者直接出门。 |
| **灵感卡池** | 搜索、编辑、标记喜欢。暂时搁置或移出的卡不会被抽到，想做时再放回来。 |
| **生活图鉴** | 留下日期、感受、花费和最多九张照片。可以补记，同一件事也可以留下许多次回忆。 |

**抽到了，原则上就去做。** 刷新页面仍会看到同一张卡。还没决定的话，默认在下一个早上 6 点自动放回卡池。点「设置 → 抽卡刷新」可调整时间或关闭自动刷新。点过「就做这件事」的活动会一直保留。

如果想到了另一件更想做的事，点「我有更想做的事」，原卡会回到卡池，新的体验也会记住最初的灵感。

抽卡是为了打破生活惯性，而不是给休息日增加 KPI。没有截止日期、连续打卡和排名。拾日免费使用，无须注册，没有广告、付费墙或用户追踪。

<details>
<summary>看看内置卡背和封面插画</summary>

<p align="center"><img src="assets/card.svg" width="122" alt="太阳卡背"></p>
<p align="center"><img src="assets/ideas.png" width="48%" alt="咖啡、薄荷、料理、摄影、模型、装裱、购物与出行"><img src="assets/ideas-2.png" width="48%" alt="探店、运动、游戏、社交、技能、阅读、露营与音乐"></p>

</details>

## 开始使用

| 平台 | 下载安装包 | 校验文件 |
| --- | --- | --- |
| Windows 10 / 11 | [Windows 绿色版 ZIP](https://github.com/tianji22/life_cord/releases/download/v1.0.0/Shiri-1.0.0-Windows.zip) | [SHA-256](https://github.com/tianji22/life_cord/releases/download/v1.0.0/Shiri-1.0.0-Windows.zip.sha256) |
| Android 8.0 及以上 | [Android 测试版 APK（调试签名）](https://github.com/tianji22/life_cord/releases/download/v1.0.0/Shiri-1.0.0-Android-debug.apk) | [SHA-256](https://github.com/tianji22/life_cord/releases/download/v1.0.0/Shiri-1.0.0-Android-debug.apk.sha256) |

### Windows 绿色版

1. 下载上表中的 Windows 绿色版 ZIP。GitHub 自动生成的 Source code 压缩包只含源码。
2. 完整解压，双击「拾日.exe」。默认浏览器会打开 [拾日](http://127.0.0.1:8765/)。初次使用有八张可编辑的示例卡。
3. 关闭网页后，程序留在系统托盘。双击小太阳重新打开，右键可打开图片文件夹或退出。

面向 Windows 10 / 11，使用系统的 .NET Framework 4.8 和现代浏览器，无须另装 Node.js。程序未做代码签名。可用版本附件中的 `.sha256` 文件核对下载内容。更多说明见[绿色版使用说明](portable/使用说明.txt)。

### Android 测试版

在手机上打开下载的 APK，按系统提示安装。这个测试版使用调试签名，包含每日抽卡刷新功能。[对应源码](https://github.com/tianji22/life_cord/tree/55008a136a635e75a99d68cadd1460450bbcc465)

记录保存在手机本地。换手机或改装不同签名的正式版时，**先从「设置 → 导出备份」保存 JSON，再卸载测试版**。安装后用「恢复备份」找回记录和照片。

### 从源码运行

安装 Node.js 后在项目根目录运行以下命令。开发与测试使用 Node.js 24，运行网页无需安装 npm 包。

```sh
node serve.cjs
```

打开 <http://127.0.0.1:8765/>，使用时保留终端，按 Ctrl+C 退出。Windows 也可以双击 [start.cmd](start.cmd)。两种版本共用同一个本机地址，切换前请先退出旧版。直接双击 HTML 可能会导致存储和图片目录功能不可用。

### 换成自己的图片

把 JPG、PNG、WebP 或 GIF 放到程序旁的对应文件夹，点「刷新」。也可以直接点「选图片」。

| 文件夹 | 设置位置 | 合适的图片 |
| --- | --- | --- |
| 卡片背景 | 写卡或编辑 → 我的封面 | 约 2∶1 横图 |
| 卡片背景 | 齿轮 → 外观设置 → 抽卡卡背 | 约 5∶7 竖图 |
| 系统背景 | 齿轮 → 外观设置 → 系统背景或今日页横幅 | 屏幕比例或约 3∶1 宽图 |

程序只读取两个目录第一层的图片。图片会居中裁切，保存后浏览器会保留选中图片的副本。

## 把回忆保管好

**定期点右上角齿轮 → 导出备份。** 换电脑、更换浏览器或清理网站数据前，请把导出的 JSON 另存一份。复制程序文件夹不会带走生活记录。

- 卡片、当前活动、体验记录、原图和外观保存在当前浏览器的 IndexedDB 中。应用只监听本机 `127.0.0.1:8765`，不上传记录，没有云同步和自动备份。
- 请固定使用同一个浏览器、用户配置和访问地址。`localhost`、其他端口或不同浏览器对应不同的存储空间。隐私窗口关闭、清理站点数据、[浏览器存储回收](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)或设备故障都可能导致数据丢失。
- 备份包含照片与已保存的自定义图片，**没有加密**。请勿公开分享。未选用的图片需另行保留。照片较多时，请为导入导出留出足够内存和磁盘空间。
- 在新环境中点「恢复备份」，选择可信的 JSON 并核对数量。**确认后会整体覆盖当前记录和设置**，请先导出当前内容。删卡会保留已经完成的体验，删除某篇体验记录则会移除那次记录和照片。

## 创作与分享

项目构思、核心交互机制与需求由 **tianji22** 提出。首个软件实现版本完成于 **2026 年 12 月 12 日**。代码、命名、Logo、插画、视觉设计和动画均有生成式 AI 参与。[原始需求](docs/REQUIREMENTS.md)、[产品理念](PHILOSOPHY.md)、[插画提示词](assets/illustration-prompts.md)和[版本记录](CHANGELOG.md)保留了这段创作过程。

拾日是源代码公开的非商业软件，不属于 [OSI 定义的开源软件](https://opensource.org/osd)。欢迎免费使用、学习、修改和非商业分享。

- 作者有权许可的软件代码采用 [PolyForm Noncommercial License 1.0.0](LICENSE)。分发时请保留许可文本或官方链接以及必要的版权通知。
- 文档、Logo、插画和品牌标识单独适用[创作与授权声明](COPYRIGHT.md)。分享时请注明出处。广告变现、付费销售或商业引流等超出许可范围的用途，须事先获得权利人书面许可。
- [第三方内容](THIRD_PARTY_NOTICES.md)各自的许可继续有效。作者不对抽象构思、生活方式或交互规则主张排他权。

<details>
<summary>本地测试与 Windows 打包</summary>

在项目根目录运行以下命令。只有测试需要安装依赖。

```sh
npm ci --prefix .test-tools --ignore-scripts
node .test-tools/check.cjs
```

测试使用 jsdom 和 fake-indexeddb 模拟网页及存储操作。真实浏览器的排版、图片解码与下载行为需要另外实测。

在 Windows 上运行 `node portable/build.cjs`，使用系统的 .NET Framework C# 编译器构建。输出的绿色版、ZIP 与校验文件位于 `dist/`。打包按文件清单执行，请只分发生成的 ZIP 和校验文件。

</details>

---

**当你知道自己想做什么的时候，就关掉拾日，去生活吧。**
