# 西南交通大学犀浦校区三维模型

**SWJTU-Xipu-3D** · 一个可离线漫游、也可以在 Blender 中编辑的非官方校园模型。  
原作者 **SWJTU-Xipu-3D 项目作者** · [程序 MIT](LICENSE) · [原创模型及文档 CC BY 4.0](LICENSE-MODELS.md) · [地图 ODbL 1.0](docs/SOURCES.md)

![西南交通大学犀浦校区鸟瞰，标有犀湖、教学区、生活区及主要校门](docs/images/atlas.jpg)

| ![西门红拱与银杏大道](docs/images/gate.jpg) | ![从广场看图书馆正门与宽阶](docs/images/library.jpg) |
| :---: | :---: |
| **西门** · 红拱与银杏大道 | **图书馆** · 正门与广场 |
| ![天佑斋十栋的红砖门廊与停放的电动车](docs/images/residence.jpg) | ![二教和三教之间的红白色 510 号展机](docs/images/aircraft.jpg) |
| **天佑斋十栋** · 宿舍门廊 | **二三教飞机展区** · 510 号展机 |

以上五张图均来自项目的实时三维导览。打开 [index.html](index.html)，即可从鸟瞰切换到地面漫游。

## 从这里开始

下载并完整解压项目，保留文件夹结构。在 GitHub 上浏览源码时，先下载项目，再在本地打开。

| 想做什么 | 打开哪里 |
| --- | --- |
| 看整座校园 | 双击 [index.html](index.html)。使用支持 WebGL 的浏览器，无需启动服务器或安装依赖。 |
| 进楼、看展机、沿湖走 | 搜索地点后选「到此漫游」。选「自动前往」可从当前位置出发，首次从西门出发。 |
| 编辑模型 | 用 Blender 打开 [models/Xipu.blend](models/Xipu.blend)，先另存为自己的副本。推荐 Blender 4.5 LTS。 |
| 找某一栋楼 | 查看 [94 处地点与坐标](docs/PLACES.md) 和[模型分组](docs/MODELS.md)。 |
| 改网页或重建场景 | 阅读[构建与测试](docs/BUILD.md)。重建结果写入 `build/`。 |
| 二创、三创和再发布 | 复制[署名示例](LICENSE-MODELS.md)，补充修改说明并保留对应许可。 |

## 推荐路线

| 路线 | 从哪里开始 | 可以看到什么 |
| --- | --- | --- |
| 西门 → 银杏大道 → 天佑斋十栋 | `#walk/west` | 西门红拱、行廊、宿舍院落和门廊。自动前往十栋时，可在银杏大道和三食堂两条路线之间切换。 |
| 犀湖西岸 → 图书馆 → 阅览室 | `#walk/shore` | 先沿湖看图书馆弧形立面，再从正门登上宽阶，在门廊进入阅览室。 |
| 二三教飞机展区 → 三教中庭 | `#walk/plane` | 红白色 510 号展机与螺旋桨飞机、塔楼、中庭和可进入的教室。 |
| 七教对面园门 → 机车博物园月台 | `#walk/train/1` | 站房、股道、蒸汽机车、韶山 1 型与磁浮展车。 |

### 操作

- **鸟瞰**　拖动旋转，右键或按住 Shift 拖动平移，滚轮缩放。手机可双指缩放、平移。点击标注或列表中的地点查看详情。
- **漫游**　WASD 移动，Shift 加速，拖动环顾，V 切换骑行，空格停止自动前往。手机使用左下角摇杆。
- **室内**　在图书馆切到「门廊」，或在三教选择「中庭」，按 E 或点进出按钮。两处室内场景都可以走动。
- **定位**　按 `/` 搜索，M 切换视角，Home 回到全校鸟瞰。地址栏可用 `index.html#walk/plane` 直达飞机展区，或用 `index.html#map/lib` 查看图书馆位置。

## 模型范围

底图包含 110 个建筑轮廓、358 段道路和步道、17 处桥面、2 组水体。网页提供 24 个精选地点、94 个可搜索地点、108 个地面视角。地点还包括桥梁、广场和展区，数量与建筑轮廓不同。

Blender 文件有全校、三教教室、图书馆阅览室三个场景。全校按 15 个集合组织，材质贴图已打包。网页版另外提供实时水面、植被、交通、骑行和寻路。室内仅制作了两处示意空间，其余建筑以外观为主。比例和布局经过简化，不用于现实导航、测绘或工程设计。

## 使用与署名

欢迎另做副本、修改、分享和商用，无需逐次征求许可。分享模型改作时请保留原作署名、许可链接及既有修改记录，并说明你做了哪些修改。使用程序及地图数据时还需保留各自的声明。

> 《西南交通大学犀浦校区三维模型》（SWJTU-Xipu-3D）© 2026 SWJTU-Xipu-3D 项目作者，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用。地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。

[完整许可范围](LICENSE-MODELS.md) · [数据、参考与 Three.js 说明](docs/SOURCES.md) · [原版校验和发布说明](docs/PUBLISHING.md)

## English

An unofficial, editable 3D model of Southwest Jiaotong University’s Xipu campus. Extract the whole repository and open `index.html` in a WebGL-capable browser, or open `models/Xipu.blend` in Blender 4.5 LTS. The included navigation is for the virtual campus. Original software is available under MIT. Original art and documentation are licensed under CC BY 4.0. Credit **SWJTU-Xipu-3D 项目作者** and indicate changes. Map data © OpenStreetMap contributors, ODbL 1.0. See [attribution](LICENSE-MODELS.md) and [sources](docs/SOURCES.md).
