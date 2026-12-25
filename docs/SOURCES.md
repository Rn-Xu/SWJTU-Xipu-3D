# 来源与建模边界

## 地图数据

© [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) · [校区轮廓 way 207566638](https://www.openstreetmap.org/way/207566638)

- [osm-public.json](../data/osm-public.json) 和 [osm-relations.json](../data/osm-relations.json) 为本次建模使用的公开空间数据节选。只保留生成场景所需的标签、几何和关系。
- [layout.json](../models/layout.json) 是本项目分发的派生数据库。建筑轮廓、道路、水体等已转到局部米制坐标，部分几何经过合并和修整，另外补入了用于漫游的道路、桥面、尺寸与路径。网页内嵌的相应数据和这些文件均按 ODbL 1.0 提供。可用 [plan.py](../tools/plan.py) 从节选重建。
- 二次发布含地图的网页、模型或渲染图时，保留清晰的地图署名和许可信息。若分发派生数据库或公开使用其成果，请按 ODbL 提供相应数据或变更文件。项目原作者的美术授权不改变这些数据的许可。

## 程序和美术

- [Three.js 0.160.1](https://www.npmjs.com/package/three/v/0.160.1) 随项目提供[浏览器构建](../vendor/three.min.js)和[原始 MIT 声明](../vendor/LICENSE.txt)。无需 CDN。
- 自编代码使用 [MIT](../LICENSE)。独立制作的模型、程序绘制的纹理、界面图标和文档见[模型与文档许可](../LICENSE-MODELS.md)。
- 校园名称用于标明取材地点。校名、校徽、列车及展品标识等权利归各自权利人。本项目为非官方作品，未代表学校发布。

## 实景与公开参考

这些链接记录建模时使用的参考。外部网站和照片不随项目分发，启动、重建和测试均无需访问这些页面。

| 范围 | 参考 |
| --- | --- |
| 总平面 | [校园地图](https://www.swjtu.edu.cn/xxgk/xydt.htm) · [校区平面图](https://jjgh.swjtu.edu.cn/info/1025/1861.htm) · [校园影像](https://news.swjtu.edu.cn/info/1140/75165.htm) |
| 湖岸与轴线 | [犀湖、桥梁与广场](https://news.swjtu.edu.cn/info/1020/53655.htm) · [中轴线](https://bwc.swjtu.edu.cn/info/1013/7536.htm) · [钟亭与竢实扬华墙](https://news.swjtu.edu.cn/info/8081/187356.htm) |
| 教学区 | [三教影像](https://leeds.swjtu.edu.cn/info/1032/1061.htm) · [图书馆半环形设计](https://clxy.swjtu.edu.cn/info/1117/28526.htm) |
| 宿舍与食堂 | [南北区公寓](https://bidding.swjtu.edu.cn/info/1017/41577.htm) · [六食堂](https://news.swjtu.edu.cn/info/8081/200606.htm) |
| 展陈 | [机车博物园](https://news.swjtu.edu.cn/info/1012/98075.htm) · [飞机停放场地，第 14 项](https://sj.swjtu.edu.cn/info/1005/3488.htm) |
| 南门与承唐路 | [南门](https://news.swjtu.edu.cn/info/5195/86925.htm) · [游园记录](https://xinli.swjtu.edu.cn/info/1047/12016.htm) · [返校路线](https://xyb.swjtu.edu.cn/info/1881/31822.htm) |

在 [Wikimedia Commons 上由 Kcx36 提供的公开资料](https://commons.wikimedia.org/wiki/Special:ListFiles/Kcx36)中，建模参考了新西门、天佑斋学生园区、三号教学楼、图书馆、钟亭和竢实扬华墙。原始资料适用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，不随项目分发。

西门、天佑斋十栋院落、图书馆台阶和广场、二三教间航空展区按现场特征重建。项目使用自行建模的网格和程序绘制的纹理。窗外的湖景取自模型自身。

## 精度与用途

建筑高度、出入口、展品位置及朝向为近似值。教室、阅览室、绿植、行人、交通和部分步道属于场景设计。底图是一次性快照，未与校园现状实时同步。适合浏览、学习和创作，不宜用作测绘、工程设计或现实中的路线依据。
