# 兰若寺 · 借宿一夜

[在线体验](https://irvingao-tech.github.io/Lanruo_ThreeJS/)

![兰若寺夜景](shots/opening.png)

一个以书箱、灯影和白纱讲故事的 Three.js 微缩场景。默认月夜，30 秒画面循环。背景音乐使用 sound 里的《Lanruo Shadows（纯净版）》并独立循环。打开 [故事截图](shots/story.png) 或查看 [开场](shots/opening.png)。

## 启动

使用支持 WebGL 2 的浏览器和 Node.js 22.12+，本机验证版本为 Node 24.16.0。首次安装依赖需要 npm 网络访问或本地缓存。

```sh
npm ci
npm run dev
```

访问终端打印的本地地址，默认 http://localhost:5173/ 。生产构建和本地预览可用以下命令。

```sh
npm run build
npm run preview
```

部署时将 dist 目录内容放在静态站点根路径或子目录。使用 HTTP 服务打开。中文字体及授权随构建打包，运行时无需 CDN。概念图仅供设计参考，未作为场景贴图。

## 观看

- 前檐黑猫沿瓦面往返，步态、摆尾、眨眼和转身跟随 30 秒时间轴。
- 故事模式下拖动底部进度条会暂停。第 10.6 秒叶片落水，第 12 秒风起，第 19 至 24 秒出现异常的灯影。
- 默认开启文案。关闭后，石灯点亮，第二道倒影换成殿内烛光变暗。窄屏自动隐藏文字，剧情仍由文案开关决定。
- 左键旋转、右键平移、滚轮以鼠标位置为中心缩放（最高 5 倍），任一操作都会进入自由展示。点击顶部自由展示会开始自动旋转，可通过左下角控制转速或停转。拖动接管。自由模式关闭文案，返回故事时恢复之前的选择。
- 右上角音符可控制音乐播放、进度、音量、静音和单曲循环。初始音量 40%，如浏览器拦截有声播放，首次点击页面或按键后启动。暂停画面、切换模式或复位不影响音乐。录制仅包含画面。
- 右上角切换月夜、薄暮、晨雾。设置面板可选精细或流畅。流畅模式关闭实时镜面反射和屏幕空间遮蔽，阴影从 2048 降至 1024，保留水波和灯光碎影。
- 空格暂停或播放，R 复位，H 隐藏或恢复界面。隐藏后也可点击画面或按 Esc 恢复。
- 网页录制按钮仅在点击后启用。故事模式从头开始并在循环结束时自动停止，自由展示再次点击停止。支持 MediaRecorder 的浏览器可保存静音 1920 × 1080 WebM。文字跟随故事的文案开关，操作栏不入画。实时编码可能丢帧。

## 代码

| 文件 | 内容 |
| --- | --- |
| src/main.js、camera.js | 渲染循环、正交相机、构图、OrbitControls |
| src/geometry.js、materials.js | 网格、实例合批、可复现的纹理和匾额 |
| src/architecture.js、roof.js、shrine.js | 正殿、木构、曲面歇山顶和道具 |
| src/yard.js、tree.js、patina.js、masonry.js、lotus.js | 圆台、池岸、台阶、墙体与古树 |
| src/lighting.js、finish.js | 光照、远山背景、接触阴影和高光 |
| src/timeline.js、water.js、cat.js | 周期动画、飘纱、落叶、雾、水波与倒影 |
| src/ui.js、style.css、record.js、music.js | HTML 控件、文案和画布录制 |

使用米制 Y 向上，门朝 +Z。取景采用固定正交范围，主视角偏右 16°、俯角 12°，降低视点以露出供桌和佛像。为保留树顶和操作栏余量，调整了主殿尺寸、树位及廊深。瓦片、枝叶、窗棂和石块使用实例或静态合批。室内遮光和池面反光采用时间轴控制的美术效果。帘布和枝叶为参数化形变。

## 检查记录

先执行 npm run build，再运行 npm run check。脚本以 Vite 预览构建产物，调用本机 Chrome，无需手动启动开发服务器。默认使用 Windows Chrome 安装路径，其他平台用环境变量 CHROME_PATH 指定。脚本会更新 shots 目录的成品静态图和 .check 下的测试截图。

- [主视角](shots/main.png) · [后视角](shots/rear.png) · [左侧](shots/left.png) · [右侧](shots/right.png) · [早期白盒](shots/blockout/)
- [门内供桌](shots/entry.png) · [屋檐黑猫](shots/cat.png) · [音乐控制](shots/music.png) · [墙体](shots/wall.png) · [树冠](shots/tree.png) · [石灯](shots/lamp.png) · [荷塘](shots/lotus.png)。用 node tools/check.mjs --detail 重新生成细节图，石灯图展示关闭文案的状态。
- 实测 Windows，Chrome 159.0.8154.113 无头模式，ANGLE D3D11，NVIDIA GeForce RTX 4060 Ti，1920 × 1080。精细模式短时 requestAnimationFrame 采样约 166 fps，流畅约 147 fps。该数值仅反映本机短测。
- 已验证生产构建、四面构图、隐藏界面后的首尾帧对比（允许最多 32 个通道样本偏差 1/255）、切换光照、进度拖动、手动接管、复位与 390 × 844 视口布局。构建有单个 JS 块超过 500 kB 的提示。
- 未验证移动真机、Safari、集成显卡和长时间运行表现。四面静图及交互抽查无法覆盖全部角度和逐帧穿插。




