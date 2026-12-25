"""Read a packed campus file in a fresh Blender process; do not save it."""
import re
import sys
from pathlib import Path
import bpy
import numpy as np

if not bpy.app.background:
    raise RuntimeError('Run this tool with Blender --background in a fresh process.')

source=Path(sys.argv[sys.argv.index('--')+1]).resolve()
bpy.ops.wm.open_mainfile(filepath=str(source),load_ui=False,use_scripts=False)
assert not bpy.data.libraries and not bpy.data.texts
assert not bpy.data.movieclips and not bpy.data.sounds
assert not any(o.animation_data and o.animation_data.drivers for o in bpy.data.objects)
scenes=sorted(bpy.data.scenes,key=lambda s:s.name)
assert [s.name for s in scenes]==['01 犀浦校区','02 三教教室','03 图书馆阅览室']
main,classroom,reading=scenes
for s in scenes:
    assert s.camera and s.unit_settings.system=='METRIC'
    assert 'CC BY 4.0' in s['License'] and 'OpenStreetMap' in s['Map data']
    assert 'SWJTU-Xipu-3D' in s['Author']
    assert all(np.isfinite(np.array(o.matrix_world)).all() for o in s.objects)
assert len(main.collection.children)>=14
assert len(main.objects)>4000 and len(classroom.objects)>20 and len(reading.objects)>20
assert len(bpy.data.meshes)>500
for prefix in ('西门 · 红拱','天佑斋十栋 · 红砖门廊','图书馆正门 · 三段宽阶','二三教 · 红白喷气机','博物园 · 展厅','三号教学楼 · 塔楼主体','校园底板','犀湖与溪流'):
    match=next((o for o in main.objects if o.name.startswith(prefix)),None)
    assert match and match.type=='MESH' and len(match.data.polygons)>0,prefix
assert all(m.materials and m.vertices and m.polygons for m in bpy.data.meshes)
assert len(bpy.data.images)>180
for image in bpy.data.images:
    if image.type in ('RENDER_RESULT','COMPOSITING'):
        continue
    assert image.packed_file and image.packed_file.size>0,image.name
    assert re.fullmatch(r'//textures/Xipu_[0-9]{3,}\.png',image.filepath),image.name
    assert len(image.packed_files)==1 and image.packed_files[0].filepath==image.filepath,image.name
    assert image.packed_file.data[:8]==b'\x89PNG\r\n\x1a\n',image.name
    assert min(image.size)>0,image.name
assert any(max(im.size)>=4096 for im in bpy.data.images)
print('Validated',source.name,len(scenes),'scenes,',len(main.collection.children),'campus collections,',
      len(bpy.data.objects),'objects,',len(bpy.data.meshes),'reusable meshes,',
      len(bpy.data.images),'images,',sum(len(m.polygons) for m in bpy.data.meshes),'unique faces')
