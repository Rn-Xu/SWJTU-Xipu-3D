"""Build reusable landmark meshes and the binary geometry bank.
Run from the campus directory using Blender in background factory mode.
Local axes for the modelling functions: right, up, towards the street.
"""
import bpy, bmesh
import os, sys, math, json, base64, struct, zlib, random, re
from pathlib import Path
from math import sin, cos, pi, sqrt, hypot, atan2
from mathutils import Vector
if not bpy.app.background:
    raise RuntimeError('Run this tool with Blender --background in a fresh process.')

root=Path(__file__).resolve().parents[1]
layout=root/'build'/'models'/'layout.json'
if '--check' in sys.argv or not layout.exists(): layout=root/'models'/'layout.json'
plan=json.loads(layout.read_text(encoding='utf8'))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.world=bpy.data.worlds.new('冬日黄昏')
scene.world.color=(0.18,0.24,0.38)
def collection(name):
    c=bpy.data.collections.new(name);scene.collection.children.link(c);return c
hero=collection("01 · 地标建筑与展陈")
details=collection("02 · 交大街景构件")
materials={}
# Each material has a small physical category for the runtime shader.
def mat(name):
    if name not in materials:
        c=name[:6];m=bpy.data.materials.new(name)
        m.diffuse_color=tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
        m.roughness=.29 if name.endswith(('m','g')) else .77
        m.metallic=.65 if name.endswith('m') else 0
        materials[name]=m
    return materials[name]
def start():
    global vtx,faces,tones
    vtx=[];faces=[];tones=[]
def poly(indices,color):
    faces.append(indices);tones.append(color)
def add(ps):
    base=len(vtx);vtx.extend((x,-d,y) for x,y,d in ps);return base
def face(ps,c):
    a=add(ps);poly(tuple(range(a,a+len(ps))),c)
def box(x,y,z,w,h,d,col):
    a=add([(x+i*w*.5,y+j*h*.5,z+k*d*.5) for i,j,k in
           [(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1),(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1)]])
    for f in [(0,1,2,3),(5,4,7,6),(1,5,6,2),(4,0,3,7),(3,2,6,7),(4,5,1,0)]:poly(tuple(a+i for i in f),col)
def tube(a,b,r,color,n=8,r2=None,cap=True):
    p=Vector(a);q=Vector(b);axis=(q-p).normalized()
    m=axis.orthogonal().normalized();u=axis.cross(m)
    if r2 is None:r2=r
    pts=[]
    for v,k in [(p,r),(q,r2)]:
        for j in range(n):
            t=j*pi*2/n;pts.append(v+k*cos(t)*m+k*sin(t)*u)
    base=add(pts)
    for j in range(n):
        a=base+j;b=base+(j+1)%n;poly((a,b,b+n,a+n),color)
    if cap:
        poly(tuple(base+j for j in reversed(range(n))),color);poly(tuple(base+n+j for j in range(n)),color)
def lathe(x,y,d,profile,c,n=16):
    for (a,b),(u,w) in zip(profile,profile[1:]):
        tube((x,y+a,d),(x,y+u,d),b,c,n,w,False)
def arc(cx,cy,z,r,thick,depth,a,b,c,count):
    for i in range(count):
        t=a+(b-a)*i/count;t2=a+(b-a)*(i+1)/count
        k=add([(cx+cos(u)*q,cy+sin(u)*q,z+p) for p in [depth/2,-depth/2] for u,q in [(t,r),(t,r+thick),(t2,r+thick),(t2,r)]])
        for f in [(0,1,2,3),(4,7,6,5),(0,3,7,4),(2,1,5,6),(0,4,5,1),(3,2,6,7)]:poly(tuple(k+j for j in f),c)
bank={};assets={}
def finish(name,coll=details,loc=(0,0),turn=0,pack=True,bevel=0):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vtx,[],faces);mesh.update()
    colors=list(dict.fromkeys(tones))
    idx={key:i for i,key in enumerate(colors)}
    for color in colors:mesh.materials.append(mat(color))
    mesh.polygons.foreach_set("material_index",[idx[c] for c in tones])
    obj=bpy.data.objects.new(name,mesh);coll.objects.link(obj)
    obj.location=(loc[0],-loc[1],0);obj.rotation_euler.z=turn
    if not pack:return obj
    assets[name]=obj
    if bevel:
        mod=obj.modifiers.new('石材倒角','BEVEL')
        mod.width=bevel;mod.segments=2;mod.limit_method='ANGLE'
    deps=bpy.context.evaluated_depsgraph_get()
    eo=obj.evaluated_get(deps);m=eo.to_mesh();m.calc_loop_triangles()
    n=len(m.vertices)
    assert n<65535
    # Quantized local millimetres (2mm step). Blender Z becomes Three.js Y.
    scale=500 if max(abs(x) for v in m.vertices for x in v.co)<65 else 200
    blob=bytearray()
    for v in m.vertices:
        a,b,c=v.co
        blob.extend(struct.pack('<hhh',round(a*scale),round(c*scale),round(-b*scale)))
    for tri in m.loop_triangles:blob.extend(struct.pack('<HHHB',*tri.vertices,tri.material_index))
    bank[name]=[n,len(m.loop_triangles),scale,colors,base64.b64encode(zlib.compress(blob,9)).decode('ascii')]
    eo.to_mesh_clear()
    return obj
def instance(name,x,z,turn=0):
    obj=assets[name].copy();details.objects.link(obj);obj.location=(x,-z,0);obj.rotation_euler.z=turn
    return obj
slate='344454m';ink='1b2734m';edge='172431m';steel='687782m';cream='e2c6a1s';sand='c4a27cs';buff='97745bs'
light='ffe3ace';gold='dca859m';brown='693e30w';stone='958c85s';copper='a66238m';brick='944b3cb';glass='45738eg';lamp='ffd482e';tile='363e4eb';panel='533832s';red='b53737';black='191925'
# No. 3. Local u follows the long facade of the podium from north to
# south. d is positive towards the lake. Both wings retain the OSM returns.
def teaching_three():
    start()
    px,pz,rot=553.79,25.985,-pi/2+.132
    def local(x,z):
        return (cos(rot)*(x-px)-sin(rot)*(z-pz),sin(rot)*(x-px)+cos(rot)*(z-pz))
    data=next(b for b in plan['buildings'] if b['n']=='3号教学楼')
    shell=[[local(*p) for p in ring] for ring in [data['p']]+data['holes']]
    warm='ad745fa';shade='855347a';edge='c08b72a';seal='32373cm'
    window='345872g';bronze='5f4740m';sand='d6c1a4s'
    h=21.84
    # The glazing is set back from the outer face. Build continuous returns
    # on the edges of the reveals, retaining the genuine depth in oblique views.
    light_rng=random.Random(3317)
    def wall(a,b,normal,base,step,count,cols,depth,cap=1.3,blank=0,close=False):
        x,z=a;dx=b[0]-x;dz=b[1]-z;length=hypot(dx,dz);dx/=length;dz/=length
        def pt(u,y,v):return (x+dx*u+normal*dz*v,y,z+dz*u-normal*dx*v)
        def rect(u,v,y,t,off,col):
            face([pt(u,y,off),pt(v,y,off),pt(v,t,off),pt(u,t,off)],col)
        def band(u,v,y,t,col,d=depth):
            rect(u,v,y,t,d,col)
            for k in (u,v):face([pt(k,y,-.06),pt(k,y,d),pt(k,t,d),pt(k,t,-.06)],shade)
            for j in (y,t):face([pt(u,j,-.06),pt(v,j,-.06),pt(v,j,d),pt(u,j,d)],shade if j==y else edge)
        roof=base+step*count
        if cols<1:
            band(0,length,base,roof+cap,warm)
            return
        rect(0,length,base,roof+.01,-.055,seal)
        pitch=(length-blank-.5)/cols
        rib=min(.57,pitch*.272)
        if blank:band(0,blank+.25,base,roof+cap,warm)
        for i in range(cols+1):
            centre=blank+.25+i*pitch
            band(max(0,centre-rib*.5),min(length,centre+rib*.5),base,roof,warm)
        for j in range(count):
            y=base+j*step
            band(blank,length,y,y+step*.196,warm)
            for i in range(cols):
                u=blank+.25+i*pitch+rib*.5;v=u+pitch-rib
                color=light_rng.choice(['3e5869g',window,'254764g','1e364eg','324456g'])
                if light_rng.random()<(.057 if count>6 else .114):color='d19251g'
                rect(u+.055,v-.055,y+step*.21,y+step-.069,.003,color)
                rect(u+.03,v-.03,y+step*.728,y+step*.751,.033,seal)
                if close:
                    rect(u+.499*(v-u),u+.499*(v-u)+.057,y+step*.21,y+step,.038,seal)
                    rect(u+.052,v-.052,y+step*.295,y+step*.309,.043,bronze)
                    # metal lip above the drained lower reveal
                    face([pt(u,y+step*.207,0),pt(u,y+step*.207,depth),pt(v,y+step*.207,depth),pt(v,y+step*.207,0)],bronze)
        band(blank,length,roof,roof+cap,warm)
        rect(0,length,roof+cap-.1,roof+cap+.016,depth+.021,bronze)
    from mathutils.geometry import tessellate_polygon
    polys=[[Vector((x,-z,0)) for x,z in p] for p in shell]
    verts=[v for poly in polys for v in poly]
    for tri in tessellate_polygon(polys):
        face([(verts[i].x,h+.4,-verts[i].y) for i in tri],'625951r')
    for j,p in enumerate(shell):
        sign=1 if sum(a*v-b*u for (a,b),(u,v) in zip(p,p[1:]+p[:1]))>0 else -1
        if j:sign=-sign
        for i,(a,b) in enumerate(zip(p,p[1:]+p[:1])):
            # The middle elevation is transparent into the actual atrium.
            if (not j and i==13) or (j and i==3):continue
            l=hypot(a[0]-b[0],a[1]-b[1])
            n=round((l-1)/2.65) if l>7 else 0
            blank=0
            if not j:
                if i==10:
                    # Orient the blind corner from the lake end of this return.
                    wall(b,a,-sign,-.22,4.21,5,24,.67,1.64,12.6,True);continue
                if i==11:n=9
                if i==15:n=11
                if i in (12,14):n=16
            wall(a,b,sign,-.22,4.21,5,n,.67 if not j else .4,1.64,blank,not j and 10<=i<=16)
    # One continuous sixth-floor ribbon between the two grids.
    ux,uz,w,d=31.42,14.27,26.99,58.44
    box(ux,23.641,uz,w-.67,2.678,d-.69,'24445bg')
    box(ux,22.63,uz,w+.48,.61,d+.6,warm)
    box(ux,24.897,uz,w+.94,.325,d+1.12,bronze)
    for s in (-1,1):
        for i in range(33):box(ux+s*(w*.5-.33),23.774,uz+(i-16)*1.76,.14,1.822,.078,seal)
        for i in range(15):box(ux+(i-7)*1.81,23.774,uz+s*(d*.5-.34),.078,1.822,.14,seal)
    p=[(ux+s*w*.5,uz+t*d*.5) for s,t in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    for i,(a,b) in enumerate(zip(p,p[1:]+p[:1])):
        wall(a,b,1,25.06,3.785,11,11 if i%2==0 else 27,.61,1.945)
    box(ux,68.61,uz,w+1.39,.214,d+1.397,bronze)
    box(ux,68.85,uz-4,9.11,.419,17.66,'867f7as')
    # Recessed glazed entrance, stainless mullions and a shallow cantilever.
    for i in range(21):
        x=-16.82+1.682*i
        y=13.53 if 9<=i<=11 else 11.61
        height=17.98 if 9<=i<=11 else 21.82
        box(x,y,.54,.131,height,.448,'526674m')
        box(x,y-.06,.79,.054,height+.115,.066,'b6bdbcm')
        if i in [0,5,15,20]:box(x,10.959,-.021,.268,22.26,.762,'859295m')
    for i in range(10):box(0,4.344+1.999*i,.615,33.74,.077,.313,'62747dm')
    for s in [-1,1]:
        box(s*2.158,2.18,1.03,.162,4.433,.904,bronze)
        for i in range(5):
            x=s*(3.52+2.857*i)
            box(x,1.992,.776,2.774,3.99,.115,'445964g')
            box(x,2.934,.891,2.829,.094,.109,'ada090m')
            box(x,.254,.918,2.839,.361,.101,bronze)
            tube((x,1.026,.937),(x,1.889,.937),.047,steel,6)
        box(9.926*s,2.41,-6.086,.89,5.133,.856,sand)
    box(0,4.411,1.637,31.94,.357,4.137,'52626bm')
    box(0,4.44,3.743,32.219,.458,.25,'a8b1b3m')
    for j in range(-6,7):box(j*2.41,4.215,2.968,1.17,.057,.317,light)
    for j in range(5):
        box(0,.061+.122*j,2.482-.289*j,30.36,.133,5.65-.587*j,'c4b6a5s')
    # Balcony promenades all around the five-storey daylit well.
    box(0,.211,-5.44,33.53,.791,11.72,sand)
    box(0,.185,-37.3,33.223,.93,55.6,'c7bcb0s')
    for j in range(1,5):
        y=.63+j*4.21
        for s in (-1,1):
            x=14.82*s
            box(x,y,-27.11,3.526,.469,54.611,'cec1b1s')
            box(x-s*1.786,y+.85,-27.11,.104,1.283,54.33,'a8b8bbm')
            box(x-s*1.897,y+1.536,-27.11,.129,.083,54.33,steel)
            for i in range(19):box(x-s*1.92,y+.86,-1.54-i*2.836,.096,1.287,.112,steel)
        for z in [-8.16,-50.95]:
            box(0,y,z,29.61,.489,3.83,'dbd6ces')
            for s in [-1,1]:
                box(0,y+.968,z+1.901*s,29.61,1.339,.068,'7d939cm')
                box(0,y+1.57,z+1.901*s,29.61,.102,.147,steel)
            for i in range(-5,6):box(i*2.71,y-.25,z,1.452,.058,.29,light)
    # Stepped landings and bronze screen walls at either end of the
    # gallery. Use broad planar cladding, with each flight returning on
    # the next level. The central pedestrian axis stays clear.
    for j in range(4):
        y=.647+j*4.21
        for s in [-1,1]:
            a,b=(15.68,8.33) if j%2==0 else (8.33,15.68)
            dz=-21.6
            for i in range(26):
                u=(a+(i+.5)/26*(b-a))*s
                box(u,y+.162+i*.162,dz,.304,.194,3.074,'b79778s')
            for w in [-1.5,1.5]:
                for off in [-.012,.204]:
                    face([(xx,yy,dz+w+off) for xx,yy in [(a*s,y-.116),(b*s,y+4.094),(b*s,y+5.259),(a*s,y+1.049)]],'985635a')
                tube((a*s,y+1.049,dz+w+.197),(b*s,y+5.259,dz+w+.197),.062,'dee1d9m',7)
                for k in range(12):
                    t=k/12;u=(a+(b-a)*t)*s
                    box(u,y+4.21*t+.51,dz+w+.223,.023,1.273,.026,'734632m')
            for w in [a,b]:
                ly=y if w==a else y+4.21
                box(w*s,ly-.12,dz-1.881,2.627,.236,6.926,'87432da')
                box(w*s,ly+.54,dz+1.681,2.677,1.273,.296,'985635a')
                box(w*s,ly+1.157,dz+1.667,2.733,.051,.339,'bf8656m')
                for dh in [-1.21,1.21]:box((w+dh)*s,ly+.363,dz-1.83,.139,1.475,6.74,'985635a')
    for j in range(1,5):
        y=.63+j*4.21
        for s in [-1,1]:
            box(12.94*s,y+.377,-30.61,.223,.853,38.44,'e3ded5s')
            box(12.77*s,y+.801,-30.61,.157,.088,38.44,seal)
            for k in range(20):
                box(12.794*s,y+1.176,-12.6-k*1.832,.034,.833,.032,seal)
        box(0,y+.229,-38.4,27.9,1.061,3.294,'eee8e2s')
        box(0,y-.198,-36.73,27.91,.107,.199,seal)
        box(0,y+.692,-36.73,27.91,.119,.199,seal)
        box(0,y+1.648,-36.73,27.91,.086,.134,steel)
        for k in range(-9,10):
            box(k*1.448,y+1.169,-36.735,.045,.949,.088,steel)
            if j==1:
                tube((k*1.448,y-.515,-37.211),(k*1.448,y-.515,-36.651),.177,steel,12)
                tube((k*1.448,y-.515,-36.651),(k*1.448,y-.515,-36.621),.134,ink,12)
        for k in range(-5,6):
            box(k*2.75,y+2.316,-43.65,2.68,3.577,.271,'3c5860g')
            box(k*2.75,y+3.308,-43.445,2.728,.109,.19,steel)
            box(k*2.75+1.318,y+2.397,-43.399,.153,3.77,.169,'b0c0bcm')
    # Low timber stage and broad centre screen below the first gallery.
    box(0,.739,-37.812,16.93,.246,4.18,'a89e8fs')
    box(0,2.552,-37.032,16.302,3.684,.468,'514135w')
    box(0,2.74,-36.785,15.862,2.682,.088,'bf9984w')
    box(0,1.183,-36.711,16.26,.613,.22,'dfd6cas')
    for k in range(-9,10):
        x=k*.864
        box(x,1.188,-36.594,.016,.613,.025,'7d7f7bm')
        if k%4==0:box(x,1.211,-36.552,.528,.114,.05,'494746m')
        if abs(k)<=8:box(x,2.811,-36.725,.017,2.555,.02,'99765bw')
    for s in [-1,1]:
        box(s*8.037,2.56,-36.594,.323,3.605,.422,'524639m')
        box(s*10.692,4.236,-37.146,5.194,.234,.32,'624432w')
        for k in range(46):
            box(s*(8.13+.113*k),4.212,-36.959,.046,.29,.148,'836243w')
    box(0,4.202,-36.614,16.437,.146,.459,'463f38m')
    for i in range(14):
        box((i-6.5)*2.571,22.33,-31.9,.18,.434,65.22,'516573m')
        if i%3==0:box((i-6.5)*2.571,22.147,-31.9,.365,.847,65.22,'203847m')
        if i in (2,5,8,11):
            for z in (-14.04,-21.06,-28.08,-35.1):
                u=(i-6.5)*2.571
                tube((u,22.18,z),(u,20.653,z),.031,seal,5)
                tube((u,20.75,z),(u,20.507,z),.118,'44525bm',10,.308)
                tube((u,20.51,z),(u,20.474,z),.261,light,10)
    for i in range(28):box(0,22.33,-i*2.34,33.77,.315,.183,'687d86m')
    finish('High3',hero,(px,pz),rot)
teaching_three()

# The old campus clock bell, in the round clearing near the north lakeside.
start()
bronze='8c6539m';patina='496057m';dark='263038m';oxide='48484am';pale='cec3b7s'
for i in range(5):
    box(0,.079+i*.151,0,8.96-i*.625,.157,8.96-i*.625,pale if i%2 else 'b3a89cs')
for sx in [-1,1]:
    for sz in [-1,1]:
        u=2.118*sx;v=2.118*sz
        for y,w,h,c in [(.863,1.248,.238,'716f6ds'),(1.055,1.075,.163,'393c42m'),(1.36,.988,.455,oxide),(1.675,1.076,.179,dark),(1.784,.858,.097,bronze),(5.48,.93,.13,bronze),(5.671,1.031,.26,dark)]:
            box(u,y,v,w,h,w,c)
        tube((u,1.81,v),(u,5.45,v),.453,dark,8,.371)
        for j in range(8):
            a=2*pi*j/8
            tube((u+.459*cos(a),1.814,v+.459*sin(a)),(u+.372*cos(a),5.482,v+.372*sin(a)),.029,oxide,5)
for axis in range(2):
    for si in [-1,1]:
        for j in range(28):
            def archpos(i,s,top=False):
                a=pi*i/28
                coord=si*2.118+s*.412
                x=1.872*cos(a)
                y=6.375 if top else 4.79+1.376*sin(a)
                return (coord,y,x) if axis else (x,y,coord)
            for k in [-1,1]:
                face([archpos(j,k),archpos(j+1,k),archpos(j+1,k,True),archpos(j,k,True)],oxide)
                a,b=archpos(j,k),archpos(j+1,k)
                tube(a,b,.066,dark,5)
            face([archpos(j,1),archpos(j+1,1),archpos(j+1,-1),archpos(j,-1)],dark)
        c=[0,6.24,si*2.558]
        if axis:c.reverse()
        box(*c,*((.255,.768,1.22) if axis else (1.22,.768,.255)),dark)
for y,w,h,col in [(6.413,5.65,.165,dark),(6.567,6.034,.169,oxide),(6.721,6.297,.141,dark),(6.833,6.495,.112,oxide),(6.939,5.317,.111,dark),(7.028,4.838,.091,oxide),(7.134,3.917,.132,dark)]:
    box(0,y,0,w,h,w,col)
tube((0,4.83,0),(0,6.41,0),.159,dark,12)
# Turned bell body with a flared lip, shoulder, bands, studded bosses and a hanging loop.
lathe(0,0,0,[(1.931,1.286),(2.09,1.267),(2.16,1.175),(2.37,1.088),(3,.954),(4.164,.851),(4.44,.788),(4.529,.586),(4.601,.238)],bronze,48)
lathe(0,0,0,[(1.916,1.308),(1.98,1.348),(2.012,1.306),(2.074,1.321)],patina,48)
for y,r in [(2.29,1.138),(2.421,1.1),(2.92,.998),(3.067,.979),(3.994,.893),(4.184,.877),(4.351,.85)]:tube((0,y,0),(0,y+.037,0),r,'b99858m',40)
for j in range(24):
    a=j*2*pi/24
    for k in range(4):
        y=3.27+.177*k;r=.939-.019*k
        tube((r*cos(a),y,r*sin(a)),((r+.03)*cos(a),y,(r+.03)*sin(a)),.036,patina,6)
    if j%3==0:
        tube((.806*cos(a),4.42,.806*sin(a)),(1.173*cos(a),2.183,1.173*sin(a)),.026,patina,6)
arc(0,4.62,0,.349,.104,.205,0,pi,bronze,16)
finish('Belfry',hero,(593.75,-627.72),.127)


# Angled stone inscription panel, glazed side markers, carved silhouettes and planter.
start()
pink='d5b197s';warm='e4c7aas';taupe='af876cs';sides='aa8065s'
outline=[(-7.43,.36),(-6.54,4.091),(-.239,4.625),(-.196,4.297),(.196,4.297),(.239,4.625),(6.54,4.091),(7.43,.36)]
for a,b in zip(outline,outline[1:]+outline[:1]):
    face([(*a,.536),(*b,.536),(*b,-.536),(*a,-.536)],sides)
for s in [-1,1]:
    face([(*p,s*.536) for p in outline],pink)
    box(0,2.09,s*.564,5.976,1.602,.068,'443f40m')
    for i in [-1,1]:
        box(0,2.09+.818*i,s*.585,6.061,.052,.078,warm)
        box(3.026*i,2.09,s*.585,.061,1.661,.078,warm)
    tube((0,3.849,s*.541),(0,3.849,s*.666),.684,'244045m',40)
    tube((0,3.849,s*.676),(0,3.849,s*.689),.638,'628283m',40)
    tube((0,3.849,s*.698),(0,3.849,s*.708),.536,'234146m',40)
    for i in range(23):
        a=i*pi*2/23
        tube((.58*cos(a),3.849+.58*sin(a),s*.687),(.58*cos(a),3.849+.58*sin(a),s*.713),.017,'bccac2m',5)
    for x0 in [-1,1]:
        x=8.466*x0
        box(x,1.869,0,2.904,2.962,.117,'589597g')
        for a in (-1,1):
            box(x+a*1.422,1.85,0,.058,2.984,.133,'cfd7c9m')
            box(x,1.85+a*1.446,0,2.92,.06,.143,'cbd2b5m')
            box(x+a*1.14,1.86,0,.05,2.923,.188,'8a8776m')
            for y in [1.19,2.526]:
                tube((x+a*1.177,y,0),(x+a*1.177,y,s*.144),.106,'5c7470m',10)
        box(x,1.811,s*.078,1.92,2.382,.056,'547770m')
        for i in range(18):box(x,2.678-.085*i,s*.116,1.179 if i%6==0 else 1.561,.022,.02,'788f80s')
    for j in range(6):box(0,.639+j*.613,s*.543,13.69-j*.219,.013,.011,taupe)
    for j in range(-3,4):box(1.81*j,2.2,s*.548,.014,3.65,.008,taupe)
# Sheltered arch and terraced building, stylised shallow bas-relief.
arc(-5.44,1.74,.589,.47,.123,.099,0,pi,warm,24)
for a in (-1,1):box(-5.44+.534*a,1.214,.585,.128,1.102,.117,warm)
for i in range(3):box(-5.44,2.409+i*.11,.585,1.369-i*.109,.091,.124,warm)
for a in (-1,1):
    box(4.561+.468*a,2.011,.577,.128,2.064,.071,warm)
    tube((4.561,2.88,.617),(4.561+.571*a,3.221,.617),.046,warm)
for j in range(10):
    for k in range(4):box(4.561+(k-1.5)*.2,1.56+.125*j,.596,.124,.075,.04,taupe)
for s in [-1,1]:
    box(2.279*s,3.37,.566,.16,.844,.075,warm)
    box(3.332*s,3.004,.566,.168,1.476,.073,warm)
    for j in range(3):box(2.81*s,3.633+.111*j,.574,1.677+.072*j,.079,.083,warm)
for j in range(38):box((j-18.5)*.289,.918,.57,.247,.085+.123*sin(j*.6)**2,.081,warm)
box(0,.18,0,21.7,.361,2.448,'897e78s')
box(0,.099,1.216,22.23,.199,1.48,'dbcdc0s')
box(0,.213,1.172,22.149,.031,1.312,'46332bf')
for j in range(224):
    x=(j%56-27.5)*.382;z=.875+.249*(j//56)
    h=.334+.161*sin(j*34)**2+.205*cos(x*2.94)
    tube((x,.21,z),(x,.215+h,z+.029),.158,'453328f',5,.193)
    tube((x,.18+h,z+.029),(x+.042,h+.358,z-.018),.231,['8e2130f','7e282bf','b2353df','6a1828f'][(j*3+j//5)%4],6,.13)
finish('Motto',hero,(726.36,415.03),pi+.132)

# Library, water side. The two wings and projecting terrace use the same
# shoreline vertices as the walk map, including returns at both ends.
def lake_library():
    ref=next(b for b in plan['buildings'] if b['k']=='library')
    x0,z0=ref['p'][6][0],(ref['p'][7][1]+ref['p'][8][1])/2
    profile=[(z-z0,x0-x) for x,z in ref['p']]
    start()
    frost='e0e2dcs';enamel='c3cfd0m';mullion='99a9b2m';rail='59717em'
    shade='293841m';ivory='f3eddfm';accent='cb9559s';wall='81959es'
    # Evaluate equal arc length intervals along each measured edge.
    def sample(points,t):
        lengths=[hypot(x-u,y-v) for (x,y),(u,v) in zip(points,points[1:])]
        d=t*sum(lengths)
        for i,w in enumerate(lengths):
            if d<=w or i==len(lengths)-1:
                u,v=points[i];a,b=points[i+1]
                return (u+(a-u)*d/w,v+(b-v)*d/w)
            d-=w
    def bay(p,q,n,side,index):
        u,d=p;v,f=q
        width=hypot(v-u,f-d);ca,sa=(v-u)/width,(f-d)/width
        def pt(k,y,o):return (u+ca*k-sa*o,y,d+sa*k+ca*o)
        def panel(i,j,y,h,o,col):
            face([pt(i,y,o),pt(j,y,o),pt(j,y+h,o),pt(i,y+h,o)],col)
        def slab(y,start,end,h,col):
            for a,b in [(0,.01),(h,-.01)]:
                face([pt(-.12,y+a,start),pt(width+.12,y+a,start),pt(width+.12,y+a,end),pt(-.12,y+a,end)],col)
            panel(-.12,width+.12,y,h,end,col)
        panel(-.04,width+.04,0,27.9,-1.46,shade)
        slab(.15,-2.4,2.32,.84,'9e9a92s')
        slab(1.02,-.18,2.34,.078,'504e52m')
        # Recessed glazing with a pair of actual walk-out galleries at each end.
        gallery=index<2 if side<0 else index>=n-2
        lip=2.47 if gallery else .58
        for j in range(5):
            h=1.19+5.016*j
            slab(h-.28,-2.1,lip,.347,frost)
            panel(0,width,h+.069,.16,lip-.02,rail)
            for i in range(5):
                a=width*i/5;w=width/5
                col=['345669g','3c5c70g','3b5265g','273e4fg','55707ag','bd8255g'][(i//3+index*3+j*7)%6]
                panel(a,a+w,h+.21,4.52,-.71,col)
                panel(a-.034,a+.034,h+.17,4.62,-.565,enamel)
                panel(a,a+w,h+3.36,.09,-.55,mullion)
                if gallery:
                    panel(a-.04,a+.04,h+.06,1.05,lip,rail)
            if gallery:
                for r in [.24,.63,1.09]:panel(-.09,width+.09,h+r,.049,lip+.01,rail)
                for k in (1.6,3.5):
                    tube(pt(k,h+.08,.58),pt(k,h+.71,.58),.083,rail,5)
                    tube(pt(k,h+.715,.58),pt(k,h+.782,.58),.56,'a07857w',9)
            elif index==(n-1 if side<0 else 0):
                panel(.2,width-.1,h+.02,5.02,.094,accent)
                for i in range(6):
                    a=width*i/6
                    panel(a,a+.047,h+.04,4.98,.121,'f2d5a0m')
                    panel(.16,width-.07,h+.86*i,.053,.128,'d6ccbbm')
        slab(26.036,-2.19,lip+.38,.537,ivory)
        panel(0,width,26.57,1.32,-.52,'3d5363g')
        slab(27.9,-2,2.77,.358,enamel)
        slab(28.26,-1.71,2.956,.127,ivory)
        for o in [0,width]:
            tube(pt(o,.13,lip-.08),pt(o,26.04,lip-.08),.359,frost,10)
            tube(pt(o,.09,lip-.08),pt(o,1.09,lip-.08),.453,rail,9)
    wings=[(profile[:7],11,-1), ([(profile[8][0],4.92)]+profile[9:18],10,1)]
    for points,n,side in wings:
        for j in range(n):bay(sample(points,j/n),sample(points,(j+1)/n),n,side,j)
        u,d=points[0 if side<0 else -1]
        pos=u+side*5.94
        box(pos,15.04,d-2.8,12.02,30.08,15.94,'c1cbces')
        box(pos,30.27,d-2.8,12.24,.46,16.06,'e6eae6m')
        box(pos-side*4.49,15.02,d+5.227,1.06,29,.17,'263745g')
        for j in range(6):
            y=2.1+j*4.69
            box(pos+side*1.04,y,d+5.263,.83,1.863,.19,'384e5ag')
            box(pos+side*1.04,y-.961,d+5.361,1.13,.112,.44,rail)
            box(pos-side*4.48,y,d+5.374,1.23,.15,.32,ivory)
        for j in range(15):
            box(pos+j*side*.79-side*5.6,15.03,d+5.201,.038,30.02,.058,mullion)
        for j in range(29):
            box(pos,1.017*j+.764,d+5.202,11.999,.031,.06,mullion)
    # Open two-storey loggia. Deep reveals and slab edges cast across the deck.
    half=(profile[8][0]-profile[7][0])/2
    def mid(u,y,o):return (u,y,o+.219*(u+half))
    def lintel(y,h,o,depth,c,margin=0):
        a=-half-margin;b=half+margin
        for z in [o,o-depth]:
            face([mid(a,y,z),mid(b,y,z),mid(b,y+h,z),mid(a,y+h,z)],c)
        for k in [y,y+h]:
            face([mid(a,k,o),mid(b,k,o),mid(b,k,o-depth),mid(a,k,o-depth)],c)
    lintel(.1,26.72,-11,.72,shade)
    for j in range(-7,8):
        a=j*1.426
        tube(mid(a,5.87,-9.91),mid(a,23.49,-9.91),.105,mullion,6)
        if j<7:
            for h in [6.1,11.2,16.13]:
                face([mid(a,h,-10),mid(a+1.426,h,-10),mid(a+1.426,h+4.35,-10),mid(a,h+4.35,-10)],'3b586fg')
    for sgn in [-1,1]:
        for z in [-7.71,.52]:
            tube(mid(sgn*(half-.34),.3,z),mid(sgn*(half-.34),26.1,z),.536,frost,12)
        tube(mid(sgn*7.97,5.62,-2.07),mid(sgn*7.97,21.25,-2.07),.55,ivory,10)
    for h in [10.91,16.02]:lintel(h,.55,-5.69,5.3,frost)
    lintel(20.83,.97,1.14,12.34,frost,.157)
    lintel(21.8,4.23,-.76,3.68,'526a7dg')
    for k in range(-6,7):tube(mid(k*1.631,21.8,-.66),mid(k*1.631,26.04,-.66),.075,ivory,5)
    lintel(26.01,.49,1.26,12.4,ivory,.23)
    lintel(26.5,1.41,.37,5.02,'526e82g')
    lintel(27.88,.487,2.91,14,ivory,.221)
    # Real terrace footprint and water-facing parapet.
    deck=profile[7][1]
    for y,d,h,w,c in [(5.52,deck,.827,22.68,'b6bfc2s'),(5.17,deck-.19,.235,22.34,rail),
                       (5.973,deck+.08,.11,23.057,ivory)]:
        box(0,y,(d-4)/2,w,h,d+4,c)
    for j in [-2,-1,0,1,2]:
        for z in [deck-2.08,deck-10.85]:
            tube((4.984*j,0,z),(4.984*j,5.53,z),.406,'c0c5c4s',10)
            tube((4.984*j,0,z),(4.984*j,1.139,z),.59,rail,10)
    for j in range(-12,13):box(j*.92,6.614,deck,.054,1.27,.075,mullion)
    for h in [6.32,6.69,7.148]:
        box(0,h,deck,22.166,.047,.071,rail)
        for sgn in [-1,1]:box(sgn*11.04,h,deck-8.451,.061,.054,16.92,rail)
    for i in range(3):
        tube((0,6.02+i*.29,deck-6.26),(0,6.314+i*.29,deck-6.26),3.98-i*.33,'b5ada0s',20)
    tube((0,6.72,deck-6.26),(0,8.93,deck-6.26),.511,'716d5fm',10,.235)
    for si in [-1,1]:
        tube((0,8.37,deck-6.26),(si*2.032,10.43,deck-6.7),.399,'b67939m',7,.058)
    # Continue the galleries past the two stair towers. The long returns
    # use the same contour as the roof instead of the generic facade.
    def returns(a,b,idx):
        u,d=a; v,f=b; wid=hypot(v-u,f-d)
        ca=(v-u)/wid; sa=(f-d)/wid
        def P(t,y,o=0):return (u+t*ca-o*sa,y,d+t*sa+o*ca)
        def panel(t,w,y,h,o,material):
            face([P(t,y,o),P(t+w,y,o),P(t+w,y+h,o),P(t,y+h,o)],material)
        def edge(y,depth,h,mat):
            for dh in (0,h):
                face([P(-.088,y+dh),P(wid+.088,y+dh),P(wid+.088,y+dh,depth),P(-.088,y+dh,depth)],mat)
            panel(-.088,wid+.176,y,h,depth,mat)
        panel(0,wid,-.02,27.92,0,shade)
        if wid<6.5:
            panel(0,wid,.04,27.8,.07,wall)
            for i in range(1,6):panel(0,wid,5.004*i,.24,.1,enamel)
            return
        edge(.16,2.06,.71,'b3aba1s')
        edge(26,2.12,.611,frost)
        edge(27.9,2,.39,ivory)
        count=max(1,round(wid/5.28)); step=wid/count
        for i in range(count+1):
            t=i*step
            tube(P(t,.47,1.79),P(t,26.01,1.79),.258,frost,8)
            if i==count:break
            for k in range(5):
                base=.99+5.023*k
                panel(t,step,base+.32,4.45,.032,'ac8058g' if (k*11+i+idx)%13==1 else '2c4756g')
                for j in range(4):panel(t+j*step*.25,.086,base+.36,4.42,.086,enamel)
                panel(t,step,base+3.65,.085,.106,enamel)
                for dh in (.56,.78,1.32):panel(t,step,base+dh,.053,1.94,rail)
                for j in range(4):panel(t+j*step*.25,.046,base+.22,1.17,1.942,rail)
                panel(t+.17,step-.34,base+4.763,.066,.33,'f7cc8ae' if (k+i)%4==3 else rail)
        for k in range(5):
            edge(.865+5.023*k,2.04,.436,enamel)
            panel(-.04,wid+.08,1.259+5.023*k,.092,2.049,ivory)
    for j in [*range(17,23),*range(50,len(profile))]:
        returns(profile[j],profile[(j+1)%len(profile)],j)
    finish('Library',hero,(x0,z0),-pi/2)
lake_library()

# West sports cluster. Use the actual oval plan, a shallow elliptical dome
# with a clerestory, and four different radial hall roof plates.
def sports_cluster():
    hall=next(b for b in plan['buildings'] if b['k']=='arena')
    x0,z0=hall['c']
    start()
    pearl='e0e1dcm';metal='a2b2bam';iron='5a6b75m';shadow='2c3840m'
    def oval(i,rad,y):
        a=2*pi*i/96
        u=58.5*rad*cos(a);v=45.19*rad*sin(a)
        return (.613*u+.79*v,y,-.79*u+.613*v)
    for j in range(96):
        def skin(a,b,c,d,col):
            face([oval(j,a,b),oval(j+1,a,b),oval(j+1,c,d),oval(j,c,d)],col)
        skin(.997,.1,1,1.9,'7c8584s')
        for y in [1.88,6.89,11.84]:
            skin(.977,y,.98,y+4.427,'356177g' if j%6 else '4e6374g')
            skin(1.0,y+4.43,1.0,y+5.05,'c2c7c2s')
            skin(.97,y+4.43,1.01,y+4.46,iron)
            for h in [1.46,3.547]:skin(.989,y+h,.989,y+h+.08,metal)
        tube(oval(j,.992,.19),oval(j,.995,17.14),.214 if j%3==0 else .075,pearl,6)
        if j%3==0:
            tube(oval(j,1.022,0),oval(j,1.061,16.895),.411,'d0d4d2s',8,.338)
            tube(oval(j,1.022,10),oval(j,1.104,17.06),.161,iron,6)
        skin(.956,16.74,1.105,16.94,shadow)
        skin(1.105,16.93,1.121,17.46,iron)
        skin(1.121,17.46,1.118,17.92,pearl)
        def H(r):return 17.92+7.442*(1-(r/1.118)**2)
        for k in range(6):
            a=1.118-.138*k;b=a-.138
            skin(a,H(a),b,H(b),['c4cbd1m','d1d8d9m','cad2d6m','d3d9dcm'][(j//4+k//4)%4])
            if j%2==0:tube(oval(j,a,H(a)+.026),oval(j,b,H(b)+.026),.051,pearl,4)
        skin(.29,H(.29),.29,25.99,'486979g')
        skin(.302,26.02,.26,26.454,iron)
        skin(.26,26.454,.018,27.49,'8e99a0m' if j%4 else 'a2adb1m')
        tube(oval(j,.29,24.43),oval(j,.29,26.043),.048,metal,5)
    tube((0,27.32,0),(0,27.55,0),1.2,iron,24)
    # Staircase at the lake-side portico.
    for q in range(12):
        box(54.86+q*.523,1.022-q*.084,0,.565,2.046-q*.168,24,'afb1b2s')
    for k in [-11.3,-5.65,5.65,11.3]:
        tube((55.08,3.061,k),(60.534,1.274,k),.073,metal)
        for j in range(4):tube((55+j*1.804,2-.606*j,k),(55+j*1.804,3.061-.606*j,k),.056,iron)
    box(52.7,1.028,0,5.38,2.041,24,'767d82s')
    box(52.94,7.75,0,9.34,.511,26.84,pearl)
    for k in [-12,12]:
        for x in (54.52,56.08):tube((x,1.56,k),(x,7.64,k),.232,iron)
    finish('Gym',hero,(x0,z0))
    # The folded roofs follow the swimming, badminton, table tennis and
    # aerobics footprints. The eaves project beyond the wall by 1.4 m.
    for b in [b for b in plan['buildings'] if b['k']=='sport']:
        start()
        x,z=b['c'];h=b['h']
        ps=[(u-x,v-z) for u,v in b['p']]
        cx=sum(p[0] for p in ps)/len(ps);cz=sum(p[1] for p in ps)/len(ps)
        height=h+{'游泳馆':8.47,'羽毛球馆':6.79,'乒乓球馆':5.13,'健美操馆':4.78}[b['n']]
        for j,(a,d) in enumerate(zip(ps,ps[1:]+ps[:1])):
            def rp(t,y,r=1.079):
                return (cx+r*((1-t)*a[0]+t*d[0]-cx),y,cz+r*((1-t)*a[1]+t*d[1]-cz))
            k=height-h
            color=['c4cfd5m','a9b8c2m','e0e4e5m','d1d9dem'][j%4]
            face([rp(0,h+.61),rp(1,h+.61),rp(1,height,.086),rp(0,height,.086)],color)
            for y,high,r,c in [(h-.68,.95,1.063,iron),(h+.23,.42,1.08,pearl),(h-2.52,1.612,1.006,'375666g')]:
                face([rp(0,y,r),rp(1,y,r),rp(1,y+high,r),rp(0,y+high,r)],c)
            face([rp(0,h-.68,1),rp(1,h-.68,1),rp(1,h-.68,1.064),rp(0,h-.68,1.064)],shadow)
            face([rp(0,height,.086),rp(1,height,.086),(cx,height+.03,cz)],iron)
            tube(rp(0,h+.662),rp(0,height+.047,.086),.113,pearl,5)
            for i in range(1,15):
                tube(rp(i/15,h+.643),rp(i/15,height+.026,.086),.029,metal,4)
            for i in range(max(1,round(math.dist(a,d)/4))):
                t=i/max(1,round(math.dist(a,d)/4))
                tube(rp(t,h-2.56,1.013),rp(t,h-.68,1.013),.094,pearl,5)
        finish({'游泳馆':'PoolRoof','羽毛球馆':'ShuttleRoof','乒乓球馆':'TableRoof','健美操馆':'StudioRoof'}[b['n']],hero,(x,z))
sports_cluster()

def grandstand():
    start()
    # Curved seating follows the western crescent of the main athletics field.
    ivory='e6e4d7m'; high='fff0d9s'; steel='979fa0m'
    def at(u,r,h):
        v=u/120
        return (-65+18*v*v-r*(45-40*v*v),h,u-6)
    for j in range(24):
        a,b=-119+j*9.91,-119+(j+1)*9.91
        lift=1-(a/150)**2*.61
        top=17.2*lift
        for k in range(17):
            p=k/17;q=(k+1)/17
            col='cecac0s' if j%4==0 else ('903634m' if 7<j<16 or (k>9 and j>4 and j<20) else '2d5779m')
            h=top*p+.13
            face([at(a,p,h),at(b,p,h),at(b,q,h),at(a,q,h)],'8a8f8es')
            face([at(a,q,h),at(b,q,h),at(b,q,top*q+.14),at(a,q,top*q+.14)],'908f89s' if j%4==0 else '535a62s')
            if j%4 and k not in (0,8):
                for ix in range(15):
                    left=a+.317+.622*ix;right=left+.529
                    color=('8b2333','ae333c','bf3945','ad3446')[(ix+2*j+k)%4] if col=='903634m' else ('265783','3b75a2','144c7a','265788')[(ix+j+k)%4]
                    path=[]
                    for u in (left,right):
                        path.extend([at(u,p+.005,h+.24),at(u,p+.029,h+.228),at(u,p+.033,h+.68)])
                    m=add(path)
                    poly((m,m+3,m+4,m+1),color)
                    poly((m+1,m+4,m+5,m+2),color)
            else:
                tube(at(a,p,h+.016),at(b,p,h+.016),.039,'eee8d9s',4)
        face([at(a,1,0),at(a,1,top),at(b,1,top),at(b,1,0)],'c8c4bds')
        for side in [a,b]:face([at(side,.01,.1),at(side,1,top),at(side,1,0)],'8f8f91s')
        tube(at(a,.07,.46),at(a,1,top+.83),.083,ivory,5)
        if 1<=j<23:
            for t in range(5):
                v=t/5;w=v+.2
                r,s=a+(b-a)*v,a+(b-a)*w
                def awning(x,y):
                    return at(x,y,top+5.1+2.92*abs((x-a)/4.955-1)+1.92*(1-y))
                face([awning(r,-.09),awning(s,-.09),awning(s,1.06),awning(r,1.06)],ivory if t%2 else 'd4d1c6s')
                tube(awning(r,-.09),awning(s,-.09),.169,high,6)
            base=at(a,.97,top-1);apex=at(a,.97,top+15.6)
            tube(base,apex,.283,steel,8,.103)
            tube(apex,awning(a,-.09),.069,ivory,5)
            tube(apex,awning(b,.71),.052,ivory,5)
            tube(awning(a,-.09),awning(a,1.06),.257,ivory)
    box(-103.7,17.42,-4,10.31,6.14,32,'c4cccfs')
    for j in range(-7,8):
        box(-98.44,17.78,-4+j*2.051,.109,2.717,1.859,'2c4657g')
    box(-103.21,20.56,-4,12.43,.457,33.7,ivory)
    finish('Grandstand',hero,(169.77,-232.73),-.326)
grandstand()

# Street furniture at human scale
start()
lathe(0,0,0,[(0,.243),(.12,.245),(.21,.158),(.61,.12),(.77,.081),(4.4,.059),(4.51,.084),(4.66,.071),(4.84,.046)],ink)
for y,w in [(.15,.179),(.67,.117),(4.46,.085),(4.84,.066)]:tube((0,y,0),(0,y+.059,0),w,gold,12)
for s in [-1,1]:
    tube((0,4.526,0),(.524*s,4.92,0),.041,ink)
    tube((0,4.763,0),(.741*s,4.901,0),.049,ink)
    tube((.708*s,4.901,0),(.708*s,4.674,0),.035,ink)
    lathe(.708*s,4.548,0,[(0,.239),(.051,.24),(.09,.157),(.16,.041)],slate)
    tube((.708*s,4.362,0),(.708*s,4.551,0),.133,light,12,.202)
    tube((.708*s,4.338,0),(.708*s,4.362,0),.148,gold)
finish('Lamp',loc=(43,12.25))
start()
for j in range(6):box(0,.467,.206-.082*j,1.892,.054,.073,brown)
for j in range(5):box(0,.581+.084*j,-.221-j*.011,1.892,.073,.058,'9e5935w')
for s in [-1,1]:
    x=s*.711
    for k in [-1,1]:
        tube((x,0,k*.222),(x,.454,k*.153),.038,slate)
        box(x,.04,k*.222,.17,.08,.124,ink)
    tube((x,.236,-.154),(x,.946,-.266),.038,slate)
    tube((x,.463,.175),(x,.705,.159),.034,slate)
    box(x,.717,0,.083,.046,.412,slate)
    box(x,.412,0,.071,.058,.514,ink)
finish('Seat',loc=(413,-128))
start()
for x in [-.545,.545]:
    arc(x,.344,0,.303,.032,.045,0,2*pi,ink,20)
    arc(x,.344,0,.289,.012,.022,0,2*pi,steel,20)
    for j in range(8):
        a=j*pi/4;tube((x,.344,0),(x+.293*cos(a),.344+.293*sin(a),0),.0051,steel,4)
    tube((x,.344,-.057),(x,.344,.057),.036,steel)
for a,b,c in [((-.545,.344,0),(-.211,.862,0),ink),((-.545,.344,0),(-.072,.348,0),gold),
              ((-.072,.348,0),(-.243,.939,0),slate),((-.091,.381,0),(.412,.739,0),gold),
              ((-.15,.643,0),(.4,.812,0),gold),((.545,.344,0),(.343,1.034,0),ink),
              ((.341,1.035,-.25),(.341,1.035,.25),ink)]:
    tube(a,b,.023,c,6)
box(-.235,.936,0,.239,.066,.155,ink)
for j in [-1,1]:box(.597,.914,j*.151,.269,.172,.023,'465566m')
box(.593,.821,0,.288,.028,.304,steel)
box(.716,.924,0,.021,.189,.305,slate)
box(.732,.921,0,.034,.07,.124,lamp)
tube((-.082,.34,-.102),(-.082,.34,.112),.104,slate)
finish('Bike',loc=(236,78))
start()
# The south entrance gets the historic arched silhouette.
for s in [-1,1]:
    for u in [5.96,11.32]:
        box(s*u,3.838,0,1.72,7.674,2.5,brick)
        for j in range(11):box(s*u,.73+j*.603,0,1.815,.078,2.608,sand)
        box(s*u,.48,0,2.01,.96,2.843,sand)
        box(s*u,7.6,0,2.17,.55,2.947,cream)
        box(s*u,8.15,0,1.16,.616,1.733,brick)
    arc(s*8.57,5.034,0,1.82,.56,2.153,0,pi,cream,17)
    box(s*8.57,7.164,0,4.4,1.,2.,brick)
    box(s*8.57,7.656,0,4.74,.126,2.4,cream)
arc(0,5.472,0,5.145,.94,2.47,0,pi,brick,40)
arc(0,5.472,0,4.966,.287,2.7,0,pi,cream,44)
arc(0,5.472,0,6.052,.223,2.64,0,pi,cream,44)
box(0,10.682,0,8.01,1.973,2.809,cream)
box(0,11.678,0,8.32,.236,2.943,buff)
finish('South',hero,(744,698))
start()
# Compact green campus shuttle. Local +u is the front.
box(0,.548,0,4.921,.53,1.75,'24605cm')
box(0,1.378,0,4.719,1.28,1.622,'496373g')
box(0,2.084,0,4.998,.21,1.829,cream)
for s in [-1,1]:
    for u in [-1.57,1.57]:
        tube((u,.353,s*.64),(u,.353,s*.937),.347,black,14)
        tube((u,.353,s*.937),(u,.353,s*.954),.19,steel,14)
    for j in range(5):box(-2.31+1.158*j,1.454,s*.81,.089,1.28,.067,ink)
    box(0,.91,s*.826,4.81,.13,.064,gold)
    box(2.487,.608,.616*s,.081,.189,.361,light)
    box(-2.487,.601,.687*s,.066,.147,.224,'ff5738e')
    box(0,1.947,s*.833,4.848,.132,.053,ink)
box(2.376,1.844,0,.068,.215,1.645,ink)
for s in (-1,1):
    box(-2.423,.874,s*.667,.161,.154,.27,'e8ad58e')
    tube((2.084,1.55,.814*s),(2.134,1.528,1.023*s),.041,black,6)
    box(2.131,1.637,1.032*s,.182,.289,.09,ink)
    for j in range(4):
        box(j*.951-1.4,.609,.889*s,.771,.345,.019,'42776em')
    for x in (-1.57,1.57):
        tube((x,.35,.955*s),(x,.35,.977*s),.109,ink,8)
        for j in range(6):
            u=x+.139*cos(j*pi/3);y=.35+.139*sin(j*pi/3)
            tube((u,y,.949*s),(u,y,.974*s),.023,cream,5)
box(-2.393,1.932,0,.096,.19,1.609,ink)
box(-2.501,.625,0,.074,.19,.61,'d5b77bm')
box(-2.522,.362,0,.133,.17,1.51,'798481m')
finish('Bus',loc=(127,-7),turn=0)
# JS 8328. +X points down the line. Wheel treads rest on the shared rails.
def steam_exhibit():
    start()
    soot='181d20m';iron='272e32m';rim='40464am';rod='575954m'
    scarlet='b82720m';oxide='801c19m';white='e7e5d7m';pane='283c47g'
    # The two frames join only at the drawbar between the cab and coal bunker.
    box(-.11,1.456,0,12.152,.422,1.302,iron)
    box(-6.482,.969,0,1.171,.213,.457,iron)
    box(-10.72,1.141,0,7.787,.247,2.647,soot)
    box(-14.624,1.103,0,.242,.375,3.047,scarlet)
    box(-14.681,.996,0,.225,.258,.426,iron)
    box(-10.72,2.132,0,7.543,1.811,2.994,iron)
    box(-10.72,3.04,0,7.586,.106,3.069,soot)
    # Sloped bunker, visible coal and a circular water hatch at the rear.
    box(-9.453,3.212,0,4.909,.323,2.59,soot)
    for s in (-1,1):
        face([(-12.67,3.052,1.34*s),(-6.956,3.052,1.34*s),
              (-6.956,3.708,1.34*s),(-11.651,3.708,1.34*s)],iron)
        tube((-12.67,3.083,1.34*s),(-11.651,3.708,1.34*s),.051,rim,6)
        box(-9.305,3.708,1.34*s,4.69,.098,.084,rim)
    box(-6.971,3.381,0,.104,.65,2.693,soot)
    for i in range(12):
        x=-11.934+.417*i
        for j in range(4):
            z=(j-1.5)*.627
            top=3.34+.514*sin(pi*(i+.5)/12)+.158*cos(2.42*i+j*3.4)-.137*abs(z)
            tube((x,3.101,z),(x+.108,top,z),.496,soot if (i+j)%3 else '222629m',5,.191)
    lathe(-13.611,3.081,0,[(0,.496),(.159,.489),(.166,.544),(.22,.544)],iron,14)
    tube((-13.611,3.286,0),(-13.611,3.354,0),.502,rim,14)
    # Cylindrical boiler with steel hoops, steam domes and flared chimney.
    tube((-3.12,2.558,0),(4.131,2.558,0),1.119,iron,28)
    tube((4.131,2.558,0),(5.931,2.558,0),1.105,soot,28)
    for x in (-2.543,-1.209,.121,1.457,2.792,4.132,5.86):
        tube((x,2.558,0),(x+.069,2.558,0),1.139,rim,28)
    for x,r in ((-1.557,.451),(.671,.535),(2.641,.421)):
        lathe(x,3.452,0,[(0,r+.16),(.231,r),(.692,r),(.811,r*.78),(.852,.01)],soot,14)
        tube((x,3.858,0),(x,3.915,0),r+.012,rim,14)
    lathe(4.941,3.382,0,[(0,.633),(.301,.465),(.378,.378),(.912,.483),
                         (.963,.564),(1.08,.564),(1.075,.406),(.794,.324)],soot,20)
    tube((4.941,4.309,0),(4.941,4.363,0),.567,rim,20,cap=False)
    # Front smokebox door, dogs, hinge pins, headlight and number plate.
    for a,b,r,c in [(5.931,6.068,1.048,iron),(6.068,6.109,.929,rim),
                    (6.109,6.265,.873,soot),(6.265,6.324,.74,iron),
                    (6.324,6.417,.133,rim)]:
        tube((a,2.558,0),(b,2.558,0),r,c,24)
    for i in range(16):
        t=pi*i/8
        y=2.558+.912*sin(t);z=.912*cos(t)
        tube((6.051,y,z),(6.208,y,z),.051,rod,6)
    for y in (2.321,2.819):
        box(6.301,y,-.584,.071,.081,.736,rim)
        box(6.212,y,-.939,.199,.187,.096,iron)
    tube((5.807,3.731,0),(6.343,3.731,0),.253,soot,16)
    tube((6.342,3.731,0),(6.391,3.731,0),.226,rod,16)
    tube((6.39,3.731,0),(6.404,3.731,0),.181,'f2e5bbm',16)
    box(6.349,2.1,0,.213,.346,1.241,scarlet)
    box(6.061,1.103,0,.362,.42,3.157,scarlet)
    box(6.361,1.011,0,.575,.316,.391,soot)
    box(6.586,1.011,0,.178,.394,.49,rim)
    for j in range(-8,9):
        tube((6.497,.268,j*.163),(6.159,.93,j*.153),.036,scarlet,5)
    box(6.49,.255,0,.105,.106,2.863,scarlet)
    # Cab glazing sits behind the frames; segmented, slightly arched roof.
    box(-4.532,2.161,0,3.24,1.443,3.034,iron)
    box(-4.532,3.469,0,3.19,1.263,2.946,pane)
    for x in (-6.071,-2.993):
        for s in (-1,1):box(x,3.409,1.443*s,.18,1.291,.149,soot)
        box(x,3.327,0,.2,1.474,1.377,soot)
    for j in range(8):
        a=(j-4)*.423;b=a+.423
        y=4.414-.107*a*a;h=4.414-.107*b*b
        face([(-6.361,y,a),(-2.676,y,a),(-2.676,h,b),(-6.361,h,b)],soot)
        for x in (-6.361,-2.676):
            face([(x,3.954,a),(x,y,a),(x,h,b),(x,3.954,b)],iron)
    box(-4.892,4.455,0,1.108,.187,.907,iron)
    drivers=(-2.365,-.721,.923,2.567)
    # The white tyre, recessed red wheel and crank are separate depth layers.
    # The axle line is common to both treads, centred over the track gauge.
    def wheel(x,r,large=False):
        tube((x,r,-.71),(x,r,.71),.134,soot,8)
        sides=24 if large else 16
        for s in (-1,1):
            def disc(a,b,radius,c):
                tube((x,r,a*s),(x,r,b*s),radius,c,sides)
            disc(.652,.84,r,iron)
            disc(.839,.873,r,white)
            disc(.872,.901,r-.064,scarlet)
            disc(.90,.91,r-.123,soot)
            for j in range(14 if large else 8):
                a=2*pi*j/(14 if large else 8)
                tube((x,r,.926*s),(x+(r-.102)*cos(a),r+(r-.102)*sin(a),.926*s),
                     .046,scarlet,5,cap=False)
            disc(.915,.985,.155,scarlet)
            tube((x,r,.984*s),(x,r,1.013*s),.106,rod,10)
    for x in drivers:wheel(x,.714,True)
    wheel(4.939,.421);wheel(-4.478,.484)
    for x in (-13.834,-12.152,-9.288,-7.606):wheel(x,.426)
    for s in (-1,1):
        for x in (-12.993,-8.447):
            box(x,.659,1.026*s,2.227,.134,.128,iron)
            box(x,.887,.994*s,2.535,.18,.169,soot)
            for j in (-1,1):box(x+.841*j,.47,1.041*s,.354,.381,.153,rim)
            for k in range(3):box(x,.486+.067*k,1.039*s,.831-.117*k,.049,.201,rim)
        box(-10.72,1.137,1.369*s,7.735,.18,.16,scarlet)
        for x in (-14.422,-12.487,-8.953,-7.018):
            box(x,2.137,1.502*s,.064,1.759,.037,soot)
            for j in range(8):box(x,1.434+.199*j,1.528*s,.043,.043,.024,rim)
        # The outer motion is quartered, with its rods offset from the spokes.
        dx=.34 if s<0 else 0
        pin=.714 if s<0 else .374
        for x in drivers:
            tube((x,.714,.947*s),(x+dx,pin,.955*s),.102,oxide,6)
            tube((x+dx,pin,.959*s),(x+dx,pin,1.193*s),.128,iron,10)
            tube((x+dx,pin,1.191*s),(x+dx,pin,1.233*s),.078,'91938dm',8)
        box(.101+dx,pin,1.079*s,4.932,.122,.085,rod)
        # Main rod, slide bars, valve linkage and steam cylinder.
        tube((.923+dx,pin,1.148*s),(3.363,.778,1.148*s),.088,rim,8)
        tube((.923+dx,pin,1.229*s),(1.123+dx,pin+.26,1.229*s),.058,iron,6)
        tube((1.123+dx,pin+.26,1.229*s),(2.541,1.319,1.229*s),.043,rod,6)
        tube((2.541,1.319,1.229*s),(4.237,1.216,1.229*s),.048,iron,6)
        box(3.363,.778,1.158*s,.322,.281,.179,iron)
        for y in (.601,.959):box(3.548,y,1.138*s,.809,.057,.142,rim)
        for y,r in ((.779,.359),(1.249,.201)):
            tube((3.814,y,1.141*s),(4.882,y,1.141*s),r,iron,14)
            for x in (3.777,4.838):
                tube((x,y,1.141*s),(x+.081,y,1.141*s),r+.026,rim,14)
        # Running board with white trim, front deflector, pipes and cab steps.
        box(-.111,1.611,1.266*s,12.13,.147,.741,soot)
        box(-.111,1.651,1.644*s,12.141,.052,.026,white)
        tube((-2.741,1.988,1.17*s),(-1.26,1.988,1.17*s),.255,soot,12)
        for x in (-2.59,-1.51):
            tube((x,1.988,1.17*s),(x+.056,1.988,1.17*s),.267,rim,12)
        tube((-1.305,1.982,1.17*s),(3.237,1.982,1.17*s),.057,rim,6)
        tube((3.237,1.982,1.17*s),(3.844,1.398,1.17*s),.057,rim,6)
        for x in (-2.254,-.671,.883,2.46):
            box(x,1.315,1.134*s,.084,.451,.112,iron)
            tube((x,1.173,1.144*s),(x+.254,1.53,1.144*s),.047,iron,6)
        box(5.038,2.408,1.438*s,1.785,1.477,.081,soot)
        box(5.038,3.151,1.438*s,1.785,.041,.103,rim)
        for x in (-2.64,-1.36,-.08,1.2,2.48,3.76,5.04):
            tube((x,2.628,1.069*s),(x,2.628,1.221*s),.033,rim,6)
        tube((-2.986,2.628,1.221*s),(5.839,2.628,1.221*s),.041,white,6)
        tube((-2.986,3.142,1.018*s),(4.216,3.142,1.018*s),.067,soot,8)
        tube((4.216,3.142,1.018*s),(4.216,1.316,1.018*s),.067,soot,8)
        tube((5.832,2.628,1.221*s),(6.12,2.504,1.221*s),.041,white,6)
        tube((6.12,2.504,1.221*s),(6.12,1.203,1.221*s),.041,white,6)
        for x in (-5.774,5.675):
            for j in range(4):box(x,.326+j*.349,1.461*s,.638,.064,.378,rim)
            for t in (-1,1):
                tube((x+.323*t,.278,1.563*s),(x+.323*t,1.639,1.563*s),.041,iron,6)
        box(-4.53,2.118,1.55*s,1.491,.42,.102,oxide)
        box(-4.532,2.831,1.512*s,3.255,.094,.148,soot)
        box(-4.532,3.963,1.51*s,3.255,.264,.132,iron)
        for x in (-5.747,-4.531,-3.311):box(x,3.35,1.526*s,.114,1.13,.092,iron)
        for x in (-5.957,-5.499):
            tube((x,1.665,1.608*s),(x,3.356,1.608*s),.034,white,6)
    for z in (-.771,-.238):
        tube((-14.683,1.147,z),(-14.683,3.325,z),.031,rim,5)
    for j in range(8):
        tube((-14.683,1.236+j*.29,-.771),(-14.683,1.236+j*.29,-.238),.03,rim,5)
    _,_,turn,y=plan['park']['Engine']
    finish('Engine',hero,tuple(plan['exhibits'][0][1:]),-pi/2+plan['hall'][2]+turn).location.z=y
steam_exhibit()

# Teaching exhibits. Their colours and proportions are interpretive. Rounded
# civil aircraft near the railway park. The two smaller aircraft are in places.js.
def loft_x(sections,c,sides=28):
    for (x,y,r,h),(u,v,a,b) in zip(sections,sections[1:]):
        for i in range(sides):
            al=i*2*pi/sides;be=(i+1)*2*pi/sides
            face([(x,y+h*sin(al),r*cos(al)),(u,v+b*sin(al),a*cos(al)),
                  (u,v+b*sin(be),a*cos(be)),(x,y+h*sin(be),r*cos(be))],
                 c if isinstance(c,str) else c(i,sides))
def plane_exhibit():
    start()
    white='e1e3ddm';blue='1e557cm';grey='a4b0b9m';trim='e2b462m'
    loft_x([(-8.74,2.725,.015,.026),(-8.28,2.63,.198,.21),(-7.5,2.434,.43,.44),
            (-5.44,2.21,.77,.756),(-3.4,2.069,.988,.98),(3.96,2.069,.993,.987),
            (4.693,2.04,.931,.93),(5.33,1.934,.802,.817),(6.018,1.778,.621,.594),
            (6.555,1.685,.344,.321),(6.85,1.688,.017,.022)],
           lambda i,n: white if (i<18 or i>29) else blue if i in (18,29) else grey,36)
    for s in [-1,1]:
        # Layered wings, tips and two underwing nacelles.
        for root,tip,span,base,delta,w in [((1.742,-2.165),(-2.472,-3.654),8.92,1.458,.642,.278),
                                           ((-5.784,-7.426),(-7.676,-8.389),3.67,2.507,.374,.14)]:
            a,b=root;u,v=tip
            for h in [0,1]:
                face([(a,base+h*w,.475*s),(b,base+h*w,.475*s),(v,base+delta+.079*h,span*s),(u,base+delta+.079*h,span*s)],white if h else grey)
            for x,q in [(a,u),(b,v)]:
                face([(x,base,.475*s),(x,base+w,.475*s),(q,base+delta+.079,span*s),(q,base+delta,span*s)],grey)
                tube((x,base+w*.76,.477*s),(q,base+delta+.041,span*s),.046,grey,7,.022)
            for i in [.22,.57,.73,.9]:
                z=(.475+(span-.475)*i)*s
                line=base+delta*i+w*(1-i)+.087*i
                tube((a+(u-a)*i,line,z),(b+(v-b)*i,line,z),.012,'626f78m',4)
            tube((b*.18+a*.82,base+w+.009,.844*s),(v*.18+u*.82,base+delta+.084,span*s),.014,'646e7am',4)
        face([(-2.472,2.089,8.9*s),(-3.654,2.1,8.9*s),(-3.84,3.08,9.26*s),(-3.29,3.08,9.26*s)],blue)
        tube((-2.47,2.144,8.919*s),(-2.554,2.24,8.937*s),.067,'d35740e' if s<0 else '4bb58ee',8)
        z=s*3.431
        box(.151,1.68,z,1.638,.368,.208,grey)
        tube((-.862,1.126,z),(1.293,1.126,z),.36,white,20,.609)
        tube((1.296,1.126,z),(1.464,1.126,z),.602,grey,20,.573)
        tube((1.466,1.126,z),(1.48,1.126,z),.488,ink,20)
        for i in range(16):
            a=2*pi*i/16
            face([(1.489,1.126,z),(1.49,1.126+.478*cos(a),z+.478*sin(a)),
                  (1.486,1.126+.478*cos(a+.198),z+.478*sin(a+.198))],steel)
        tube((1.479,1.126,z),(1.607,1.126,z),.174,grey,14,.024)
        tube((-.876,1.125,z),(-1.013,1.125,z),.285,slate,16,.238)
        for i in range(13):
            x=3.51-i*.538
            box(x,2.344,s*.96,.278,.327,.043,blue)
            box(x,2.344,s*.985,.227,.278,.034,'104260g')
        for x in [-3.53,4.035]:
            box(x,2.1,s*.974,.475,1.05,.054,grey);box(x,2.178,s*1.011,.365,.849,.022,white)
            box(x,2.352,s*1.027,.243,.261,.019,slate)
        for p in [[(4.42,2.45,.89),(4.544,2.76,.691),(4.96,2.7,.58),(5.2,2.451,.71)],
                  [(5.244,2.435,.727),(4.993,2.703,.579),(5.192,2.798,.043),(5.688,2.445,.043)]]:
            face([(x,y,z*s) for x,y,z in p],'12384em')
        face([(-4.59,2.988,.179*s),(-7.428,6.02,.049*s),(-8.204,6.02,.049*s),(-7.75,2.769,.179*s)],blue)
        face([(-6.44,4.863,.15*s),(-7.434,5.825,.091*s),(-8.029,5.825,.089*s),(-7.899,5.608,.099*s)],trim)
        tube((-1.517,1.606,1.678*s),(-1.924,.398,1.679*s),.114,grey)
        tube((-.956,1.625,1.678*s),(-1.924,.398,1.679*s),.049,steel)
        for x,t,h in [(-1.911,s*1.678,.399),(4.83,.122*s,.311)]:
            tube((x,h,t-.127),(x,h,t+.127),h,black,16)
            tube((x,h,t-.139),(x,h,t+.139),h*.536,grey,16)
    tube((4.975,1.433,0),(4.815,.307,0),.08,grey)
    tube((-4.59,2.988,0),(-7.428,6.02,0),.17,blue,8,.061)
    tube((-8.58,2.728,0),(-8.79,2.728,0),.085,steel)
    a,b,r=plan['planes'][1];finish('Aero',hero,(a,b),r).location.z=.212
plane_exhibit()

# The guideway and ballasted track are separate civil works. The vehicles
# can also be instanced outside the park without dragging track along.
def bogies(length,mag=False):
    if mag:
        box(-.14,.589,0,length-.62,.172,2.43,'262d33m')
        for s in (-1,1):
            box(-.14,.186,s*1.135,length-.83,.123,.173,'444b51m')
            for j in range(8):
                x=-7.81+2.19*j
                box(x,.31,s*1.164,1.998,.41,.318,'69747cm')
                box(x,.14,s*1.247,1.902,.159,.34,'a0a49em')
                for t in (-1,1):
                    box(x+t*.844,.394,s*1.32,.088,.464,.108,'343a43m')
                for t in range(5):
                    box(x-.54+.27*t,.357,s*1.334,.166,.136,.033,'333d44m')
                tube((x-.55,.471,s*1.358),(x+.53,.471,s*1.358),.027,steel,6)
        return
    box(0,.876,0,length-1.068,.472,2.764,'202730m')
    for s in (-1,1):
        for i in (-1,1):
            x=s*(length*.5-3.21)
            box(x,.67,1.149*i,4.293,.48,.338,slate)
            for k in [-1,0,1]:
                u=x+k*1.544
                tube((u,.534,.686*i),(u,.534,.845*i),.538,ink,16)
                tube((u,.534,.744*i),(u,.534,.845*i),.537,'888886m',16)
                tube((u,.534,.85*i),(u,.534,1.308*i),.166,'343c41m',8)
                tube((u,.534,1.327*i),(u,.534,1.354*i),.32,'676d6fm',12)
                tube((u,.534,1.381*i),(u,.534,1.485*i),.198,'aaa9a1m',10)
                for t in [-1,1]:box(u+.373*t,.661,i*1.346,.068,.461,.158,steel)
        for k in range(6):box((k-2.5)*1.036,.572,1.213*s,.973,.76,.29,'353e44m')
def machines():
    for kind,xx,zz in plan['exhibits'][1:]:
        start()
        mag=kind=='CFC';diesel=kind=='DF4'
        n=18.8 if mag else 19.3 if diesel else 18.3
        bogies(n,mag)
        body='425c3dm' if diesel else '738078m' if not mag else 'ece8d9m'
        band='f7d37am' if diesel else 'e5e3c5m' if not mag else '225586m'
        side='515950m' if not diesel else '39533bm'
        top='bbbfb7m' if not diesel else 'c7baa0m'
        wind='162e40g'
        l=n*.5-.36
        if mag:
            # Compact cab, rounded corners and wine-red window surround
            # of the CFC exhibit. Its front is much flatter than an EMU.
            panel='4086b5m';wine='973239m';rim='53626cm';ivory='f1efe2m'
            box(-.489,2.117,0,17.21,2.904,3.121,body)
            box(-.444,3.548,0,17.267,.456,2.951,'b5b7afm')
            box(-.601,3.813,0,16.991,.146,2.61,'c9c8bbm')
            box(-.491,1.178,0,17.337,.927,3.201,panel)
            # A series of horizontal sections wraps around the two corners.
            front=[(.71,l-.074,1.532,panel),(1.363,l+.062,1.589,panel),
                   (1.627,l+.074,1.594,ivory),(1.726,l+.068,1.604,slate),
                   (1.86,l+.057,1.601,body),(2.296,l+.001,1.599,band),
                   (2.455,l-.04,1.596,panel),(2.545,l-.081,1.588,body),
                   (3.379,l-.455,1.527,wind),(3.623,l-.562,1.48,'c8bc9cm'),
                   (3.801,l-.776,1.383,'beae83m'),(3.884,l-1.004,1.28,top)]
            for s in (-1,1):
                for i,((y,u,z,_),(h,v,w,c)) in enumerate(zip(front,front[1:])):
                    def arc(y,x,r):
                        return [(x,y,0),(x,y,s*(r-.36)),(x-.056,y,s*(r-.17)),
                                (x-.186,y,s*(r-.053)),(x-.37,y,s*r),(l-1.449,y,s*r)]
                    lo=arc(y,u,z);hi=arc(h,v,w)
                    for j in range(5):
                        coat=wine if j in (1,2,3) and 5<=i<=9 else c
                        face([lo[j],lo[j+1],hi[j+1],hi[j]],coat)
                for a,b in [((l-.016,2.51,1.237*s),(l-.469,3.484,1.169*s)),
                            ((l-.016,2.51,1.237*s),(l-.016,2.51,0)),
                            ((l-.469,3.484,1.169*s),(l-.469,3.484,0))]:
                    tube(a,b,.046,rim,8)
                tube((l+.017,2.498,s*.489),(l-.339,3.218,s*1.014),.021,ink,6)
                box(l+.085,1.493,1.217*s,.065,.31,.469,rim)
                for off in (-.094,.094):
                    box(l+.129,1.49,(1.217+off)*s,.039,.182,.149,ivory)
                box(-.276,1.809,s*1.616,16.49,1.08,.054,body)
                box(-.295,2.893,s*1.569,16.47,1.208,.063,band)
                box(-.167,2.331,s*1.642,16.52,.069,.067,wine)
                for j in range(9):
                    u=-7.96+j*1.85
                    for k in range(4):
                        box(u,.839+k*.084,s*1.606,1.518,.041,.058,'255375m')
                for j in range(12):
                    x=-8.135+1.374*j
                    box(x,2.863,s*1.585,1.19,1.002,.063,'304858m')
                    box(x,2.872,s*1.627,1.058,.899,.056,wind)
                    box(x,2.37,s*1.647,1.149,.039,.072,'a6a8a2m')
                for u in [-6.786,5.635]:
                    box(u,2.042,1.652*s,1.287,2.924,.047,slate)
                    box(u,2.041,1.689*s,1.183,2.846,.055,'233443m')
                    box(u,2.71,1.731*s,.888,1.243,.048,wind)
                    box(u,1.944,1.726*s,1.178,.056,.04,wine)
                    box(u+.449,1.757,1.756*s,.038,.263,.054,steel)
                box(l-1.369,2.624,1.627*s,.247,2.119,.048,wine)
                box(-.431,3.629,1.524*s,16.884,.125,.083,'c5b37fm')
                for j in range(14):
                    box(-8.152+j*1.184,3.895,s*.761,.126,.036,1.041,'8e9290m')
        else:
            # The positive end of SS1 is the walk-in cab. Keep the opening
            # through the shell, trim and running boards at the same offset.
            door=l-2.644 if diesel else plan['yard']['cabOffset']
            inner=door-.79
            body='37574cm' if diesel else '829589m'
            band='eac868m' if diesel else 'ede6c9m'
            belt='a9bdc0m' if diesel else band
            roof='9da89fm' if diesel else 'aeb5abm'
            frame='586865m' if diesel else 'acb6b5m'
            trim='d3ceb6m'
            box(0,2.285,0,2*inner,2.53,3.20,body)
            box(0,1.071,0,2*l-.82,.10,3.14,'555b54m')
            # Rolled roof and faceted corner posts meet at the rain gutter.
            profile=[(3.55,1.60,.09),(3.64,1.61,.073),(3.84,1.49,-.024),
                     (3.986,1.265,-.137),(4.066,.924,-.242),(4.118,0,-.333)]
            for sideSign in [-1,1]:
                for j,((y,z,_),(h,w,_)) in enumerate(zip(profile,profile[1:])):
                    face([(x,v,r*sideSign) for x,v,r in [(-l+.45,y,z),(l-.45,y,z),
                          (l-.45,h,w),(-l+.45,h,w)]],side if not j else roof)
            for s in [-1,1]:
                z=1.6*s
                box(0,3.566,z,2*l-.89,.052,.109,frame)
                box(0,1.65,s*1.652,2.064,.404,.098,trim)
                box(0,1.65,s*1.702,2.017,.371,.01,'9d2e28m')
                # Louvered cooling banks and the pill-shaped SS1 side glazing.
                for j in range(6):
                    a=(j-2.5)*inner*.325
                    low=2.442 if diesel else 2.95
                    box(a,(3.419+low)/2,z,1.616,3.419-low,.069,'243538m')
                    for k in range(9 if diesel else 4):
                        box(a,low+.073+.103*k,s*1.65,1.585,.052,.065,side)
                    if not diesel:
                        for r,off,col in [(.225,1.642,trim),(.205,1.652,ink),(.164,1.661,wind)]:
                            face([(a+t*.362+t*r*cos(b),2.56+t*r*sin(b),s*off)
                                  for t in (1,-1) for b in [pi*(q/8-.5) for q in range(9)]],col)
                    if abs(a)>1.1:
                        for k in range(4):box(a,1.512+.108*k,s*1.613,1.632,.032,.049,side)
                for t in [-1,1]:
                    # The bands are split at each doorway, including below
                    # the cab window. The open doorway has no hidden backing.
                    a=door*t
                    for y,h,col in [(1.195,.15 if diesel else .074,belt),
                                    (2.147,.226,band),(2.318,.035,band)]:
                        box(t*inner/2,y,z,inner,h,.064,col)
                        box(t*(door+1.492),y,z,1.422,h,.064,col)
                    x=t*(door+1.493)
                    box(x,1.68,s*1.553,1.406,1.32,.094,body)
                    box(x,2.92,s*1.553,1.406,1.25,.094,body if diesel else band)
                    box(x,2.89,z,1.301,.975,.053,ink)
                    box(x,2.89,s*1.634,1.183,.86,.043,wind)
                    box(x+.178*t,2.893,s*1.67,.052,.91,.04,trim)
                    box(x,3.399,s*1.64,1.344,.049,.166,frame)
                    board=not diesel and s==t==1
                    if not board:
                        box(a,2.268,z,1.581,2.56,.105,side)
                        box(a,2.299,s*1.656,1.227,2.33,.026,body)
                        box(a,2.897,s*1.68,.929,.917,.055,ink)
                        box(a,2.897,s*1.711,.809,.81,.019,wind)
                        box(a,2.147,s*1.679,1.217,.227,.039,band)
                        box(a+.39,2.024,s*1.715,.216,.05,.041,trim)
                        for k in range(4):
                            box(a,.274+.252*k,s*1.644,1.051,.055,.32,frame)
                    for k in (-1,1):
                        u=a+k*.749
                        box(u,2.294,s*1.557,.083,2.523,.129,frame)
                        tube((u,.442,s*1.812),(u,2.46,s*1.812),.031,trim)
                        for y in (.442,2.46):tube((u,y,s*1.602),(u,y,s*1.812),.033,trim)
                    # Cast bogie rails, journals and paired suspension springs.
                    b=t*(n*.5-3.21)
                    box(b,.723,s*1.368,4.171,.136,.147,frame)
                    for k in [-1,0,1]:
                        u=b+k*1.544
                        box(u,.562,s*1.409,.46,.392,.112,frame)
                        tube((u,.534,s*1.483),(u,.534,s*1.51),.138,frame,10)
                    for k in [-1,1]:
                        u=b+k*.772
                        box(u,.328,s*1.361,.646,.087,.199,frame)
                        for j in range(4):
                            tube((u,.38+j*.076,s*1.357),(u,.433+j*.076,s*1.357),.147,steel,8)
                # Nose loft. Carry both paint lines around the curved corners
                # so the chevron flows into the stripes along the flanks.
                rim=body if diesel else band
                def corner(y,w,dx,k,sign,drop=0):
                    dz,back=[(0,0),(.75,0),(.869,.066),(.963,.354),(1,1)][k]
                    return (s*(l+dx-(.45+dx)*back),y-(1-dz)*drop,w*dz*sign)
                for t in [-1,1]:
                    rows=[(1.023,1.6,.092,0,body),(1.13,1.6,.09,0,body),
                          (1.259,1.6,.09,0,belt),(2.034,1.6,.09,.369,body),
                          (2.26,1.6,.09,.306,band),(2.398,1.6,.091,0,rim),
                          (3.429,1.6,-.061,0,rim)]
                    rows.extend((h,r,d,0,rim if i==0 else side if i==1 else roof)
                                for i,(h,r,d) in enumerate(profile))
                    for i,((y,w,dx,drop,_),(h,v,du,dip,col)) in enumerate(zip(rows,rows[1:])):
                        low=[corner(y,w,dx,k,t,drop) for k in range(5)]
                        high=[corner(h,v,du,k,t,dip) for k in range(5)]
                        for k in range(4):
                            if i!=len(rows)-2:
                                face([low[k],low[k+1],high[k+1],high[k]],col)
                            elif k<3:
                                # At the ridge the half profile has narrowed
                                # to a point. Avoid coincident quad vertices.
                                face([low[k],low[k+1],high[0]],col)
                            else:face([low[k],low[k+1],high[4],high[0]],col)
                    # Recessed windscreen, gasket, visors and wiper blades.
                    for k,col in enumerate([ink,wind]):
                        w=.614-.052*k
                        face([(s*(l+dx+k*.008),h,t*(.677+r*w))
                              for h,dx,r in [(2.421+k*.059,.131-.009*k,-1),
                                             (2.421+k*.059,.131-.009*k,1),
                                             (3.419-k*.06,-.02+.009*k,1),
                                             (3.419-k*.06,-.02+.009*k,-1)]],col)
                    box(s*l,3.441,t*.677,.146,.039,1.319,frame)
                    tube((s*(l+.173),2.455,t*.485),(s*(l+.074),3.146,t*.886),.018,ink,6)
                    tube((s*(l+.105),2.931,t*.813),(s*(l+.039),3.321,t*1.014),.026,ink,5)
                    box(s*(l+.088),1.747,t*1.089,.153,.328,.551,'202827m')
                    for off in [-.125,.125]:
                        p=t*(1.089+off)
                        if diesel:
                            tube((s*(l+.162),1.747,p),(s*(l+.195),1.747,p),.109,trim,12)
                            tube((s*(l+.193),1.747,p),(s*(l+.211),1.747,p),.081,'56636am',12)
                        else:
                            box(s*(l+.176),1.747,p,.053,.196,.214,trim)
                            box(s*(l+.211),1.747,p,.019,.14,.162,'c2d1cfm')
                    tube((s*l,.94,t*.995),(s*(l+.401),.94,t*.995),.119,black,8)
                    tube((s*(l+.393),.94,t*.995),(s*(l+.459),.94,t*.995),.186,frame,12)
                box(s*(l+.118),1.54,0,.071,.332,1.401,trim)
                box(s*(l+.153),1.54,0,.016,.303,1.349,'9d2d26m')
                # Enamel railway badge and cast headlamp.
                crest='e8e4cbm'
                for off,r,col in [(.128,.23,crest),(.153,.207,'b9312am' if not diesel else body)]:
                    tube((s*(l+off-.037),2.143,0),(s*(l+off),2.143,0),r,col,24)
                for y,w,h in [(2.023,.211,.035),(2.126,.053,.191),(2.197,.142,.044)]:
                    box(s*(l+.166),y,0,.032,h,w,crest)
                for j in range(12):
                    p,q=(pi*(.797+i*.117) for i in (j,j+1))
                    tube((s*(l+.176),2.136+.147*cos(p),.147*sin(p)),
                         (s*(l+.176),2.136+.147*cos(q),.147*sin(q)),.019,crest,5)
                for a,b,r,col in [(-.465,.125,.248,side),(.125,.157,.212,trim),(.157,.166,.169,'536164m')]:
                    tube((s*(l+a),3.81,0),(s*(l+b),3.81,0),r,col,16)
                box(s*(l-.071),.942,0,.471,.26,3.256,'95372fm')
                box(s*(l+.213),.902,0,.642,.362,.396,'342f2bm')
                box(s*(l+.497),.862,.053,.169,.247,.444,ink)
                box(s*l,.57,0,.152,.533,3.084,'434746m')
                for j in range(5):box(s*(l+.212),.228+j*.126,0,.148,.072,3.056,'c74736m')
                for k in range(-2,3):box(s*(l+.194),.479,k*.661,.063,.616,.042,red)
                if diesel:
                    tube((s*2.253,4.044,0),(s*2.253,4.267,0),.723,slate,16)
                    for j in range(10):box(s*2.251,4.279,(j-4.5)*.132,.948,.032,.069,steel)
                else:
                    for t in [-1,1]:
                        for j in range(4):tube((s*5.672,4.047+.084*j,t*.68),(s*5.672,4.10+.084*j,t*.68),.127,'744233m',8)
                        for q in [-1,1]:
                            tube((s*5.672,4.306,t*.691),(s*5.672+q*1.914,4.946,t*.704),.046,'9b463am')
                            tube((s*5.672+q*1.914,4.946,t*.704),(s*5.672,5.71,t*.659),.042,ink)
                    tube((s*5.672,5.722,-1.386),(s*5.672,5.722,1.386),.064,black)
            if not diesel:
                # An inward-open cab door, recessed steps and continuous rails.
                # Keep the full doorway clear to the centre of the cab.
                honey='ce9b53m'
                lining='d2bf97m'
                box(door,3.487,1.55,1.48,.143,.143,body)
                box(door,3.406,1.621,1.322,.041,.083,'ffcc79e')
                for k in range(5):
                    y=.148+.223*k
                    z=2.194-.139*k
                    box(door,y,z,1.294,.101,.218,slate)
                    box(door,y+.014,z+.111,1.266,.061,.029,honey)
                    for dx in [-.596,.596]:
                        box(door+dx,y-.062,z,.072,.202,.187,frame)
                box(door+.76,2.255,.892,.072,2.276,1.311,body)
                box(door+.713,2.791,.888,.052,.88,.979,ink)
                box(door+.68,2.791,.888,.027,.765,.846,wind)
                box(door+.688,2.085,.551,.09,.044,.264,honey)
                # The opposite door, rear bulkhead, ceiling and instrument
                # desk stay visible as the camera moves through the threshold.
                box(door,2.288,-1.512,1.497,2.363,.08,lining)
                box(door,2.774,-1.459,.913,.922,.034,side)
                box(door,2.774,-1.433,.804,.787,.034,'ad774bg')
                box(door,1.674,-1.447,1.149,.787,.068,body)
                box(door-.452,2.124,-1.398,.224,.055,.113,honey)
                box(door+.733,3.541,0,3.154,.086,3.049,lining)
                box(door,3.467,0,.829,.09,.264,'ffdf9be')
                box(inner+.023,2.299,0,.046,2.39,3.022,lining)
                box(inner+.061,2.203,0,.054,2.171,1.097,side)
                box(inner+.096,2.196,0,.037,2.036,.981,body)
                for x,r,col in [(.121,.29,trim),(.149,.241,wind)]:
                    tube((inner+x-.033,2.65,0),(inner+x,2.65,0),r,col,20)
                box(inner+.142,2.138,-.291,.136,.066,.237,honey)
                for j in range(6):box(inner+.125,1.519+j*.064,0,.026,.036,.637,side)
                box(l-.459,1.677,0,.667,1.163,2.952,body)
                box(l-.542,2.187,0,.811,.111,2.981,'623a28w')
                box(l-.625,2.263,-.667,.388,.307,1.294,slate)
                for j in range(4):
                    z=-1.118+j*.296
                    tube((l-.816,2.251,z),(l-.84,2.251,z),.113,trim,12)
                    tube((l-.84,2.251,z),(l-.85,2.251,z),.082,'34414am',12)
                    tube((l-.86,2.251,z),(l-.86,2.298,z+.041),.008,light,5)
                for j in range(6):
                    box(l-.807,2.256,.201+j*.155,.116,.052,.063,red if j%2 else ink)
                tube((l-1.261,1.097,-.778),(l-1.261,1.648,-.778),.087,steel)
                box(l-1.261,1.65,-.778,.503,.131,.594,'673428w')
                box(l-1.484,1.986,-.778,.103,.741,.568,'683629w')
        _,_,turn,y=plan['park'][kind]
        finish(kind,hero,(xx,zz),-pi/2+plan['hall'][2]+turn).location.z=y
machines()



# Station assets stay in their own frame when the tracks turn.
def rail_asset(key):
    x,z,rot=plan['hall']
    finish(key,hero,(x,z),-pi/2+rot)

def siding():
    start()
    yard=plan['yard']
    timber='65483aw'
    def rail(a,b,c,d):
        dx,dz=c-a,d-b
        run=hypot(dx,dz)
        for y,w,h,color in [(.174,.19,.041,'655148m'),(.235,.069,.108,'6a5546m'),(.293,.103,.044,'b2ada1m')]:
            pts=[(x-s*dz/run*w*.5, y+t*h*.5,z+s*dx/run*w*.5)
                 for x,z in ((a,b),(c,d)) for s,t in ((-1,-1),(1,-1),(1,1),(-1,1))]
            k=add(pts)
            for i in range(4):
                j=(i+1)%4
                poly((k+i,k+j,k+j+4,k+i+4),color)
    for d in yard['tracks']:
        for s in (-1,1):
            rail(-47,d+s*.76,29.8,d+s*.76)
            for x in (-46.26,29.12):
                tube((x,.25,d+s*.77),(x,.98,d+s*.77),.082,'34383am')
                tube((x+(-1 if x>0 else 1),.246,d+s*.77),(x,.91,d+s*.77),.061,'44494bm')
                box(x,1,d+s*.55,.19,.231,1.1,'af3528m')
                box(x,1,d+s*.87,.205,.244,.298,'f7e9d2m')
        for j in range(120):
            x=-46.664+.639*j
            box(x,.101,d,.242,.115,2.91,timber if j%3 else '544139w')
            if -22<x<16:
                for s in (-1,1):
                    box(x,.169,d+s*.76,.22,.052,.371,'473b35m')
    for x,i,j,L in yard['switches']:
        d=yard['tracks'][i]
        span=d-yard['tracks'][j]
        def switch(t):
            return d-span*t*t*(3-2*t)
        for k in range(24):
            for s in (-1,1):
                rail(x+L*k/24,switch(k/24)+s*.76,x+L*(k+1)/24,switch((k+1)/24)+s*.76)
        for j in range(36):
            u=x+(j+.5)*L/36
            box(u,.091,d-span/2,.216,.116,span-2.903,'594333w')
        for r in (-1,1):
            for t in (.34,.66):
                v=d-(.76 if t<.5 else span-.76)+.146*r
                rail(x+L*t-1.18,v,x+L*t+1.18,v)
        # Ground signal and a weighted switch lever, outside the wheels.
        w=d-2.39
        box(x,.178,w,1.047,.244,.78,'767472s')
        tube((x,.27,w),(x,1.34,w),.06,ink,8)
        tube((x,.335,w),(x+.623,.907,w),.03,steel)
        tube((x+.55,.858,w-.078),(x+.55,.858,w+.078),.167,'bd3a28m',12)
        box(x,1.205,w,.066,.355,.662,'edb440m')
        for s in [-1,1]:
            tube((x-.045,1.205,w-.144),(x-.045,1.205+s*.158,w+.114),.043,black,5)
        u=x+1.69
        box(u,.35,w,.39,.61,.404,ink)
        box(u,.668,w,.248,.404,.848,ink)
        for s in [-1,1]:
            tube((u+.1,.69,w+s*.186),(u+.277,.69,w+s*.186),.158,ink,12)
            tube((u+.279,.69,w+s*.186),(u+.294,.69,w+s*.186),.12,'9e382be' if s==1 else '344e57g',12)
    x,z,yaw=yard['frame']
    finish('Sidings',hero,(x,z),yaw)
siding()

def yard_edges():
    # The back fence and maglev beam remain fixed to the park.
    for j in range(20):
        x=-48+j*4.17
        for y,w,h,c in [(.19,.647,.376,'733a32b'),(1.299,.461,1.93,'a35743b'),(2.297,.58,.1,'e2d5b9s'),(2.407,.673,.122,'6d6660s')]:
            box(x,y,-20.54,w,h,w,c)
        if j==19:break
        box(x+2.085,.163,-20.54,3.81,.325,.232,'954535b')
        for y in (.469,1.826,1.986):box(x+2.085,y,-20.54,3.809,.059,.063,'efe1c9m')
        for k in range(17):
            box(x+.345+k*.2175,1.205,-20.54,.04,1.725,.04,'e3dfcbm')
    # CFC-01 has a concrete demonstration beam on its own lawn.
    u,d,_,height=plan['park']['CFC']
    for k in (-8.69,-3.12,3.12,8.69):
        box(u,.13,d+k,2.46,.26,1.082,'8e8c86s')
        box(u,.429,d+k,1.439,.554,.76,'c3bdad')
        box(u,.646,d+k,1.931,.186,.981,'888882s')
    for y,w,h,c in [(.73,1.523,.183,'cfc9bcs'),(.937,.848,.306,'afada5'),(1.151,2.15,.214,'d2cfc6s')]:
        box(u,y,d,w,h,20.32,c)
    for s in (-1,1):box(u+s*.901,height-.023,d,.189,.082,20.33,'48484am')

# Low railway station, with the waiting room on the left and platform on the right.
def museum():
    start()
    wall='f3dfb5';wood='5a3628w';oak='a56540w';lintel='3e2b25w'
    stone='a49a88s';ivory='e8e0ccs';brass='bf8a4dm'
    # The same slope, stair run and platform edge are used by ground.js.
    box(-2,.184,8.47,32,.393,23.66,'79736ds')
    box(-2,.398,8.47,32,.043,23.66,'ac8f77b')
    box(13.62,.428,8.47,.759,.032,23.66,'bbb7a9s')
    box(13.357,.455,8.47,.06,.023,23.66,'376487')
    box(13.062,.451,8.47,.401,.029,23.66,'d8aa46')
    for k in range(4):box(13.20-.093*k,.47,8.47,.032,.019,23.66,'f3c460')
    for i in range(4):
        d=21.532-.352*i;y=.105*(i+1)
        box(.1,y/2,d,8.33,y,.354,'9a9793s')
        box(.1,y-.021,d+.153,8.34,.047,.063,'c4c0b6s')
    for x in (-6.32,-4.25):
        tube((x,.88,24.63),(x,1.283,20.28),.029,steel)
        for j in range(4):
            tube((x,.105*j,24.63-1.45*j),(x,.88+.134*j,24.63-1.45*j),.027,steel)
    face([(-6.32,.011,24.63),(-4.25,.011,24.63),(-4.25,.423,20.28),(-6.32,.423,20.28)],'b4a697s')
    # Waiting room. The end facing the platform passage has open double doors.
    box(-10.354,.435,6.06,14.942,.033,9.341,'d8ba90s')
    for d,sign in [(1.36,-1),(10.76,1)]:
        for y,ht,dep,c in [(.761,.73,.283,'9d836cs'),(1.147,.084,.394,ivory),(3.946,.766,.283,wall),(4.329,.184,.419,wood)]:
            box(-10.37,y,d,15.48,ht,dep,c)
        for j in range(6):
            x=-18.045+3.07*j
            box(x,2.381,d,1.06,2.424,.279,wall)
            box(x,2.959,d+sign*.219,.091,.312,.153,ink)
            tube((x,3.161,d+sign*.21),(x,3.161,d+sign*.503),.023,ink)
            lathe(x,2.728,d+sign*.471,[(0,.052),(.085,.147),(.15,.147)],ink,6)
            lathe(x,2.863,d+sign*.471,[(0,.125),(.223,.162)],'ffdd95e',6)
            lathe(x,3.071,d+sign*.471,[(0,.19),(.127,.048)],ink,6)
            if j==5:continue
            u=x+1.535
            box(u,2.376,d,2.038,2.417,.059,'69523fg' if j%3==1 else '617178g')
            for v in [-1.002,0,1.002]:
                box(u+v,2.379,d,.103,2.404,.25,wood)
            for y in (1.216,2.933,3.537):box(u,y,d,2.061,.107,.248,wood)
            for v in (-.51,.51):box(u+v,3.231,d,.049,.574,.198,wood)
            box(u,1.143,d,2.286,.104,.463,'ccbca2s')
            for s in (-1,1):
                for i in range(5):
                    box(u+s*(.825+.073*i),2.375,d-sign*(.256+.026*(i%2)),.086,2.567,.139,'6d5b4dw' if i%2 else '92745ew')
            box(u,3.684,d-sign*.22,2.613,.12,.21,wood)
    box(-18.19,2.35,6.06,.295,3.868,9.495,wall)
    for s in (-1,1):
        box(-2.568,2.368,6.06+s*3.31,.282,3.889,3.044,wall)
        box(-2.568,.74,6.06+s*3.31,.348,.631,3.102,stone)
        # Door leaves folded back, rails, stiles and bronze pulls.
        for x in (-2.374,-2.746):
            v=6.06+s*2.662
            box(x,1.092,v,.142,1.329,1.69,oak)
            box(x,2.471,v,.081,1.489,1.658,'536677g')
            for j in [-1,0,1]:box(x,2.469,v+j*.798,.159,1.523,.071,wood)
            for y in (1.693,3.227):box(x,y,v,.164,.138,1.72,wood)
            tube((x+.103,1.529,v+s*.66),(x+.103,1.862,v+s*.66),.025,brass)
        box(-2.568,2.021,6.06+s*1.761,.396,3.377,.151,wood)
    box(-2.568,3.883,6.06,.293,.931,3.596,wall)
    box(-2.568,3.398,6.06,.492,.161,3.745,wood)
    # Recessed outdoor compressor with individual slats and a drain line.
    box(-16.543,1.028,11.246,1.41,1.048,.603,'d6d2c2m')
    for j in range(13):box(-16.685,.643+j*.064,11.558,1.001,.035,.054,'7e8281m')
    tube((-15.982,.895,11.355),(-15.367,.714,11.031),.047,ivory)
    # Platform colonnade and a pierced screen beside the covered entrance.
    for x,d in [(u,-1.19) for u in (-17.75,-12.68,-7.61,-2.54,2.53)]+[(2.53,5.3),(2.53,10.76)]:
        for y,w,ht,c in [(.495,.804,.142,stone),(.746,.663,.39,'887866s'),(1,.737,.129,ivory),(2.478,.5,2.837,'c7b499s'),(3.941,.633,.129,stone),(4.117,.798,.231,ivory),(4.312,.899,.16,wood)]:
            box(x,y,d,w,ht,w,c)
        for s in (-1,1):
            for t in (-1,1):
                box(x+.159*t,2.456,d+.251*s,.04,2.499,.038,'968069s')
                box(x+.251*s,2.456,d+.159*t,.038,2.499,.04,'968069s')
    for d in (6.04,10.04):
        for a in (d-.532,d+.532):box(2.53,2.306,a,.214,3.733,.143,ivory)
        for y in (.792,3.724):box(2.53,y,d,.227,.72,1.063,ivory)
        for j in range(4):
            y=1.441+j*.576
            for s in (-1,1):
                for t in (-1,1):tube((2.53,y,d+s*.499),(2.53,y+.302*t,d),.063,ivory,6)
    box(0,3.713,10.855,4.916,1.031,.368,wall)
    box(0,3.702,11.071,2.851,.697,.152,'873527w')
    for y in (3.341,4.057):box(0,y,11.151,2.98,.047,.039,brass)
    box(0,3.774,.512,3.49,.629,.101,'2e4540m')
    for t in (-1,1):tube((1.45*t,4.012,.519),(1.45*t,4.597,.519),.023,steel)
    # Four roof planes, lapped tile courses and the underside visible from below.
    left,right,front,back=-19.54,4.126,12.459,-2.65
    ridge=[(-13.179,6.673,4.904),(-2.23,6.673,4.904)]
    for x in (left,right):box(x,4.424,4.904,.226,.313,15.148,lintel)
    for d in (front,back):box(-7.707,4.424,d,23.849,.313,.203,lintel)
    def lerp(a,b,t):
        return tuple(u*(1-t)+v*t for u,v in zip(a,b))
    for i,(p,q) in enumerate([((left,4.55,front),(right,4.55,front)),((left,4.55,back),(right,4.55,back)),
                              ((left,4.55,front),(left,4.55,back)),((right,4.55,front),(right,4.55,back))]):
        a,b=ridge if i<2 else [ridge[i-2]]*2
        def lower(t):return (t[0],t[1]-.185,t[2])
        face([lower(p),lower(q),lower(b)]+([lower(a)] if i<2 else []),'b37449w')
        for j in range(27):
            l,r=j/27,(j+1)/27
            face([lerp(p,a,l),lerp(q,b,l),lerp(q,b,r)]+([lerp(p,a,r)] if i<2 or j<26 else []),
                 ['5a4c46','514740','63514a','554842'][j%4])
            tube(lerp(p,a,l),lerp(q,b,l),.039,'443b38',5)
        count=88 if i<2 else 56
        for j in range(count):
            t=(j+.5)/count
            # Parallel pantiles stop at the diagonal hips.
            t0=min(t,1-t)
            k=min(1,t0*(3.72 if i<2 else 2))
            u=lerp(p,q,t)
            v=lerp(p if t<.5 else q,a if t<.5 else b,k)
            tube(u,(u[0] if i<2 else v[0],v[1],v[2] if i<2 else u[2]),.044,'776052',5)
        if i<2:
            for u,v in [(p,a),(q,b)]:tube(u,v,.122,'403933',8)
    tube(*ridge,.154,'433935',10)
    # Exposed rafters, trusses and porcelain pendant lights.
    for j in range(11):
        x=-18.031+2.048*j
        y=4.39+min(2.079,(min(x-left,right-x))*.33)
        k=(y-4.39)/.281
        for d,s in ((front,-1),(back,1)):
            tube((x,4.356,d),(x,y-.081,d+s*k),.108,wood,4)
        box(x,y-.068,4.904,.115,.165,max(.172,15.113-2*k),wood)
        if j%2==0:
            box(x,4.291,4.904,.172,.214,15.01,wood)
            for s in (-1,1):
                tube((x,4.331,4.904+s*3.9),(x,y-.116,4.904),.072,oak,5)
            for d in (0,3.95,8.18):
                tube((x,3.771,d),(x,4.233,d),.019,ink,6)
                lathe(x,3.562,d,[(0,.251),(.102,.208),(.161,.069),(.231,.065)],'eae6d7m',10)
                tube((x,3.561,d),(x,3.502,d),.249,'fff5d4e',10,.112)
    for d in (-1.19,1.36,10.76):box(-7.714,4.277,d,23.432,.248,.249,wood)
    rail_asset('RailHall')
museum()

def waiting_room():
    start()
    d=6.06
    for y,w,h,c in [(.494,2.391,.094,'6f706bs'),(.609,1.547,.144,'3f4549m'),(.715,1.792,.073,'242a31m')]:
        box(-11.483,y,d,9.484,h,w,c)
    for t in (-1,1):
        box(-11.483,.762,d+t*.777,9.391,.045,.095,steel)
        for j in range(15):box(-15.9+.633*j,.748,d+t*.769,.081,.052,.252,ink)
    # Horizontal lofts trace two short cars, a rounded overhanging white
    # sill, and a single black wraparound windscreen with a blue accent.
    shell='eeeede';blackglass='101a24m'
    for direction,seam in [(1,-11.36),(-1,-11.585)]:
        def section(x,w,rounding):
            a=[(x-rounding+rounding*cos(t*pi/14),w*sin(t*pi/14)) for t in range(8)]
            a += [(seam+direction*.102,w),(seam+direction*.033,w-.031),(seam,w-.094)]
            return a
        levels=[(.773,3.774,.811,.753,ink),(.888,4.018,.944,.835,blackglass),
                (1.023,4.268,1.057,.96,'cdcec8m'),(1.172,4.343,1.107,.982,shell),
                (1.318,4.377,1.136,.996,shell),(1.413,4.374,1.142,1.081,shell),
                (1.534,4.353,1.144,1.12,shell),(1.753,4.283,1.141,1.136,blackglass),
                (2.191,4.041,1.109,1.194,blackglass),(2.437,3.843,1.068,1.243,blackglass),
                (2.561,3.668,1.014,1.229,blackglass),(2.664,3.449,.938,1.141,shell),
                (2.764,3.17,.774,1.079,shell),(2.809,2.907,.588,.941,shell)]
        for s in (-1,1):
            last=None
            for i,(y,off,w,r,c) in enumerate(levels):
                row=[(u,y,d+s*b) for u,b in section(seam+off*direction,w,r*direction)]
                if last:
                    for j in range(len(row)-1):
                        color='238dcbm' if i==5 and j<4 else c
                        face([last[j],last[j+1],row[j+1],row[j]],color)
                    # Return the curved shell into the flexible joint. The
                    # window mullions follow the glass taper all the way up.
                    face([last[-1],row[-1],(seam,y,d),(seam,last[-1][1],d)],'232832m')
                    if 7<=i<=10:
                        for mid in (.473,1.835):
                            x=seam+mid*direction
                            a=last[7][2]+s*.008
                            b=row[7][2]+s*.008
                            face([(x-.056,last[7][1],a),(x+.056,last[7][1],a),
                                  (x+.056,y,b),(x-.056,y,b)],shell)
                last=row
            for p,q in zip(last,last[1:]):face([(seam,2.809,d),p,q],shell)
            box(seam+1.366*direction,1.866,d+1.125*s,.059,.712,.051,ink)
            box(seam+1.366*direction,1.29,d+1.121*s,.017,.459,.039,'9c9b93m')
    for j in range(5):
        box(-11.565+.047*j,1.768,d,.047,1.874,1.992 if j%2 else 2.041,'303238m' if j%2 else '646565m')
    # Padded, linked waiting chairs and segmented wooden benches outside.
    for s in (-1,1):
        z=d+s*3.77
        for i in range(3):
            u=-15.311+i*4.616
            box(u,.734,z,3.942,.081,.161,steel)
            for j in range(6):
                x=u+(j-2.5)*.647
                box(x,.876,z,.587,.181,.559,'825542w')
                box(x,1.289,z+s*.295,.588,.744,.146,'72442fw' if i%2 else '736058w')
                box(x,1.641,z+s*.288,.563,.067,.157,'9d7251w')
                box(x+.304,1.113,z,.062,.047,.536,steel)
                for k in (-1,1):box(x+.304,.923,z+k*.196,.041,.381,.041,steel)
            for x in (u-1.451,u+1.451):
                box(x,.619,z,.117,.384,.157,steel)
                box(x,.49,z,.158,.089,.634,steel)
    for x in (-15.174,-10.129,-5.077,8.611):
        for k in range(5):
            box(x,.903,.155+.115*k,3.167,.07,.091,'c38e56w')
            box(x,1.026+.113*k,.761,3.167,.087,.063,'c38e56w')
        for a in (x-1.328,x+1.328):
            box(a,.658,.405,.065,.488,.418,slate)
            box(a,1.192,.81,.075,.853,.053,slate)
            box(a,.455,.404,.24,.069,.618,slate)
    rail_asset('WPTrain')
waiting_room()

def station_square():
    start()
    yard_edges()
    wine='993a2dm';paper='f3e8d2';granite='524e4bs'
    # Brick retaining walls, deep planters and their stone cap courses.
    for x,w in [(-12.168,11.664),(9.12,9.744)]:
        box(x,.588,20.38,w,1.174,1.946,'974d3eb')
        box(x,1.191,20.38,w+.096,.108,2.052,granite)
        box(x,1.245,20.38,w-.279,.073,1.684,'48362as')
        for u in (x-w/2+.221,x+w/2-.221):
            box(u,.687,20.38,.506,1.361,2.016,'8c4438b')
            box(u,1.386,20.38,.61,.119,2.144,granite)
    # Freestanding white frames and the much thinner red display fence.
    for u in (-5.37,4.23):
        d=16.88
        for s in (-1,1):
            for t in (-1,1):box(u+s*.662,1.789,d+t*.381,.079,2.723,.079,paper)
            for y in (.511,3.137):
                box(u,y,d+s*.381,1.444,.094,.093,paper)
                box(u+s*.662,y,d,.094,.094,.822,paper)
        box(u,1.767,d+.289,1.277,1.997,.089,wine)
        box(u,.508,d,1.459,.147,.991,'9f9180s')
    for x,w in [(-12,7.8),(10.38,6.18)]:
        for y in (.972,2.534):box(x,y,12.357,w,.086,.083,wine)
        for j in range(4):
            u=x+w*(j/3-.5)
            box(u,1.569,12.357,.083,2.314,.092,wine)
            box(u,.475,12.357,.361,.107,.524,granite)
            if j!=3:box(u+w/6,1.743,12.361,w/3-.195,1.34,.092,paper)
    # Abstract patinated memorial figure. Folded coat, long stride and scroll.
    x,d=6.21,13.563
    for y,w,h,c in [(.51,1.873,.166,'a6a09as'),(.65,1.586,.167,'252930m'),(1.089,1.462,.758,'202329m'),(1.526,1.552,.122,'161d23m')]:
        box(x,y,d,w,h,w*.843,c)
    bronze='483e31m';shade='302f28m';lit='71644cm'
    def P(a,y,z):return (x+a,1.586+y,d+z)
    def limb(a,b,w,t,c=bronze):
        tube(P(*a),P(*b),w,c,9,t)
    for s in (-1,1):
        limb((.127*s,.907,0),(.158*s,.504,.143*s+.103),.156,.111,shade)
        limb((.158*s,.509,.143*s+.103),(.202*s,.105,.377*s),.119,.081)
        limb((.202*s,.102,.377*s-.062),(.202*s,.063,.377*s+.187),.093,.078,shade)
    lathe(x,1.586,d,[(.726,.333),(.927,.304),(1.271,.218),(1.522,.309),(1.611,.144)],bronze,10)
    limb((0,1.533,.026),(0,1.743,.079),.107,.119,shade)
    lathe(x,3.254,d+.089,[(0,.064),(.055,.133),(.226,.144),(.299,.108),(.325,.039)],bronze,12)
    limb((0,1.813,.174),(0,1.846,.27),.031,.021,lit)
    limb((0,1.908,.072),(0,1.987,.06),.146,.084,shade)
    for y in (.962,1.048,1.139,1.217):
        limb((0,y,.25),(0,y,.306 if y<1 else .277),.016,.015,lit)
    for s in (-1,1):
        limb((s*.249,1.493,0),(s*.359,1.211,-.119*s),.104,.078)
        limb((s*.359,1.211,-.119*s),(s*.33,1.027,-.253*s+.106),.086,.056)
        limb((s*.33,1.049,-.253*s+.106),(s*.318,.927,-.253*s+.153),.056,.049,lit)
        limb((s*.159,1.566,.196),(0,1.224,.236),.032,.028,lit)
    limb((-.516,1.101,.324),(-.206,.931,.469),.042,.042,lit)
    # Lanterns by the steps and at the far end of the platform.
    for x,z in [(-7.138,22.07),(5.26,22.07),(-22,9.26),(12.32,6.8)]:
        lathe(x,0,z,[(0,.222),(.228,.193),(.298,.157),(.727,.133),(.867,.075),(3.258,.059),(3.306,.25)],ink,8)
        lathe(x,0,z,[(3.295,.198),(3.889,.296)],'ffe6ace',6)
        lathe(x,0,z,[(3.874,.36),(4.047,.149),(4.17,.038)],ink,6)
        for j in range(6):
            a=j*pi/3
            tube((x+.187*cos(a),3.302,z+.187*sin(a)),(x+.294*cos(a),3.888,z+.294*sin(a)),.017,ink,5)
    rail_asset('ParkCourt')
station_square()

start()
# One double desk with two bent-wood seats, book rack and notebooks.
box(0,.785,0,1.62,.071,.543,'c38b51w')
for s in [-1,1]:
    for z in [-.19,.19]:tube((.738*s,0,z),(.738*s,.77,z),.026,steel)
    for i in [-1,1]:tube((.404*s+i*.222,.024,.612),(.404*s+i*.222,.772,.648),.023,slate)
    box(.406*s,.444,.547,.522,.056,.416,'af6036w')
    box(.406*s,.753,.729,.522,.217,.045,'bb7542w')
    box(.73*s,.055,.218,.081,.067,1.1,slate)
box(0,.589,-.209,1.559,.318,.053,'954932w')
box(0,.607,.094,1.43,.038,.262,steel)
box(.392,.835,.034,.322,.026,.188,'355276')
box(.392,.851,.034,.296,.014,.176,'ffebd1')
finish('Desk',loc=(535,87))

# Static mesh library only. The scene assembler also uses the browser geometry.
if '--check' in sys.argv:
    original=json.loads((root/'models'/'bank.json').read_text(encoding='utf8'))
    diff=[name for name in set(bank)|set(original) if bank.get(name)!=original.get(name)]
    if diff: raise RuntimeError('Mesh bank mismatch: '+', '.join(sorted(diff)))
else:
    out=root/'build'/'models'/'bank.json'
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text(json.dumps(bank,separators=(',',':'))+'\n',encoding='utf8')
print('Mesh library:',len(bank),'assets')
