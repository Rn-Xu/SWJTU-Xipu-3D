"""Check the release and optionally package an explicit list of public files."""
import argparse
import hashlib
import json
import re
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED, ZIP_STORED

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = {
    '': '.gitattributes .gitignore LICENSE LICENSE-MODELS.md README.md index.html',
    'data': 'osm-public.json osm-relations.json',
    'models': 'Xipu.blend bank.json layout.json SHA256SUMS',
    'web': 'mark.svg style.css viewer.js campus.js',
    'vendor': 'LICENSE.txt three.min.js',
    'docs': 'BUILD.md MODELS.md PLACES.md PUBLISHING.md SOURCES.md',
    'src': ('core.js shaders.js ground.js architecture.js streets.js places.js landscape.js '
            'interiors.js routes.js mobility.js catalog.js atlas.js walk.js engine.js'),
    'tools': ('plan.py meshes.py assemble.py verify_blend.py release.py build.mjs browser.mjs '
              'capture.mjs portable.mjs snapshot.mjs catalog.mjs smoke.mjs routes.mjs terrain.cjs'),
}
FILES = sorted((Path(folder)/f).as_posix() for folder,names in PUBLIC.items() for f in names.split())
MODELS = ['models/Xipu.blend','models/bank.json','models/layout.json','web/campus.js']
BASIS = MODELS+[f for f in FILES if f.startswith(('data/','src/'))]

def require(condition, message):
    if not condition:
        raise SystemExit(message)

def path_for(name):
    path=ROOT/name
    require(path.is_file() and path.resolve()==path and not path.is_symlink(),'Missing or linked file: '+name)
    return path

def digest(data):
    return hashlib.sha256(data).hexdigest()

def manifest():
    return ''.join(digest(path_for(f).read_bytes())+'  '+f+'\n' for f in BASIS)

def check():
    rules=['/*']
    for directory,files in PUBLIC.items():
        prefix='/'+directory+'/' if directory else '/'
        if directory:
            rules.extend(['!'+prefix,prefix+'*'])
        rules.extend('!'+prefix+file for file in files.split())
    entries=[line for line in path_for('.gitignore').read_text(encoding='utf8').splitlines()
             if line and not line.startswith('#')]
    require(entries[:len(rules)]==rules and not any(x.startswith('!') for x in entries[len(rules):]),
            'Git inclusion rules do not match the release list.')
    require(path_for('models/SHA256SUMS').read_text(encoding='utf8')==manifest(),
            'Geometry or scene sources differ from models/SHA256SUMS. Review the changed copy first.')
    allowed={'name','name:zh','leisure','bridge','highway','sport','building','landuse','natural'}
    for f in ('data/osm-public.json','data/osm-relations.json'):
        osm=json.loads(path_for(f).read_text(encoding='utf8'))
        require(set(osm)=={'elements','attribution'} and 'ODbL' in osm['attribution'],f)
        for obj in osm['elements']:
            require(set(obj)<={'id','type','tags','geometry','members'} and set(obj.get('tags',{}))<=allowed,f)
            for m in obj.get('members',[]):
                require(set(m)<={'ref','role','geometry'},f)
            for part in [obj]+obj.get('members',[]):
                require(all(set(p)=={'lat','lon'} for p in part.get('geometry',[])),f)
    for f in FILES:
        path=path_for(f)
        data=path.read_bytes()
        require(data,'Empty file: '+f)
        require(path.suffix.lower() not in {'.jpg','.jpeg','.png','.webp','.heic','.gif','.mov','.mp4','.mp3','.wav'},'Unexpected media: '+f)
        if f.endswith('.blend'):
            require(data[:4]==b'\x28\xb5\x2f\xfd' or data.startswith(b'BLENDER'),'Invalid Blender header')
            continue
        txt=data.decode('utf8')
        if f not in ('tools/release.py','tools/snapshot.mjs'):
            require(not re.search(r'/(?:Users|home)/[^/\s]+/|[A-Za-z]:\\Users\\|file:///(?!/)',txt),
                    'Local path in '+f)
            require(not re.search(r'(BEGIN [A-Z ]*PRIVATE KEY|data:image/[^;]+;base64,[A-Za-z0-9+/]{120})',txt),
                    'Unexpected embedded material in '+f)
        if f.startswith('src/') or f in {'web/viewer.js','web/style.css','web/mark.svg'}:
            require(not re.search(r'\.(?:jpeg|jpg|webp|heic|avif|gif|png)\b|data:image/',txt,re.I),
                    'Unexpected image source in '+f)
        if f.endswith('.md'):
            for target in re.findall(r'\]\(([^)\s]+)\)',txt):
                if target.startswith(('https://','#')):
                    continue
                dest=(path.parent/target.split('#')[0]).resolve()
                require(dest.is_relative_to(ROOT) and dest.relative_to(ROOT).as_posix() in FILES,
                        'Broken package link: '+f+' -> '+target)
        if f=='index.html':
            require(set(re.findall(r'<img\s+[^>]*?src="([^"]+)"',txt))=={'web/mark.svg'},'Unexpected image')
            for item in re.findall(r'\bsrc="([^"]+)"',txt):
                require(item in FILES,'Unlisted viewer resource')
            require("connect-src 'none'" in txt and 'CC BY 4.0' in txt and 'OpenStreetMap' in txt,f)
    print('Checked',len(FILES),'public files and',len(BASIS),'model checksums.')

def package():
    dest=ROOT/'build'
    require(dest.resolve()==dest,'Unexpected build directory')
    dest.mkdir(exist_ok=True)
    archive=dest/'SWJTU-Xipu-3D.zip'
    require(not archive.is_symlink(),'Unexpected archive link')
    prefix='SWJTU-Xipu-3D/'
    with ZipFile(archive,'w') as out:
        for f in FILES:
            info=ZipInfo(prefix+f,date_time=(2026,12,25,0,0,0))
            info.create_system=3
            info.external_attr=0o100644<<16
            info.compress_type=ZIP_STORED if f.endswith('.blend') else ZIP_DEFLATED
            out.writestr(info,path_for(f).read_bytes())
    with ZipFile(archive) as z:
        require(z.namelist()==[prefix+f for f in FILES] and z.testzip() is None,'Archive integrity error')
        for f in FILES:
            require(digest(z.read(prefix+f))==digest(path_for(f).read_bytes()),'Archive mismatch: '+f)
    print('Verified build/'+archive.name,archive.stat().st_size,'bytes')

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    flags=p.add_mutually_exclusive_group()
    flags.add_argument('--check',action='store_true',help='Verify only (default)')
    flags.add_argument('--zip',action='store_true',help='Write a verified release archive under build/')
    flags.add_argument('--manifest',action='store_true',help='Print a proposed baseline without changing the original')
    args=p.parse_args()
    if args.manifest:
        print(manifest(),end='')
    else:
        check()
        if args.zip:
            package()
