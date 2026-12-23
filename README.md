# 倭瓜来袭！

**[在线开玩](https://chenxinie.github.io/plants_vs_Zombies/)**

用五种植物守住五条防线，迎战十二种倭瓜头僵尸。点击顶部「选关」可以自由挑战全部 20 关。每关点「？」里的「本关敌人」，可以查看来袭阵容和应对办法。

第一关的水饺瓜头顶一只冒着热气的长饺子，右边还露出一截虾尾。这个非官方彩蛋的灵感来自[喜家德的一字型水饺和虾三鲜](https://www.szairport.com/szairport/zcys/202108/fb0b034f91414b39a805d8e7252ed624.shtml)。

| 关卡 | 场景 | 本章玩法 |
| --- | --- | --- |
| 01–04 | 晴日小院 | 学会积攒花蜜、分路防守，迎战快跑瓜、锅盔瓜和瓜王。 |
| 05–08 | 月夜花园 | 自然花蜜改为每 9 秒收集一次。灯笼瓜残血时会加速。 |
| 09–12 | 夏日泳池 | 水上种植自动花 25 花蜜铺荷叶。潜水瓜浮出水面后才会被直射命中。 |
| 13–16 | 晚霞屋顶 | 绕开烟囱布阵。风筝瓜越过前排，到第六列才落地。 |
| 17–20 | 雪山终章 | 霜甲瓜免疫减速。最终战共七波，两只瓜王分别从第二、四路进攻。 |

第 7 关「星夜舞会」登场的舞蹈倭瓜会在第四拍召来伴舞。第 13 关「巨人登顶」的巨人瓜背着小倭瓜，半血时会把它抛向防线。想同时遇到这两种敌人，可以直接选第 18 关「雪地舞台」。援军登场时会计入敌人总数。

查看 [20 关攻略提示](CAMPAIGN.md)。

## 在自己的电脑上玩

如果本机服务已经在运行，直接打开 **[倭瓜来袭！](http://127.0.0.1:5173/)** 即可。换一台电脑或首次运行时，按下面的步骤启动。

### 1. 准备环境和游戏文件

安装 [Node.js](https://nodejs.org/) 的 LTS 版本，安装时保留 npm。打开终端或 Windows PowerShell，运行 `node -v` 和 `npm -v` 确认两者都能显示版本号。

任选一种方式获取项目。

- **下载 ZIP**　点击仓库页面的 **Code → Download ZIP**，解压后在包含 `package.json` 的文件夹中打开终端。
- **使用 Git**　安装 Git 后，运行下面两条命令。

```sh
git clone https://github.com/ChenxiNie/plants_vs_Zombies.git
cd plants_vs_Zombies
```

### 2. 启动本机服务

在项目目录运行以下命令。游戏只使用 Node.js 内置模块，无需运行 `npm install`。

```sh
npm start
```

保持终端打开，在同一台电脑的浏览器中访问 **[http://127.0.0.1:5173/](http://127.0.0.1:5173/)**。看到草地和植物卡片后，点击「开始战斗」。

服务只监听本机地址。游戏素材都在项目里，下载完成后可以离线游玩。直接双击 `index.html` 可能会导致浏览器拦截 JavaScript 模块，请使用上面的本机网址。

### 3. 停止和再次启动

在运行服务的终端按 **Ctrl+C** 停止。下次只需回到项目目录运行 `npm start`，再打开本机网址。

## 常见问题

**提示端口被占用（EADDRINUSE）怎么办？**

先打开 [默认地址](http://127.0.0.1:5173/) 看看游戏是否已经在运行。如果端口被其他程序占用，可以改用 5174，然后访问 [http://127.0.0.1:5174/](http://127.0.0.1:5174/)。

macOS 或 Linux 终端运行

```sh
PORT=5174 npm start
```

Windows PowerShell 运行

```powershell
$env:PORT = "5174"
npm.cmd start
```

**没有打开终端，游戏却还在运行？**

如果 Linux 上曾用 `squash-garden` 这个 systemd 用户服务启动游戏，可以执行 `systemctl --user stop squash-garden` 停止它。普通的 `npm start` 启动方式不需要这一步。

**为什么换了浏览器后看不到通关记录？**

通关记录、上次选择的关卡和静音设置保存在当前浏览器的本地存储里。换浏览器、换端口或清除网站数据都会影响记录。战斗现场不存档。

## 怎么玩

- 先点植物卡，再点草地。开战前可以调整布局，用铲子移除植物退回全部花蜜。开战后有种植冷却时间，铲除不退款。
- 每 6 秒自动获得 25 花蜜，月夜花园为每 9 秒一次。蜜心花额外提供花蜜，弹弓萝卜负责攻击，冰晶花减速，刺栗卫士阻挡敌人，爆爆莓蓄力后炸伤周围九格的敌人。
- 守住全部五行，任何一只倭瓜头越过左边界都会导致失败。开战前可任意布阵，战斗中切换关卡会结束当前对局。
- 数字键 **1–5** 选植物，**6** 选铲子，右键取消选择。空格开始、暂停或继续。支持 2 倍速，切换标签页时自动暂停。

## 开发

运行 `npm test` 可执行战斗规则测试和 20 关模拟通关。静态资源使用相对路径，GitHub Pages 从 main 分支根目录部署。

- [关卡与波次](levels.js) · [战斗逻辑](battle.js) · [选关地图](campaign.js)
- [交互与音效](game.js) · [场景](scenery.js) · [行走动画](zombies.js) · [战斗绘制与掉头动画](render.js)
- [美术记录](assets/art.md) 包含角色和场景的生成提示词。

## 桌面版

在 [GitHub Releases](https://github.com/ChenxiNie/plants_vs_Zombies/releases) 下载离线版。桌面版包含全部 20 关和游戏素材，无需启动服务器。选关记录、通关标记和音效开关保存在本机，与浏览器版分开。

### macOS

DMG 面向 macOS 13 及以上的 Apple 芯片和 Intel Mac。打开 `SquashInvasion-macOS-universal.dmg`，把窗口中的应用拖入 Applications，推出磁盘映像，从「应用程序」启动。这个版本使用 ad hoc 签名，尚无 Apple Developer ID 签名和公证。如遇首次打开提示，请先核对下载来源和 SHA-256，再参阅 [Apple 的应用安全说明](https://support.apple.com/zh-cn/102445)。

在安装了 Xcode 命令行工具和 Node.js 的 Mac 上，运行 `desktop/macos/build.sh` 生成 DMG，再运行 `desktop/macos/check.sh` 挂载并验证安装包。

Linux 上也可以运行 `desktop/macos/cross/build.sh`，用 Objective-C 启动器交叉编译通用 DMG。需要 Node.js、Zig 0.14.1、Python 3、ImageMagick、rcodesign 0.29.0、hfsprogs、7-Zip 和 [libdmg-hfsplus](https://github.com/planetbeing/libdmg-hfsplus/tree/7ac55ec64c96f7800d9818ce64c79670e7f02b67) 的 hfsplus、dmg 命令。脚本会检查文件系统和解包结果。交叉编译包中的应用名为 Squash Invasion，实际启动仍需在 Mac 上验证。

### 免安装版

完整解压 `SquashInvasion-offline.zip`，双击文件夹里的 `index.html`。请保留同目录下的样式表和 assets 文件夹。自己打包时，安装 Node.js、zip 和 unzip 后运行 `desktop/portable.sh`。

### Linux

下载 `SquashInvasion-linux-x86_64.flatpak`，用支持 Flatpak 的软件中心打开。也可以在下载目录执行以下命令。第一次安装可能需要从 Flathub 下载 GNOME 50 运行时，安装后可以离线游玩。游戏本身尚未提交到 Flathub。

```sh
flatpak install --user ./SquashInvasion-linux-x86_64.flatpak
flatpak run io.github.chenxinie.plants_vs_Zombies
```

如需自己打包，请准备 Node.js、Flatpak、flatpak-builder、ImageMagick、desktop-file-utils、appstream 和 appstream-compose。在已配置 Flathub 软件源的电脑上运行以下命令。

```sh
flatpak install flathub org.gnome.Platform//50
desktop/flatpak/build.sh
```

生成的安装包位于 `dist/`。安装后可运行 `flatpak run io.github.chenxinie.plants_vs_Zombies --smoke-test`，测试会使用临时存档。打包清单读取本地构建目录，仅用于制作独立安装包。

## 许可证

代码和原创美术素材均采用 [MIT 许可证](LICENSE)。第三方名称和商标归各自权利人所有。

Linux 包含 Noto Sans CJK SC Bold 的游戏用字子集，遵循 [SIL Open Font License 1.1](desktop/flatpak/OFL.txt)。如更改了中文文案，可在装有 fonts-noto-cjk 和 FontTools 的系统上运行 `desktop/flatpak/subset.sh` 更新字形。
