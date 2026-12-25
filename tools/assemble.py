"""Assemble an editable, packed Blender file from the offline campus scene."""
import json
import math
import os
import sys
from pathlib import Path
import bpy
import numpy as np
from mathutils import Matrix, Vector

if not bpy.app.background:
    raise RuntimeError('Run this tool with Blender --background in a fresh process.')

stage = Path(sys.argv[sys.argv.index('--')+1]).resolve()
os.chdir(stage)
scene_data = json.loads((stage/'scene.json').read_text(encoding='utf8'))
buffer = (stage/'scene.bin').read_bytes()
assert len(buffer) == scene_data['length']
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
bpy.context.preferences.filepaths.file_preview_type = 'NONE'

# All coordinates are in metres. The web scene has Y up and Blender has Z up.
basis = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
inv = basis.transposed()
campus = bpy.context.scene
campus.name = '01 犀浦校区'
spaces = [campus, bpy.data.scenes.new('02 三教教室'), bpy.data.scenes.new('03 图书馆阅览室')]
for s in spaces:
    s['Author'] = 'SWJTU-Xipu-3D 项目作者'
    s['Title'] = '西南交通大学犀浦校区三维模型 · SWJTU-Xipu-3D'
    s['License'] = 'Original artwork © 2026 SWJTU-Xipu-3D 项目作者 · CC BY 4.0 · https://creativecommons.org/licenses/by/4.0/'
    s['Map data'] = '© OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright'
    s['Units'] = 'm · X = x, Y = −z, Z = y'
    s.unit_settings.system = 'METRIC'
    s.unit_settings.length_unit = 'METERS'
    s.world = bpy.data.worlds.new('明亮天空')
    s.world.color = (.55, .60, .59)
    s.view_settings.exposure = .55
    s.view_settings.view_transform = 'Standard'
    s.render.resolution_percentage = 100
    s.render.resolution_x, s.render.resolution_y = 1600, 1120
    s.render.filepath = '//render/'
    s.render.engine = 'BLENDER_WORKBENCH'
    s.render.image_settings.file_format = 'PNG'
    s.render.use_file_extension = True

zones = ['01 地形与桥梁','02 校门与扬华大道','03 天佑斋与南区生活区','04 鸿哲斋与北区生活区',
         '05 教学楼与三教中庭','06 图书馆与广场','07 二三教航空展区','08 机车博物园',
         '09 体育场馆','10 实验楼与综合楼','11 道路与公共空间','12 灯具与交通',
         '13 林木与绿化','14 路牌与图文','15 视角与照明']
groups = {}
def folder(scene, title):
    key = (scene, title)
    if key not in groups:
        c = bpy.data.collections.new(title)
        spaces[scene].collection.children.link(c)
        groups[key] = c
    return groups[key]

names = dict(High3='三号教学楼 · 塔楼主体', Belfry='钟亭', Motto='竢实扬华墙',
             Library='图书馆 · 弧形主体', Gym='体育馆 · 穹顶', PoolRoof='游泳馆 · 屋面',
             StudioRoof='健美操馆 · 屋面', ShuttleRoof='羽毛球馆 · 屋面',
             TableRoof='乒乓球馆 · 屋面', Grandstand='主体育场看台', Lamp='路灯',
             Seat='长椅', Bike='自行车', South='南门', Bus='校车', Engine='蒸汽机车',
             Aero='博物园 · 飞机', DF4='东风 4 型', SS1='韶山 1 型', CFC='磁浮展车',
             Sidings='博物园 · 股道', RailHall='博物园 · 展厅', WPTrain='博物园 · 车厢',
             ParkCourt='博物园 · 广场', Desk='双人课桌', lab='实验楼', small='附属建筑',
             shed='雨棚')
def classify(scene, name, kind):
    if scene:
        return ('教室' if scene == 1 else '阅览室')+' · '+('图文与窗景' if kind in ('label','view') else '建筑与家具')
    if kind == 'label':
        return zones[13]
    if kind.startswith('tree'):
        return zones[12]
    matches = [
        (7, ('二三教','二教 · 临展','航空展')),
        (8, ('博物园','4 型','1 型','机车','磁浮展车')),
        (2, ('西门','扬华','东门','南门')),
        (6, ('图书馆','广场 · 冬树','广场 · 绿篱')),
        (4, ('鸿哲斋','北区','六食堂','五食堂','四食堂')),
        (3, ('天佑斋','十栋','食堂','服务区','粟')),
        (9, ('泳馆','健美操','羽毛球','乒乓球','体育','球场','看台')),
        (5, ('教学楼','教 学 楼','三教','教学区','双创中心')),
        (10, ('实验','工程','风洞','综合','附属','雨棚','磁浮')),
        (1, ('犀湖','桥面','虹桥','沿湖')),
        (12, ('路灯','长椅','车'))]
    for no,words in matches:
        if any(w in name for w in words):
            return zones[no-1]
    return zones[10]

# A few meshes have fine variations per leaf. Limit those palettes to keep
# material slots manageable, preserving exact swatches on buildings.
swatches = {}
def swatch(r,g,b,style=0):
    key = (r,g,b,style)
    if key in swatches:
        return swatches[key]
    m = bpy.data.materials.new('材质 %02x%02x%02x · %02d'%key)
    if style==8:
        r,g,b = tuple(round(.56*v+.44*t) for v,t in zip((r,g,b),(208,206,192)))
    color = tuple((v/255/12.92 if v<=10 else ((v/255+.055)/1.055)**2.4) for v in (r,g,b))+(1.0,)
    m.diffuse_color = color
    m.roughness = .28 if style in (2,5) else .78
    m.metallic = .38 if style==2 else .02
    m.use_nodes = True
    node = m.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value = color
    node.inputs['Roughness'].default_value = m.roughness
    node.inputs['Metallic'].default_value = m.metallic
    if style==6:
        node.inputs['Emission Color'].default_value = color
        node.inputs['Emission Strength'].default_value = .65
    swatches[key] = m
    return m

pictures = {}
def image_material(i, name):
    if i in pictures:
        return pictures[i]
    spec = scene_data['textures'][i]
    start, size = spec['png']
    label = 'Xipu_%03d.png'%i
    Path(label).write_bytes(buffer[start:start+size])
    img = bpy.data.images.load(label, check_existing=False)
    assert tuple(img.size)==(spec['w'],spec['h']), label
    img.pack()
    img.filepath_raw = '//textures/'+label
    for packed in img.packed_files:
        packed.filepath = img.filepath_raw
    m = bpy.data.materials.new(name+' · %03d'%i)
    m.use_nodes = True
    m.diffuse_color = (.32,.49,.29,1) if i==scene_data['ground'] else (.45,.53,.55,1)
    nodes = m.node_tree.nodes
    tex = nodes.new('ShaderNodeTexImage')
    tex.image = img
    tex.location = (-410,300)
    tex.extension = 'EXTEND'
    nodes.active = tex
    p = nodes.get('Principled BSDF')
    m.node_tree.links.new(tex.outputs['Color'],p.inputs['Base Color'])
    if i!=scene_data['ground']:
        m.node_tree.links.new(tex.outputs['Alpha'],p.inputs['Alpha'])
    p.inputs['Roughness'].default_value = .81
    pictures[i] = m
    return m

def array(pair,typ,k):
    start, size = pair
    return np.frombuffer(buffer,dtype=typ,offset=start,count=size//np.dtype(typ).itemsize).reshape((-1,k))

def foliage(xyz, ix, rgba, number):
    # A short tapered trunk reaches the ground for either canopy aspect ratio.
    y0 = -1 - 1.49/(5.48 if number==2 else 3.56)
    sides = 7
    extra,faces = [],[]
    for j in range(sides):
        a=j*2*math.pi/sides
        for y,r in [(y0,.061),(-.54,.031)]:
            extra.append((math.cos(a)*r,y,math.sin(a)*r))
        i=len(xyz)+2*j
        k=len(xyz)+2*((j+1)%sides)
        faces.extend(((i,i+1,k),(k,i+1,k+1)))
    xyz = np.vstack((xyz,np.array(extra,dtype=np.float32)))
    ix = np.vstack((ix,np.array(faces,dtype=np.int32)))
    rgba = np.vstack((rgba,np.tile(np.array([99,74,52,3],dtype='u1'),(len(extra),1))))
    return xyz,ix,rgba

def palette(mesh, colors, indices, kind):
    rgb = colors[indices[:,0],:].copy()
    if kind.startswith('tree'):
        rgb[:,:3] = colors[indices,:3].mean(axis=1).astype('u1')
        rgb[:,:3] = (rgb[:,:3]//16)*16+8
    # Group faces by their four-byte swatch id (last byte = material class).
    keys, slots = np.unique(rgb.view('<u4').ravel(),return_inverse=True)
    if len(keys)>100:
        rgb[:,:3] = rgb[:,:3]//16*16+8
        keys, slots = np.unique(rgb.view('<u4').ravel(),return_inverse=True)
    for row in keys.view('u1').reshape(-1,4):
        mesh.materials.append(swatch(*map(int,row)))
    mesh.polygons.foreach_set('material_index',slots.astype(np.int32).ravel())

def make_mesh(spec,name):
    kind=spec['kind']
    xyz=array(spec['xyz'],'<f4',3)
    indices=array(spec['indices'],'<u4',3).astype(np.int32)
    colors=array(spec['rgba'],'u1',4) if 'rgba' in spec else None
    assert np.isfinite(xyz).all() and indices.min()>=0 and indices.max()<len(xyz),name
    if kind.startswith('tree'):
        xyz,indices,colors=foliage(xyz,indices,colors,int(kind[-1]))
    a,b,c = (xyz[indices[:,i]] for i in range(3))
    indices = indices[(np.cross(b-a,c-a)**2).sum(axis=1)>1e-19]
    assert len(indices)>0,name
    pos=xyz[:,(0,2,1)].copy()
    pos[:,1]*=-1
    center=(pos.max(axis=0)+pos.min(axis=0))/2
    mesh=bpy.data.meshes.new(name)
    mesh.vertices.add(len(pos))
    mesh.loops.add(indices.size)
    mesh.polygons.add(len(indices))
    mesh.vertices.foreach_set('co',(pos-center).astype(np.float32).ravel())
    mesh.loops.foreach_set('vertex_index',indices.ravel())
    mesh.polygons.foreach_set('loop_start',np.arange(0,indices.size,3,dtype=np.int32))
    mesh.update(calc_edges=True)
    if 'image' in spec:
        uv=array(spec['uv'],'<f4',2)
        mesh.uv_layers.new(name='UVMap').data.foreach_set('uv',uv[indices].ravel())
        mesh.materials.append(image_material(spec['image'],name))
    elif kind=='water':
        mesh.materials.append(swatch(74,157,171,5))
    elif kind=='glass':
        mesh.materials.append(swatch(112,158,174,5))
    elif colors is not None:
        palette(mesh,colors,indices,kind)
    else:
        raise ValueError('Missing color data for '+name)
    mesh.validate(clean_customdata=False)
    mesh.update()
    return mesh,Matrix.Translation(Vector(center))

def baseplate():
    boundary=scene_data['outline']
    # A right-handed top and the outward facing sides share the top rim.
    top=[(x,-z,-.003) for x,z in reversed(boundary)]
    n=len(top)
    bottom=[(x,y,-5.2) for x,y,_ in top]
    faces=[list(range(n)),list(range(2*n-1,n-1,-1))]
    for j in range(n):
        k=(j+1)%n
        faces.append([j,n+j,n+k,k])
    mesh=bpy.data.meshes.new('校区底板')
    mesh.from_pydata(top+bottom,[],faces)
    mesh.materials.append(image_material(scene_data['ground'],'校园铺地与道路'))
    mesh.materials.append(swatch(90,122,104))
    uv=mesh.uv_layers.new(name='UVMap')
    for p in mesh.polygons:
        p.material_index=0 if p.index==0 else 1
        for i in p.loop_indices:
            x,y,_=mesh.vertices[mesh.loops[i].vertex_index].co
            uv.data[i].uv=((x+135)/1800,(y+900)/1800)
    mesh.update()
    assert mesh.polygons[0].normal.z>.99
    obj=bpy.data.objects.new('校园底板 · 道路、运动场和绿地',mesh)
    folder(0,zones[0]).objects.link(obj)

baseplate()
built={}
for batch in scene_data['objects']:
    key=batch['mesh']
    spec=scene_data['meshes'][key]
    name=names.get(batch['name'],batch['name'])
    target=folder(batch['scene'],classify(batch['scene'],name,spec['kind']))
    if key not in built:
        built[key]=make_mesh(spec,name)
    mesh,shift=built[key]
    for vals in batch['matrices']:
        mat=Matrix([vals[i:i+4] for i in range(0,16,4)]).transposed()
        obj=bpy.data.objects.new(name,mesh)
        obj.matrix_world=basis @ mat @ inv @ shift
        target.objects.link(obj)
        if spec['kind'] in ('label','view'):
            obj.visible_shadow=False

def lighting(scene):
    ident=spaces.index(scene)
    group=folder(ident,zones[-1] if ident==0 else scene.name[3:]+' · 视角与照明')
    def camera(label,pos,direction,ortho=None):
        data=bpy.data.cameras.new(label)
        data.clip_start=.03 if not ortho else 1
        data.clip_end=6000
        data.lens=31
        if ortho:
            data.type='ORTHO'
            data.ortho_scale=ortho
        obj=bpy.data.objects.new(label,data)
        group.objects.link(obj)
        obj.location=pos
        obj.rotation_euler=Vector(direction).to_track_quat('-Z','Y').to_euler()
        return obj
    if ident==0:
        center=Vector((637,53,0))
        pos=Vector((-1293,-366,2188))
        scene.camera=camera('全校鸟瞰',pos,center-pos,2220)
        for title,x,z,yaw,tilt in [
            ('西门',17,-3.3,.033,.165),('天佑斋十栋',235.42,88.28,-.018,.131),
            ('图书馆正门',682.989,-181.417,3.218,.191),('三教',506.6,32.25,-.124,.31),
            ('航空展区',547.852,77.633,2.422,.08)]:
            camera('视角 · '+title,(x,-z,1.685),(math.cos(yaw),-math.sin(yaw),math.tan(tilt)))
    elif ident==1:
        scene.camera=camera('教室后排',(1.256,-4.828,1.566),(-.11,1,-.023))
    else:
        scene.camera=camera('靠窗阅览区',(.28,-1.12,1.57),(-.079,1,-.136))
    data=bpy.data.lights.new('柔光','SUN' if not ident else 'AREA')
    data.energy=2.1 if not ident else 545
    if not ident:
        data.angle=.17
    else:
        data.size=4.5
    obj=bpy.data.objects.new('阳光' if not ident else '顶灯',data)
    group.objects.link(obj)
    obj.location=(-425,492,885) if not ident else (0,0,3.39)
    if not ident:
        obj.rotation_euler=Vector((.43,-.41,-.87)).to_track_quat('-Z','Y').to_euler()

def shading(style):
    style.light='STUDIO'
    style.studio_light='paint.sl'
    style.shadow_intensity=.30
    style.color_type='TEXTURE'
    style.show_shadows=True
    style.show_cavity=False
    style.cavity_type='WORLD'
    style.curvature_ridge_factor=1.15
    style.show_object_outline=False
    style.show_backface_culling=False
    style.show_specular_highlight=False
    style.background_type='WORLD'

for space in spaces:
    lighting(space)
    shading(space.display.shading)
    space.display.light_direction=(.49,.41,.76)
    space.display.shadow_shift=.18
    space.display.matcap_ssao_distance=2
    space.display.matcap_ssao_attenuation=1.2
    space.display.matcap_ssao_samples=12
    space.display.render_aa='16'
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type!='VIEW_3D':
            continue
        view=area.spaces.active
        view.clip_end=9500
        view.clip_start=.13
        view.overlay.show_overlays=False
        view.shading.type='SOLID'
        shading(view.shading)
        region=view.region_3d
        region.view_location=Vector((637,53,0))
        region.view_rotation=campus.camera.rotation_euler.to_quaternion()
        region.view_perspective='ORTHO'
        region.view_distance=1740
bpy.context.view_layer.update()
print('Assembled:',[len(s.objects) for s in spaces],'objects,',len(built)+1,'meshes,',
      len(pictures),'packed textures,',len(swatches),'swatches')
bpy.ops.wm.save_as_mainfile(filepath=str(stage/'Xipu.blend'),compress=False,relative_remap=False)
