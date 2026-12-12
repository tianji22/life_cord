# 拾日开发计划

[查看开发日志](DEVLOG.md)

## Android 版

继续用 VS Code 维护网页版和 Windows 版共用的 HTML、CSS、JavaScript 与素材，用 Capacitor 9 生成 Android 工程，在 Android Studio 里构建 APK。优先验证真机离线使用，保留现有抽卡规则、动画和本地数据管理方式。手机上也要让「我有更想做的事」和抽卡一样容易找到。

### 2026-12-13 · 配置开发环境

沿用现有的 Node.js、npm 和 Git。使用 Android Studio 自带的 JDK 和工程自带的 Gradle Wrapper，无需单独安装 JDK 或全局 Gradle。Capacitor 依赖等建工程时再装。

- [ ] 安装 [Android Studio Windows 稳定版](https://developer.android.com/studio)，完成首次启动向导。按 [Capacitor 9 环境要求](https://capacitorjs.com/docs/getting-started/environment-setup)，选用 Android Studio 2026.1.4 或更高版本。

- [ ] 首次启动选择 Standard。打开欢迎页的 **More Actions → SDK Manager**，记下 Android SDK Location。
- [ ] 在 **SDK Platforms** 中安装 Android 17（API 37），供 [Capacitor 9 编译](https://capacitorjs.com/docs/updating/9-0)使用。手机系统可以低于编译版本。
- [ ] 在 **SDK Tools** 中确认已装 Android SDK Build-Tools 和 Android SDK Platform-Tools，建议勾选 Android SDK Command-line Tools (latest)。使用真机时可跳过模拟器，暂不需要 NDK 或 CMake。
- [ ] 如需从 VS Code 终端构建，将用户变量 `ANDROID_HOME` 指向实际 SDK 目录，`JAVA_HOME` 指向 Android Studio 安装目录下的 `jbr`。在用户 `Path` 中追加 `%ANDROID_HOME%\platform-tools`、`%JAVA_HOME%\bin`，安装命令行工具后可再加 `%ANDROID_HOME%\cmdline-tools\latest\bin`。
- [ ] 按[真机调试指南](https://developer.android.com/studio/run/device)开启手机开发者选项和 USB 调试，用数据线连接电脑，在手机上确认授权。Windows 无法识别时再检查对应厂商的 USB 驱动。

重启 VS Code，在 PowerShell 中运行以下命令。

```powershell
node --version
npm.cmd --version
java -version
adb version
adb devices
```

能看到版本号，且手机在 `adb devices` 中的状态为 `device`，就可以开始建工程。若显示 `unauthorized`，先解锁手机并确认 USB 调试授权。

### 构建与真机验证

- [ ] 安装同一主版本的 `@capacitor/core`、`@capacitor/cli` 和 `@capacitor/android`。当前 `.gitignore` 忽略根目录的 JSON 文件，建工程时为项目清单、锁文件及必要配置添加精确例外，继续排除私人备份和签名密钥。
- [ ] 将运行所需的网页文件和内置素材复制到独立目录供 Capacitor 打包，避免把仓库、个人照片和备份一起装进 APK。
- [ ] 先生成调试 APK，在真机上断网启动，验证抽卡、替代活动、记录照片、重启后读取记录和 JSON 备份恢复。用测试数据验证电脑与手机之间的迁移，两端不会自动同步。
- [ ] 检查全面屏、返回手势、相册选择和文件保存。
- [ ] 处理应用图标、启动画面、发布签名与一键打包。

## 网页版与 Windows v1.0.0 补充验证

- [ ] 在真实浏览器中复核新版「关于拾日」页面、移动端布局、图片解码和备份下载。
- [ ] 在另一台 Windows 设备上解压绿色包，验证双击启动、关闭网页后从托盘重新打开，以及从托盘退出程序。
