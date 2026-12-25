 // Anchors identify the place in the atlas. A walking pose is intentionally
 // different: it must be in a reachable aisle, facing the point of interest.
 const landmarks=[
  ['west','校门','gate',[30,-2,14],'西门门岗、步行廊与校名红拱。向东沿扬华大道可到犀湖。','西大门 新西门 红拱'],
  ['lib','教学','book',[585,-199,31],'沿正门宽阶走进门廊，或从阅览室的落地窗望向犀湖。','图书馆广场 阅览室 自习室'],
  ['train','地标','train',[783,550,15],'从七教对面的园门进入，沿轨道看蒸汽机车、电力机车和磁浮展车。','铁路 机车博物馆 展厅 月台'],
  ['study','教学','building',[571,27,65],'湖畔塔楼、玻璃顶中庭与一间可步入的教室。','三教 3教 3号教学楼 3号楼 中庭 教室'],
  ['plane','地标','plane',[532,94,5],'二教和三教之间的两架教学展机，沿路可看见红白色的 510 号机。','双机 飞机场 航空 510 喷气机 螺旋桨'],
  ['ten','生活','dorm',[252,88,22],'宿舍入口面向小院。门廊两边分别是晾衣架和草坪。','十栋 10栋 天佑斋10号楼 宿舍'],
  ['shore','地标','wave',[453,-210,0],'站在西岸看图书馆的弧形立面，沿湖向南可到 X 桥。','犀湖 湖畔 湖面'],
  ['gym','运动','sport',[314,-148,24],'体育馆的浅色穹顶与西侧的室内运动场馆群。','体育馆场馆'],
  ['grove','地标','tree',[181,12,6],'从西门通往犀湖的校园主路，两侧种着银杏。','扬华大道 银杏路'],
  ['south','校门','gate',[744,698,13],'沿承唐路向北可以到达机车博物园。','南大门 承唐路'],
  ['east','校门','gate',[1398.36,-34.91,10],'林荫步道通向工程训练中心和实验楼群。','东大门'],
  ['north','生活','dorm',[162,-555,24],'北区宿舍、食堂和商业街之间的步行区。','北区宿舍'],
  ['food','生活','bowl',[62,148,14],'三食堂旁的连廊通向南区宿舍院落。','3食堂 三食堂（粟园）'],
  ['six','生活','bowl',[693,-466,14],'弧形餐厅外是步行广场，沿路通向北侧教学楼。','6食堂'],
  ['court','运动','track',[186,-277,4],'环形跑道、主看台与北区球场。','北区操场 北区田径场 北区运动场'],
  ['southField','运动','track',[136,636,5],'南区跑道和足球场，沿场边小路可回到宿舍区。','南区操场 南区田径场 南区运动场'],
  ['belfry','地标','bell',[594,-628,12],'北边林间空地上的钟亭，屋檐下悬着铜钟。','钟楼 大钟'],
  ['front','教学','building',[858,-250,45],'行政楼群与图书馆前的草坪相邻。','行政楼 办公楼'],
  ['class8','教学','building',[535,-462,24],'八教位于北侧教学区，南边是图书馆。','八教 8教 8号教学楼'],
  ['lab','教学','lab',[1133,-192,23],'东侧的实验教学楼群，包括工程训练中心的两栋建筑。','工程训练中心 实验室 实训'],
  ['motto','地标','wall',[726,415,6],'承唐路一带的石刻景墙，往南可到机车博物园。','竢实扬华 校训墙'],
  ['x','地标','bridge',[462,129,4],'两组桥面在水上交会，连接湖岸和教学区。','X桥 交叉桥'],
  ['rainbow','地标','bridge',[453,271,8],'红色双拱横跨水道，从桥侧能看见完整弧线。','红桥 红拱桥'],
  ['garden','地标','bridge',[453,400,5],'连接沿湖步道与南区的小桥。','花园桥']
 ];
 const catalog=landmarks.map(([id,kind,icon,anchor,note,keywords])=>
  Object.assign(named[id],{kind,icon,anchor,note,keywords,featured:true}));
 const linkNames={'天佑斋10号楼':'ten','3号教学楼':'study','8号教学楼':'class8','三食堂（粟园）':'food','六食堂':'six',
  '图书馆':'lib','机车博物园':'train','体育馆':'gym','综合楼':'front'};
 const chineseNumbers=['','一','二','三','四','五','六','七','八','九','十','十一'];
 const related=new Map();
 for(const [i,b] of plan.buildings.entries()){
  if(!b.n)continue;
  const known=named[linkNames[b.n]];
  if(known){related.set(b,known);continue}
  const [x,z]=b.c, kind=({food:'生活',dorm:'生活',tall:'生活',sport:'运动',stand:'运动'})[b.k]||'教学';
  const icon=({food:'bowl',dorm:'dorm',tall:'dorm',sport:'sport',stand:'track',lab:'lab'})[b.k]||'building';
  const no=parseInt(b.n), keywords=b.k==='school'?chineseNumbers[no]+'教 '+no+'教 '+chineseNumbers[no]+'号教学楼':b.n.replace('号楼','栋');
  const s={id:'building-'+i,n:b.n,kind,icon,anchor:[x,z,b.h],keywords,building:b,
    note:'底图中的建筑轮廓。可转动视角查看外立面，或从附近的室外步道观察。'};
  catalog.push(s);named[s.id]=s;related.set(b,s)
 }
 const moreViews={
  west:[['红拱',17,-3.3,.033,.165],['门岗',-17.35,15.5,0,.054],['校外',-42.9,.56,-.021,.056]],
  ten:[['正门',235.42,88.28,-.018,.131],['晾衣区',238.53,88.18,-1.498,.228],['草坪侧',238.23,90.44,1.16,.263]],
  lib:[['正门',682.989,-181.417,3.218,.191],['广场',651.185,-181.897,.156,.014],['旗台',939.575,-117.991,3.301,.243],['门廊',...named.lib.p,named.lib.yaw,.082]],
  plane:[['展区',547.852,77.633,2.422,.08],['双机',530.774,79.439,1.439,.045],['机头',547.072,84.553,2.404,.054]],
  study:[['广场',506.6,32.25,-.124,.31],['中庭',565.64,24.4,-.132,.324],['湖畔',434.5,-39.76,.635,.206]],
  train:[['展厅',...named.train.p,hallIn,.142],['园门',...parkGate.plan(0,8),hallIn,.035],['月台',...named.board.p,cabIn,.167]],
  south:[['校外',744,718,-1.57,.218],['校内',744,669,1.57,.1]]
 };
 // Resolve a public path on the outside of a building, avoiding its courtyard.
 // Prefer wider paved surfaces to a spot close to the wall.
 function landing(s){
  if(s.p)return s;
  const b=s.building,[x,z]=b.c;
  let best=null,quality=Infinity;
  for(let i=0;i<48;i++){
   const t=i*TAU/48,dx=cos(t),dz=sin(t);
   let wall=0;
   for(let j=0;j<b.p.length;j++){
    const [a,d]=b.p[j],[c,e]=b.p[(j+1)%b.p.length];
    const cross=dx*(e-d)-dz*(c-a);
    if(abs(cross)<1e-6)continue;
    const q=((a-x)*dz-(d-z)*dx)/cross;
    if(q>=0&&q<=1)wall=max(wall,((a-x)*(e-d)-(d-z)*(c-a))/cross)
   }
   const goal=clamp(b.h*.87,11,27);
   for(let r=wall+5;r<wall+61;r+=1.5){
    const u=x+r*dx,v=z+r*dz,score=abs(r-wall-goal)+(fee(u,v)<130?25:0)+r*.13;
    if(score>=quality||!can(u,v)||!can(u+.9,v)||!can(u-.9,v)||!can(u,v+.9)||!can(u,v-.9))continue;
    if(!clearLine([u,v],[x+(wall+3.5)*dx,z+(wall+3.5)*dz]))continue;
    quality=score;best=[u,v]
   }
  }
  s.p=best||safeNear(...b.p[0]);s.yaw=bearing(s.p,b.c);s.tilt=clamp(Math.atan2(b.h*.34,between(s.p,b.c)),.06,.42);
  return s
 }
 function views(s){
  landing(s);
  return moreViews[s.id]||[['外景',...s.p,s.yaw,s.tilt]]
 }
