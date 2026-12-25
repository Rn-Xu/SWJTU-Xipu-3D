"""Produce the local metric mesh plan. Map data © OpenStreetMap contributors, ODbL.
Origin = midpoint of the two west entry lanes. +x along Yanghua, +z towards the south dorms.
The viewer uses relative coordinates. This file is not a surveying or navigation product.
"""
from pathlib import Path
import json, math, re, collections, sys
root=Path(__file__).resolve().parents[1]
get=lambda name:json.loads((root/'data'/name).read_text(encoding='utf8'))['elements']
ways=get('osm-public.json')
rels=get('osm-relations.json')
def point(g):
    x=(g['lon']-103.98361)*95687+416.4
    z=(30.76624-g['lat'])*110865-199.5
    return [round(.829*x-.559*z,2),round(.559*x+.829*z,2)]
def shape(e):
    ps=[]
    for node in e.get('geometry',[e]):
        a=point(node)
        if not ps or math.dist(a,ps[-1])>.035: ps.append(a)
    return ps
def ring(e):
    ps=shape(e)
    if ps and ps[0]==ps[-1]:ps.pop()
    return ps
def center(pts):
    x,z=zip(*pts)
    return [round((min(x)+max(x))/2,1),round((min(z)+max(z))/2,1)]
boundary=ring(next(e for e in ways if e['id']==207566638))
def within(p):
    x,z=p
    return sum(1 for (a,b),(u,v) in zip(boundary,boundary[1:]+[boundary[0]]) if (z<b)!=(z<v) and a+(u-a)*(z-b)/(v-b)>x)%2==1
plan=dict(edge=boundary,roads=[],buildings=[],water=[],sport=[],green=[])
plan['plazas']=[]
def building(e,p,holes):
    t=e['tags']
    name=t.get('name',t.get('name:zh','')).replace("西南交大犀浦","").replace("西南交通大学犀浦校区","")
    x,z=center(p)
    if not within([x,z]) or len(p)<3:return
    if -14<x<15 and abs(z)<29:return
    # The roof across Yanghua Avenue is replaced with the custom arch, not a flattened canopy.
    if abs(x-54.3)<1 and abs(z+2)<1 and t['building']=='roof':return
    if name=='北区商业街' and e['type']=='way':return
    k='lab'
    h=14.0
    if name.startswith('天佑斋'):k='dorm';h=20.6
    elif name.startswith('鸿哲斋'):k='tall';h=39.0
    elif '教学楼' in name:k='school';h=22
    elif '图书馆' in name:k='library';h=26
    elif '食堂' in name or '生活服务' in name or '商业' in name:k='food';h=12.6
    elif name=='综合楼':k='office';h=44
    elif t['building'] in ('roof','grandstand') or (190<x<320 and -135<z<-60 and not name):k='shed';h=4
    elif name in ('体育馆','游泳馆','羽毛球馆','乒乓球馆','健美操馆'):k='sport';h=14.4
    elif not name and max(max(a)-min(a) for a in zip(*p))<30:k='small';h=4.2
    # The Xipu plan numbers two east teaching blocks on the existing footprints.
    if name in ('电气馆','交通运输与磁悬浮实验室'):
        name='10号教学楼' if name=='电气馆' else '11号教学楼'
        k='school';h=21
    if name=='体育馆':k='arena';h=22
    if name=='图书馆':h=27.9
    if k=='sport':h={'游泳馆':12.8,'羽毛球馆':13.6,'乒乓球馆':11.6,'健美操馆':11.2}[name]
    if abs(x-790.2)<.2 and abs(z-562.3)<.2:
        k='museum';name='机车博物园';h=6.73
    if name=='机械学院馆外实验室':k='lab'
    if not name and abs(x-67.2)<1 and abs(z+646.3)<1:name='北区商业街';k='food'
    if not name and k=='shed' and abs(x-114.8)<1 and abs(z+250.5)<1:
        k='stand';h=18.8;name='主体育场看台'
    if not name and k=='lab' and 940<x<1080 and 0<z<240:
        name='深水大跨桥梁实验室' if x>1020 else '磁技术实验室' if z<185 else '综合实验楼'
    plan['buildings'].append(dict(n=name,k=k,c=[x,z],p=p,h=h,holes=holes))
for e in ways:
    if e['type']!='way':continue
    t=e['tags'];p=shape(e);x,z=center(p)
    if 'building' in t:building(e,ring(e),[])
    if 'highway' in t and len(p)>=2:
        w={'living_street':5.5,'residential':8.1,'cycleway':3.8,'path':2.1,'footway':2.6,'pedestrian':4.8,'service':4.5,'tertiary':9}.get(t['highway'],2.8)
        if t.get('highway')=='pedestrian' and p[0]==p[-1]:
            if within([x,z]):plan['plazas'].append(dict(id=e['id'],p=ring(e)))
            continue
        plan['roads'].append(dict(p=p,w=w,b=int('bridge' in t),id=e['id']))
    if t.get('natural')=='water' and within([x,z]):plan['water'].append([ring(e)])
    if t.get('leisure') in ('pitch','track','swimming_pool','stadium') and not 'building' in t:
        plan['sport'].append([t['leisure'],t.get('sport',''),ring(e)])
    if t.get('landuse') in ('forest','grass','flowerbed'):plan['green'].append([t['landuse'],ring(e)])
for e in rels:
    t=e['tags']
    outside=[ring(m) for m in e['members'] if m['role']=='outer']
    inside=[ring(m) for m in e['members'] if m['role']=='inner']
    for p in outside:
        if len(p)<3:continue
        if t.get('natural')=='water' and within(center(p)):plan['water'].insert(0,[p]+inside)
        if 'building' in t:building(e,p,inside)
# Align the public 2048 x 1434 master plan (west at the bottom) to the
# existing local frame. Read-off pixels are approximate, not survey points.
# Keep OSM coordinates intact for all footprints it already supplies.
anchors=[
 (0,0,1264,1324),(255.4,88,1344,1104),(311.7,-146.7,1136,1058),
 (339.9,55.3,1311,1033),(337,174.6,1414,1033),(170,-232.7,1061,1178),
 (116.3,695.6,1866,1226),(217.6,469.5,1675,1135),(136.6,-778,583,1210),
 (136.4,-488.7,843,1207),(534,-462.3,867,864),(576.2,27.8,1288,829),
 (590.1,176.5,1418,818),(857.5,-249.8,1048,577),(792.3,435.4,1641,642),
 (1160.5,-255.9,1042,312),(1405.4,-34.5,1236,115)]
src=[complex(z,-x) for x,z,_,_ in anchors]
dst=[complex(u,v) for _,_,u,v in anchors]
a=sum(src)/len(src);b=sum(dst)/len(dst)
s=sum((i-a).conjugate()*(j-b) for i,j in zip(src,dst))/sum(abs(i-a)**2 for i in src)
origin=b-s*a
def from_sheet(u,v):
    q=(complex(u,v)-origin)/s
    return [round(-q.imag,2),round(q.real,2)]
err=[abs(i*s+origin-j) for i,j in zip(src,dst)]
assert max(err)<12
print('Sheet fit: %d approximate anchors, median %.1f px, max %.1f px'%(len(src),sorted(err)[len(src)//2],max(err)))
def infill(n,k,h,outline):
    p=[from_sheet(*pair) for pair in outline]
    assert within(center(p)),n
    plan['buildings'].append(dict(n=n,k=k,c=center(p),p=p,h=h,holes=[],reference='sheet'))
# Curved dining hall south of the north entrance plaza. Replace the garden
# paths covered by the newer floor plate with its perimeter footway.
infill('六食堂','food',12.2,[(823,755),(844,738),(869,716),(893,688),(898,710),(897,728),(893,744),(882,756),(867,762),(844,766),(832,766)])
# The three separate dormitory wings between the southern end of the lake
# and the courts. Numbers are from the campus plan.
infill('鸿哲斋1号楼','tall',34,[(1604,1020),(1623,1020),(1623,1039),(1616,1039),(1616,1032),(1604,1032)])
infill('鸿哲斋2号楼','tall',34,[(1538,1026),(1594,1026),(1594,1043),(1575,1043),(1575,1038),(1551,1038),(1551,1045),(1538,1045)])
infill('鸿哲斋3号楼','tall',34,[(1587,1065),(1613,1065),(1613,1049),(1628,1049),(1628,1072),(1617,1083),(1587,1083)])
# OSM 207596107 records the former construction parcel, not the buildings.
# Trace the two masses independently on the campus sheet. Keep the north
# edge inside the parcel and a six-metre opening below the raised link.
infill('大学生创新创业教育中心','innovation',30,[(894,1043),(910,1025),(944,1055),(936,1092),
                                            (911,1073),(911,1108),(938,1116),(929,1137),(894,1125)])
infill('双创中心多功能厅','innovation',29,[(950,1048),(985,1022),(1010,1040),(1002,1086),
                                        (971,1113),(945,1095)])
def inside_footprint(pt,p):
    x,z=pt
    return sum(1 for (a,b),(u,v) in zip(p,p[1:]+p[:1]) if (z<b)!=(z<v) and a+(u-a)*(z-b)/(v-b)>x)%2==1
recent=[f['p'] for f in plan['buildings'] if f.get('reference')=='sheet']
def intersects_footprint(r):
    for (x,z),(u,v) in zip(r['p'],r['p'][1:]):
        for i in range(17):
            if any(inside_footprint((x+(u-x)*i/16,z+(v-z)*i/16),p) for p in recent):return True
    return False
plan['roads']=[r for r in plan['roads'] if r['w']>3 or not intersects_footprint(r)]
# Mark short walking links separately from the mapped paths. In particular,
# no diagonal shortcut across the lawn between Yanghua and no. 10.
for w,p in [
 (10,[[-49,8],[-12,8]]),(10,[[-49,-8],[-12,-8]]),
 (3.6,[[243.1,46],[242.4,71.7]]),(3.6,[[242.5,111.3],[242.86,139.73]]),
 (3.2,[[235.42,88.28],[242.44,88.28]]),(3,[[91.1,85],[120.2,84.6]]),
 (3.6,[[390,86],[408,59],[412,24],[415,3],[423,-44],[427,-96],[426,-142],[418,-192],[390,-248]]),
 (4,[[390,-136],[434,-136]]),(4,[[380,143],[399,129],[408,59]]),
 (3,[[633,-484],[641,-464],[648,-445],[653,-433],[670,-418],[706,-414],[723,-414]]),
 (3.5,[[307,301],[321,314],[326,337],[327,368],[329,391],[338,401]]),
 (3.5,[[346,314],[360,323],[362,376],[355,396],[354,405],[379,405]])]:
    plan['roads'].append(dict(p=p,w=w,b=0,link=True))
# The short OSM southern polygon is clipped at both bridges. Keep its two
# recorded banks, and join the ends using curves traced on the campus plan.
# The longer side stream meets the lake arm from the north at the confluence.
def taper(path):
    left=[];right=[]
    for i,(x,z,w) in enumerate(path):
        a,b,_=path[max(0,i-1)];u,v,_=path[min(i+1,len(path)-1)]
        k=w*.5/max(.1,math.hypot(u-a,v-b))
        for bank,s in [(left,1),(right,-1)]:
            bank.append([round(x-s*k*(v-b),2),round(z+s*k*(u-a),2)])
    return left+right[::-1]
south=plan['water'][2][0]
assert south[0]==[36.53,549.79] and south[8]==[200.71,557.46]
west=[(-28,129,9),(-35,170,12),(-28,207,13),(-24,252,12),(-30,309,14),
      (-30,375,15),(-31,458,15),(-29,514,14),(-25,535,14),(-15,548,14),(-1,554,15),(16,556,14)]
# The bridge west of the south sports fields carries the road over a
# northward bend. The sheet puts the confluence *behind* this deck.
w=taper(west);a=len(west)
bend=taper([(191.11,575,14.9),(198.8,590,14.8),(210.3,600.3,15.4),
            (226.2,606.6,15.1),(254.96,608.66,14.7),(279.5,611.1,15.9)])
side=taper([(302.4,616.9,15),(313.78,624.72,15.4),(324.18,647.77,14.8),
            (325.41,701.95,15),(331.21,728.46,14.7),(345.07,749.19,15),
            (379.67,758.37,14.7),(420,741.03,15.2),(448.82,744.45,15.2),
            (471.93,780.16,14),(486.96,814.73,14)])
# Splice the two banks into one continuous polygon without overlapping
# faces, preserving the two islands and every vertex of both OSM banks.
lake=plan['water'][0][0];li=lake.index([297.07,567.82])
assert lake[li+2]==[279.78,567.69]
loop=w[:a]+south[1:8]+bend+[south[8]]+south[9:]+[south[0]]+w[a:]
cut=loop.index(bend[5])
lake[li+1:li+2]=[[299.4,590.75]]+side[::-1]+loop[cut::-1]+loop[:cut:-1]+[[281.81,597.2]]
plan['water'].pop(2)
plan['bankNotes']=['犀湖及南向溪流（南区缺段按校园总图补绘）','老府河']
# The campus aerial shows a continuous apron around both library wings.
# Leave room between the water and the stair towers. The path passes
# below the elevated reading terrace, clear of both rows of piers.
assert lake[89]==[530.78,-277.38]
assert lake[104]==[559.07,-185.56]
lake[89:92]=[[526.9,-278.62],[526.62,-268.37],[531.16,-259.18]]
lake[104:114]=[[551.4,-185.96],[548.3,-178.32],[541.8,-172.5],[535,-167.9],[525.8,-162.6],
    [516.67,-159.5],[511.8,-157.3],[509,-151.8],[508.25,-144.76],[508.64,-139.66]]
roads={r.get('id'):r for r in plan['roads']}
roads[530350941].update(w=2.6,reference='quay',p=[
    [549.79,-315.74],[542,-302.2],[538.2,-292],[531.06,-280.4],
    [530.41,-267.3],[537.1,-257.66],[548.7,-251.2],[556.6,-239.1],
    [561.55,-227.9],[563,-219.75],[561,-215.6],[554,-214.5],
    [553.7,-210],[553.7,-194],[552.04,-189.9],[554.8,-185.15],
    [555.05,-182.15],[548.9,-174.35],[541.9,-167.55],[534.3,-162.4],
    [527.1,-158.9],[515,-155.09],[512.64,-147.2],[512.1,-136.3],
    [514.1,-127.2],[516.6,-114.5],[520,-101.3],[527,-91.5],
    [535,-86.03]])
# The short link into the building interior has no outdoor counterpart.
plan['roads'].remove(roads[1112214514])
# Use the same centre lines to cut the ground-floor openings, the walk
# mask and the covered paths. Do not remove upstairs walls or the roofs.
for name,ids in {
    '2号教学楼':[1112214517,1112214518],
    '4号教学楼':[1110232096,1112214515,1112214516],
    '5号教学楼':[1098823496],
    '图书馆':[207572445],
    '北区商业街':[1098806596,1098806597]
}.items():
    next(b for b in plan['buildings'] if b['n']==name)['passages']=ids
# Public campus sheet and the built scheme: a narrow link below the
# bridge, a court opening north, and the stepped forecourt by the lake.
for w,p in [
    (3.6,[[235,-352],[246,-359],[252,-368],[269,-373],[297,-368.65],[314,-366],
          [331,-365],[351,-369],[369,-369],[387,-369],[404,-366]]),
    (3.1,[[252,-368],[258,-389],[269,-395]]),
    (3.4,[[351,-369],[356,-343],[360,-315],[358,-289],[343,-272],[333,-246],
          [321,-218.2]]),
    (3.2,[[235,-352],[244,-339],[256,-316],[285,-293],[313,-280],[343,-272]]),
    (3.2,[[390,-248],[398,-279],[400,-313],[404,-366],[411,-401],[410,-429]]),
    (3.2,[[360,-315],[374,-315],[400,-313]]),
    (2.8,[[356,-343],[372,-343],[401,-343]])]:
    plan['roads'].append(dict(p=p,w=w,b=0,reference='innovation'))
# The pedestrian spine between the parallel roads. Keep mapped carriageways
# and the breaks at transverse paths, including both ends of the motto wall.
plan['spine']=[[682.5,-72.2],[689.1,-19],[701.3,65.7],[707.9,111.6],
               [721.7,212.7],[728.1,260.2],[740.5,361],[745.09,408.29]]
# Infer short outdoor walks between the surveyed junctions and the edges
# of the teaching blocks. Stop at the facade where no through way is mapped.
for p in [
    [[621.64,281.03],[620.54,286.1],[605.3,283.1],[590.7,280.3]],
    [[618.15,375.71],[617.4,368.9],[589,372.4],[563.8,375.5]],
    [[617.4,368.9],[645,365.4],[675,361.6],[694.8,359.3],[713.16,366.43]],
    [[743.08,312.48],[749.1,311.7],[754.6,350.9],[780.2,350.2],
      [814.1,346.1],[814.51,352.55]],
    [[749.1,311.7],[743.3,273],[745.4,265.1],[766,261.6],[796,257.5],[795.5,253.19]],
    [[792.81,400.85],[800.22,399.54],[818.1,399.2],[832.6,403.1],[823,451],[827,462],[840.45,469.81]],
    [[713.29,-285.09],[719.68,-292.57],[753.5,-286.2],[751.11,-259.08]],
    [[719.68,-292.57],[695.6,-294.2],[679.04,-283.86]],
    [[736.4,-390.45],[734,-378.3],[763.6,-372.6],[764.15,-384.9]]]:
    plan['roads'].append(dict(p=p,w=2.86,b=0,reference='teaching'))
plan['planes']=[[532.3,98.8,2.69],[772.7,601.6,1.08]]
# Seven's frontage, the iron gate and the station plaque share one axis.
# Leave room behind the siding fence for the neighbouring aircraft exhibit.
seven=next(b for b in plan['buildings'] if b['n']=='7号教学楼')
opposite=[(i+j)/2 for i,j in zip(seven['p'][1],seven['p'][2])]
gx,gz=787.25,504.7
gy=math.atan2(opposite[0]-gx,opposite[1]-gz)
def gate_point(u,d):
    return [round(gx+math.cos(gy)*u+math.sin(gy)*d,3),round(gz-math.sin(gy)*u+math.cos(gy)*d,3)]
setback=63
plan['hall']=[gx-setback*math.sin(gy),gz-setback*math.cos(gy),gy+math.pi/2]
def park_point(u,d):
    x,z,offset=plan['hall']
    c,s=math.sin(offset),-math.cos(offset)
    return [round(x+c*u+s*d,5),round(z-s*u+c*d,5)]
# Rail length runs along the right fence, at right angles to the facade.
# Both the meshes and the walking map use these track and turnout centres.
tracks=[-5.63,-11.2,-16.75]
rail_u,rail_d=16.32+tracks[0],27.7
cab_offset=6.146
plan['yard']=dict(frame=[*park_point(rail_u,rail_d),gy-math.pi/2],tracks=tracks,
                  switches=[[-43,1,2,23],[4,0,1,23]],cabOffset=cab_offset)
def on_rail(line,x,reverse=False):
    return [round(rail_u-tracks[line],5),round(rail_d+x,5),math.pi/2 if reverse else -math.pi/2,.315]
plan['park']={
 'Engine':on_rail(2,11.4,True),
 'DF4':on_rail(1,-8.5),
 'SS1':on_rail(0,2.64-cab_offset-rail_d),
 'CFC':[-20.8,19.25,-math.pi/2,1.29]}
plan['exhibits']=[[k,*park_point(u,d)] for k,(u,d,_,_) in plan['park'].items()]
# The station roof extends farther on the waiting-room side of the arch.
museum=next(b for b in plan['buildings'] if b['k']=='museum')
museum['p']=[park_point(u,d) for u,d in [(-19.54,12.459),(4.126,12.459),(4.126,-2.65),(-19.54,-2.65)]]
museum['c']=center(museum['p'])
plan['parkGate']=[gx,gz,gy]
# Go around the adjoining workshop and meet the existing rear fence piers.
plan['parkFence']=[
    [gate_point(-5.42,0),gate_point(-12,0),gate_point(-26,-3),gate_point(-27,-38),
     gate_point(-27,-62.5),gate_point(-39.7,-66.3),gate_point(-49.5,-66.3),
     park_point(-49.5,-20.54),park_point(-48,-20.54)],
    [gate_point(4.74,0),gate_point(9,0),gate_point(27,-1.5),gate_point(32.6,-7),
     gate_point(32.6,-65),park_point(32.6,-20.54),park_point(31.23,-20.54)]]
side_path=roads[536135154]['p']
side_path[1:-1]=[gate_point(-53,-60),gate_point(-52,-85),gate_point(-49,-89)]
seven_walk=[[754.43,475.62],[755.4,483.3],[759.9,486.1],[779.2,483.54],gate_point(0,22)]
park_walk=[gate_point(0,d) for d in [22,14.8,6.5,0,-6]]+[
    park_point(0,d) for d in [31.4,29.2,26.56]]
plan['railWalk']=[[501,77],[500.22,97.4],[514.1,100.3],[514.2,113.7],
                  [526.2,122.6],[589.14,113.61],[637.96,106.62],[676.26,101.14],
                  [694.1,100.3],[706.2,99.1]]+plan['spine'][3:]+seven_walk[:-1]+park_walk+[park_point(0,16.9)]
plan['roads'].append(dict(p=park_walk,w=3.35,b=0,reference='park'))
# Connect Seven's forecourt with both ends of the cross street. Its
# transverse walkway meets the axis of the gate at the edge of the lawn.
plan['roads'].append(dict(p=[[754.43,475.62],[767.9,472.8],gate_point(0,36),
    [811.8,466.1],[827,462]],w=3.4,b=0,reference='teaching'))
for w,p in [(4.4,plan['spine']),(3.8,[[497,33.5],[530,29.2],[555,26.2]]),
            (3,[[499.1,97],[514.1,100.3],[514.2,113.7],[526.2,122.6]]),
            (3.3,[[676.26,101.14],[694.1,100.3],[706.2,99.1]]),
            (3.8,seven_walk),(4.8,[gate_point(0,22),gate_point(0,41)]),
            (4.4,[[756.8,497.71],[743,509.4],[742.6,551.3],[744,565.2],gate_point(36,-77)]),
            (4.2,[[732.7,559.4],[744,565.2]]),
            (3.4,[gate_point(36,-77),gate_point(36,-86),[750,604.3],[752.3,638.9],[744.2,698.7]])]:
    plan['roads'].append(dict(p=p,w=w,b=0,reference='walk'))
# Signposted routes share the same geometry in map, play mode and Blender.
# Ginkgo walks the edge of the south carriageway, then the dogleg to 13.
# The second entrance follows Jinghua and the passage beside the canteen.
plan['approaches']={
 'avenue':[[17,-3.3],[32,4.1],[71,8.4],[81,11.94],[110.3,12.05],[110.5,17.3],
           [97.7,17.4],[97.7,45.5],[165.1,45.7],[243.1,46],[242.4,71.7],[242.45,81.7],[240,88.28],[235.42,88.28]],
 'canteen':[[17,-3.3],[17.9,16.2],[17.9,45.1],[17.9,116],[47.5,115.86],[91.2,115.6],
            [95.4,132.4],[99.2,138.9],[182.78,139.36],[180.2,123.3],[180.2,103.3],
            [180.1,71.7],[205.8,71.6],[232,71.7],[242.4,71.7],[242.45,81.7],[240,88.28],[235.42,88.28]]}
# The dormitory wings in the school plan postdate the old Hongzhe
# through road and one of the courts. Keep the junctions, taking the
# connection around blocks 3 and 1 on the landward side of the stream.
def housing_road(osm_id,points):
    roads[osm_id].update(p=points,reference='housing')
housing_road(207572452,roads[207572452]['p'][:4]+[
    [278,412],[293,425],[326,425],[354,420.3],[367,410.5],[379.57,405.44]])
housing_road(584261692,[[305.51,300.48],[312.65,361.78],[320,381],[326,394],[326,425]])
# Follow the extended east corner of the sixth canteen, reconnecting
# with the original approach before the side lane to the east.
housing_road(531495693,[[732.84,-464.88],[733.8,-447],[740.6,-430.5],
    [740.4,-426.6],[735.5,-422.8],[723.41,-414.43],[719.56,-393.82]])
wing=next(b['p'] for b in plan['buildings'] if b['n']=='鸿哲斋3号楼')
plan['sport']=[s for s in plan['sport'] if not (s[1]=='table_tennis' and inside_footprint(center(s[2]),wing))]
for road in plan['roads']:
    if not road.get('link'):continue
    if road['p'][0]==[307,301]:
        road['p']=[[307,301],[317.6,310],[319,334],[321,363],[320,381],[326,388],[337,388],[337,400]]
    elif road['p'][0]==[346,314]:
        road['p']=[[349,298],[351,314],[360,323],[362,376],[359,395],[359,416.5]]
# Both tips of the crescent stand project across the old road centre
# lines. Carry the two approaches past its outside corners.
housing_road(1098603306,[[157.69,-377.88],[174.4,-383.6],[179,-369],[170.87,-347.34],[201.2,-353.87]])
housing_road(1098603315,[[68.42,-128.54],[80.4,-123.6],[91,-123]]+roads[1098603315]['p'][1:])
# OSM's footway enters the shared court through the ground floor of 3.
next(b for b in plan['buildings'] if b['n']=='天佑斋3号楼')['passages']=[1112214512]
# Short inferred footpaths between mapped access lanes and the open ends
# of the residential courts. Keep the signed west-gate approaches intact.
for p in [
    [[103,-452],[168,-452]],[[103,-543],[168.2,-543.47]],
    [[103,-750],[169,-750]],[[282,-749],[296,-749]],
    [[130,-488],[168,-488],[181,-485],[190,-485]],
    [[130,-592],[168,-592],[190,-592],[190,-613]],
    [[130,-694],[168,-694],[191,-694],[191,-713]],
    [[103,-531],[92,-531]],[[103,-741],[95,-741]],
    [[90.06,177.22],[97,177],[97,221],[117,229]],
    [[163.07,331.51],[152,331],[124,332],[124,350],[159,350]],
    [[102.48,275.64],[96.25,275.64]],[[95.95,410.91],[90,411]],
    [[98.8,148],[86.9,148]],[[91,66],[72,66]],
    [[227,-241],[240,-236],[254.69,-231.47]],
    [[229,-202],[246,-202]]]:
    plan['roads'].append(dict(p=p,w=2.6,b=0,link=True,reference='housing'))
plan['north']=[.559,-.829]
assert sum('天佑斋' in b['n'] for b in plan['buildings'])==22
assert sum('教学楼' in b['n'] for b in plan['buildings'])==11
assert len(set(b['n'] for b in plan['buildings'] if b['n'].startswith('鸿哲斋')))==11
print('Map:', {k:len(v) for k,v in plan.items()},collections.Counter(b['k'] for b in plan['buildings']))

if __name__ == '__main__':
    out=root/'models'/'layout.json'
    if '--check' in sys.argv:
        if json.loads(out.read_text(encoding='utf8')) != plan:
            raise SystemExit('Geometry differs from models/layout.json')
    else:
        out=root/'build'/'models'/'layout.json'
        out.parent.mkdir(parents=True,exist_ok=True)
        out.write_text(json.dumps(plan,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
    print('Plan:',len(plan['buildings']),'buildings,',len(plan['roads']),'paths')
