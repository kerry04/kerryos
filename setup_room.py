"""Restore the pre-existing deployment assets without replacing edits."""
import hashlib,json,pathlib,subprocess,urllib.request
root=pathlib.Path(__file__).resolve().parent
for name,expected in json.loads((root/'art/originals.json').read_text()).items():
    path=root/name
    data=path.read_bytes() if path.exists() else urllib.request.urlopen('https://kerryobai.vercel.app/'+name,timeout=60).read()
    if hashlib.sha256(data).hexdigest()!=expected:raise SystemExit('Unexpected asset version '+name)
    if not path.exists():
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(data)
if not (root/'vendor/three/build/three.module.js').exists():
    subprocess.run(['npm','install','--ignore-scripts','--no-audit','--no-fund','--prefix',str(root/'vendor'),'three@0.184.0'],check=True)
    (root/'vendor/three').symlink_to('node_modules/three',target_is_directory=True)
