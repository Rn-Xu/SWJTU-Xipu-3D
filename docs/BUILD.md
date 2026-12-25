# 构建与测试

[返回首页](../README.md) · [模型分组与源码](MODELS.md) · [发布检查](PUBLISHING.md)

## 浏览和修改副本

浏览只需解压后打开根目录的 [index.html](../index.html)。页面直接使用本地脚本和内嵌的网格数据。若只有一份 HTML 文件，请把同级的 `web/` 与 `vendor/` 一起恢复。若浏览器禁用了 WebGL，请改用支持 WebGL 的浏览器。

以下命令都从项目根目录运行。重建结果写入 `build/`，不会替换随项目分发的 `models/Xipu.blend`、`models/bank.json`、`models/layout.json` 或 `web/campus.js`。重复运行会更新同名的构建产物。保存手工改动时请另取文件名。

本项目验证所用环境为 Node.js 24.19、Python 3.9、Blender 4.5 LTS 和桌面 Chrome。构建脚本使用 Node.js 与 Python 的内置模块，网格脚本使用 Blender 自带的 bpy、mathutils 和 NumPy。无需 npm、pip 或网络下载。浏览器测试和完整场景导出需要本机已有 Chrome 或 Chromium。

- 浏览器工具尝试常见安装位置，或读取 `CHROME_PATH` 指定的本机浏览器可执行文件。
- 完整场景导出工具会查找 Blender，或读取 `BLENDER_PATH`。下文 shell 示例中的 `blender` 表示 Blender 可执行文件。macOS 可将它替换为 `/Applications/Blender.app/Contents/MacOS/Blender`。
- 请用单独的 Blender 后台进程运行 Python 建模脚本。脚本需要空场景，主动拒绝在交互式 Blender 会话内运行。

## 选择重建范围

**只修改了网页、导航或三维脚本**，执行下列命令，再打开 `build/index.html`。

```sh
node tools/build.mjs
```

**修改了地图处理或 Blender 构件**，按顺序更新需要的步骤。只修改场景脚本可以跳过前两步。

```sh
python3 -B tools/plan.py
blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python tools/meshes.py
node tools/build.mjs
node tools/snapshot.mjs
```

| 步骤 | 输入 | 输出 |
| --- | --- | --- |
| 底图 | `data/` 中的公开地图节选 | `build/models/layout.json` |
| 构件 | Blender 脚本、底图 | `build/models/bank.json` |
| 网页 | `src/`、网格库、底图、界面与 Three.js | `build/index.html`、`build/web/` 及随附文件 |
| 完整模型 | 重新构建的网页实际产生的几何、变换和纹理 | `build/models/Xipu.blend` |

构建优先使用 `build/models/` 下已生成的底图和网格库，缺少时读取原版 `models/`。更换基础数据后，请按顺序重跑步骤，避免沿用旧副本。构建目录面向开发预览，发布源码请参见[发布说明](PUBLISHING.md)。

`snapshot.mjs` 自动调用网页构建，使用一次性浏览器配置和调试管道，全程拦截外部网页请求。工具将场景拆成缓冲区，转换坐标轴，打包纹理，按 Blender 文件自带的结构说明清理保存路径和文件浏览器状态，再用新进程重开模型。建议使用 64 位 Blender 4.5 LTS 导出，以保证文件格式与[元数据处理工具](../tools/portable.mjs)兼容。中间文件只存放在构建目录下的一次性子目录里。浏览器字体、显卡及 Blender 版本会影响纹理或文件字节，重建结果无需与原版二进制逐字节相同。

## 检查随项目分发的原版

```sh
python3 -B tools/release.py --check
python3 -B tools/plan.py --check
node tools/build.mjs --check
node tools/terrain.cjs
node tools/smoke.mjs
node tools/routes.mjs --all
node tools/catalog.mjs --check
node tools/snapshot.mjs --check
blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python tools/meshes.py -- --check
```

- `release.py` 核对文件清单、模型校验值、文档链接、底图字段及文件格式。它不替代人工核对作品来源和授权。
- `plan.py` 和 `meshes.py` 的检查模式使用随附原版数据。网格字节比较对 Blender 版本敏感。
- `build.mjs` 检查顶点、三角面、材料索引和网页脚本一致性。`terrain.cjs` 检查水岸、道路和桥面。
- `smoke.mjs` 测试离线加载、桌面和触屏布局、搜索、视角、步行、骑行、两处室内及定位。
- `routes.mjs` 默认检查精选地点互通及西门至所有地点的路径。加 `--all` 检查当前版本的 8,742 个有向组合，另对 10 条路线模拟实际移动。
- `snapshot.mjs --check` 验证已发布的 Blender 文件，检查场景、集合、对象、贴图和外部依赖，无需启动浏览器。

## 检查新版本与生成地点索引

先运行 `node tools/build.mjs`。下面的命令针对构建副本运行，地点索引需复核后再纳入新版本。

```sh
node tools/terrain.cjs --build
node tools/smoke.mjs --build
node tools/routes.mjs --all --build
node tools/catalog.mjs --build
```

地点索引保存到 `build/docs/PLACES.md`。要维护新的版本，请在单独的副本或分支中更新相应源文件与交付文件，并记录修改。
