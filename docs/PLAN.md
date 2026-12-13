# 拾日开发计划

[查看开发日志](DEVLOG.md)

## Android 版

继续用 VS Code 维护网页版和 Windows 版共用的 HTML、CSS、JavaScript 与素材，用 Capacitor 9 生成 Android 工程，在 Android Studio 里构建 APK。优先验证真机离线使用，保留现有抽卡规则、动画和本地数据管理方式。手机上也要让「我有更想做的事」和抽卡一样容易找到。

### 2026-12-13 · 配置开发环境

沿用现有的 Node.js、npm 和 Git。使用 Android Studio 自带的 JDK 和工程自带的 Gradle Wrapper，无需单独安装 JDK 或全局 Gradle。

- [x] 安装 [Android Studio Windows 稳定版](https://developer.android.com/studio)，完成首次启动向导。按 [Capacitor 9 环境要求](https://capacitorjs.com/docs/getting-started/environment-setup)，选用 Android Studio 2026.1.4 或更高版本。

- [x] 首次启动选择 Custom。打开欢迎页的 **More Actions → SDK Manager**，记下 Android SDK Location。
- [x] 在 **SDK Platforms** 中安装 Android 17（API 37），供 [Capacitor 9 编译](https://capacitorjs.com/docs/updating/9-0)使用。手机系统可以低于编译版本。
- [x] 在 **SDK Tools** 中确认已装 Android SDK Build-Tools 和 Android SDK Platform-Tools，建议勾选 Android SDK Command-line Tools (latest)。使用真机时可跳过模拟器，暂不需要 NDK 或 CMake。
- [x] 如需从 VS Code 终端构建，将用户变量 `ANDROID_HOME` 指向实际 SDK 目录，`JAVA_HOME` 指向 Android Studio 安装目录下的 `jbr`。在用户 `Path` 中追加 `%ANDROID_HOME%\platform-tools`、`%JAVA_HOME%\bin`，安装命令行工具后可再加 `%ANDROID_HOME%\cmdline-tools\latest\bin`。
- [x] 按[真机调试指南](https://developer.android.com/studio/run/device)开启手机开发者选项和 USB 调试，用数据线连接电脑，在手机上确认授权。Windows 无法识别时再检查对应厂商的 USB 驱动。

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

在 Windows 项目根目录首次运行 `npm.cmd ci`。每次修改网页后运行 `npm.cmd run android:debug`，同步资源并构建 `android/app/build/outputs/apk/debug/app-debug.apk`。使用 Android Studio 时，先运行 `npm.cmd run android:sync`，再打开 `android` 目录。

- [x] 安装 Capacitor 9.2.0，提交范围包含项目清单、锁文件和 Capacitor 配置，排除私人备份和签名密钥。
- [x] 按与 Windows 版共用的文件清单复制网页和内置素材，核对 APK 内的资源及权限。
- [x] 生成带小太阳图标的调试 APK，在 vivo V2309A（Android 16）安装并冷启动。APK 未申请联网权限。
- [x] 在真机 WebView 独立测试库中验证抽卡、页面重开、替代活动、带图记录和 JSON 恢复。用电脑和手机两端的测试数据验证双向迁移及图片一致性。
- [ ] 关闭手机网络后重新启动应用，检查进程重启后记录和照片能否读取。
- [ ] 实测返回手势、系统相册选图、系统文件选择器保存及重新导入备份，复核全面屏布局和启动画面。
- [ ] 配置发布签名和正式版打包。

## 网页版与 Windows v1.0.0 补充验证

- [ ] 在真实浏览器中复核新版「关于拾日」页面、移动端布局、图片解码和备份下载。
- [ ] 在另一台 Windows 设备上解压绿色包，验证双击启动、关闭网页后从托盘重新打开，以及从托盘退出程序。
