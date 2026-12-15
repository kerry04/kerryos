"""Run blender -b --factory-startup -P art/interior.py. Dimensions in metres."""
import bpy as b, bmesh, numpy as np, math, os
from pathlib import Path
from math import sin,cos,tau
root=Path(__file__).resolve().parents[1]
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
# Packed longitudinal veneer, with wandering pores and fine fibres
rng=np.random.default_rng(17)
Y,X=np.mgrid[0:512,0:128]
u=X+.95*np.sin(tau*Y/512+X*.12)+.39*np.sin(tau*Y/128+X*.07)
tone=.94+.09*np.sin(u*.69)+.055*np.sin(u*2.31)+.06*np.cos(u*.21)+rng.normal(0,.035,X.shape)
pixels=np.ones((512,128,4),dtype='f')
pixels[:,:,:3]=tone[:,:,None]*[.62,.384,.236]
img=b.data.images.new('Oiled walnut',128,512,alpha=False)
img.pixels.foreach_set(pixels.ravel()); img.update(); img.pack()
mats=[]
def finish(name,hexcode,r=.48,m=0,e=0):
 a=b.data.materials.new(name);a.use_nodes=True
 p=a.node_tree.nodes.get('Principled BSDF').inputs
 c=tuple((i/255)**2.2 for i in bytes.fromhex(hexcode))+(1,)
 a.diffuse_color=c;p['Base Color'].default_value=c;p['Roughness'].default_value=r;p['Metallic'].default_value=m
 if e:
  p['Emission Color'].default_value=c;p['Emission Strength'].default_value=e
 if name=='Walnut':
  n=a.node_tree.nodes.new('ShaderNodeTexImage');n.image=img;n.location=(-480,300)
  a.node_tree.links.new(n.outputs[0],p['Base Color'])
 mats.append(a);return len(mats)-1
wood=finish('Walnut','986043',.39)
black=finish('Carbon felt','191920',.88)
steel=finish('Gunmetal','43474c',.32,.65)
gold=finish('Satin brass','daa461',.3,.72)
cream=finish('Bone','ebdfc8')
red=finish('Sienna','b84c29')
blue=finish('Petrol','256064')
led=finish('Warm diffuser 3000K','ffbb79',.32,0,2.6)
glass=finish('Optics','101722',.12,.38)
groups={}
def frame(label,x,z,a=0):
 global group,ox,oz,C,S
 group,ox,oz,C,S=label,x,z,cos(a),sin(a)
def point(x,y,z):
 return (ox+C*x+S*z,-oz+S*x-C*z,y)
def shape(verts,faces,mat,r=0):
 V,F,M=groups.setdefault((group,r),([],[],[]));k=len(V)
 V.extend(point(*v) for v in verts)
 F.extend(tuple(k+j for j in f) for f in faces);M.extend([mat]*len(faces))
def box(m,x,y,z,w,h,d,r=0):
 shape([(x+i*w/2,y+j*h/2,z+k*d/2) for k in (-1,1) for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))],
 [(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],m,r)
def lathe(m,x,y,path,n=24,cap=True):
 # radius, front depth; profile runs outside to centre
 v=[(x+r*cos(tau*i/n),y+r*sin(tau*i/n),z) for r,z in path for i in range(n)]
 f=[(k+i,k+(i+1)%n,k+n+(i+1)%n,k+n+i) for k in range(0,len(v)-n,n) for i in range(n)]
 if cap:f.append(tuple(range(len(v)-n,len(v))))
 shape(v,f,m)
frame('Listening wall',-3.5,1.05,tau/4)
for lo,hi in ((.465,2.0025),(2.0375,2.678)):
 y=(lo+hi)/2; h=hi-lo
 box(black,0,y,.0025,1.928,h,.005)
 for i in range(-17,18):
  box(wood,i*.055,y,.0115,.041,h,.013,.002)
 for s in (-1,1):
  box(gold,s*.968,y,.01,.008,h,.018,.001)
  box(led,s*.949,y,.007,.005,h,.004)
for s in (-1,1):
 box(wood,s*.81,2.02,.011,.30,.034,.014)
# Floating shelf, recessed light channel, credenza pulls and plinth
box(steel,0,1.995,.16,1.22,.015,.033,.003)
box(led,0,1.985,.169,1.19,.006,.016,.002)
box(gold,0,2.018,.221,1.28,.004,.003)
box(black,0,.056,.22,1.31,.048,.19,.005)
box(gold,0,.437,.421,1.58,.005,.003)
for s in (-1,1):
 box(steel,s*.084,.305,.433,.018,.096,.008,.002)
 box(gold,s*.084,.305,.442,.012,.104,.012,.003)
 box(steel,s*.419,.499,.245,.009,.044,.004)
# Subwoofer trim ring leaves moving diaphragm free
lathe(steel,-1.11,.18,[(.144,.36),(.141,.366),(.122,.366),(.119,.36)],48,False)
lathe(gold,-1.11,.18,[(.134,.3661),(.132,.3663)],48,False)
for i in range(8):
 a=tau*(i+.5)/8
 lathe(black,-1.11+.126*cos(a),.18+.126*sin(a),[(.004,.3661),(.003,.367)],8)
# Split-panel cabinet seams and a fine vented soundbar face
for u in [-.5,0,.5]:
 box(black,u,.27,.4208,.004,.348,.0016)
for side in (-1,1):
 for k in range(29):
  box(steel,side*(.074+.011*k),.495,.2456,.002,.035,.0012)
# Clothbound volumes between game cases and miniature computer
u=.204
for i,(w,h,m) in enumerate([(.043,.206,blue),(.035,.225,cream),(.051,.239,red),(.03,.18,black),(.032,.196,blue),(.045,.22,cream)]):
 x=u+w/2;u+=w+.003;y=2.0375+h/2
 box(cream,x,y,.104,w-.008,h-.008,.133)
 for s in (-1,1):box(m,x+s*(w/2-.002),y,.104,.004,h,.146,.001)
 box(m,x,y,.177,w,h,.01,.003)
 for dy in (.019,.026,h-.02):box(gold,x,2.0375+dy,.1825,w-.006,.003,.001)
 box(black if m==cream else cream,x,y+.018,.183,.006,h*.31,.002)
# Outer rails stay behind glass, bottom badges below active pixels
def bezel(w,h,y):
 for s in (-1,1):
  box(steel,s*(w/2+.007),y,-.01,.004,h+.016,.014,.001)
  box(steel,0,y+s*(h/2+.007),-.01,w+.012,.004,.014,.001)
 box(black,0,y-h/2-.011,-.005,.093,.012,.01,.002)
 for i in range(4):box(gold,(i-1.5)*.005,y-h/2-.011,.0005,.003,.002+.0015*(i%3),.001)
 box(led,.036,y-h/2-.011,.0005,.006,.002,.001)
bezel(1.45,.816,1.3)
frame('Portrait',-2.38,-2.68,.42)
bezel(.3,.52,1.16)
frame('Workstation',-1.6,-2.82)
bezel(.62,.349,1.3295)
box(steel,0,.757,-.03,.226,.014,.168,.004)
box(steel,0,.812,-.06,.063,.06,.033,.004)
box(gold,0,.837,-.06,.065,.006,.035,.001)
box(black,0,.964,-.049,.024,.195,.003)
# Camera and task light with end caps
box(black,0,1.533,-.016,.084,.032,.034,.007)
lathe(steel,0,1.533,[(.013,.001),(.012,.005),(.009,.005)])
lathe(glass,0,1.533,[(.009,.0051),(.005,.006)])
box(led,.026,1.533,.0015,.004,.003,.001)
for s in (-1,1):
 box(steel,s*.147,1.522,-.005,.204,.017,.026,.005)
 box(led,s*.147,1.518,.008,.189,.005,.003,.001)
 box(gold,s*.251,1.522,-.005,.005,.017,.025,.002)
# Nearfield pair, rubber isolation pads and coaxial detailing
for s in (-1,1):
 frame('Nearfields',-1.6+s*.431,-2.732,-s*.13)
 box(black,0,.756,0,.118,.012,.121,.003)
 box(wood,0,.863,0,.134,.202,.135,.009)
 box(black,0,.863,.068,.12,.19,.009,.004)
 for y,r in ((.829,.051),(.918,.027)):
  lathe(steel,0,y,[(r,.072),(r,.075),(.93*r,.078),(.80*r,.078)],cap=False)
  lathe(gold,0,y,[(.91*r,.0781),(.855*r,.0783)],cap=False)
  lathe(black,0,y,[(.84*r,.0784),(.74*r,.081),(.66*r,.078)],cap=False)
  lathe(cream if r>.03 else steel,0,y,[(.66*r,.0782),(.31*r,.073)],cap=False)
  lathe(black,0,y,[(.32*r,.0731),(.26*r,.078),(.15*r,.081)])
 for x in (-.049,.049):
  for y in (.781,.945):lathe(steel,x,y,[(.003,.0726),(.002,.074)],8)
 box(led,.043,.905,.073,.009,.002,.002)
frame('Desk fittings',0,0)
box(wood,-1.8,.732,-2.229,1.884,.022,.004,.001)
box(gold,-1.8,.726,-2.2265,1.865,.002,.001)
box(steel,-1.8,.707,-2.27,1.59,.016,.043,.004)
box(led,-1.8,.698,-2.261,1.54,.003,.012)
for x in (-2.67,-.93):
 box(steel,x,.196,-2.605,.058,.326,.058,.004)
 box(gold,x,.353,-2.605,.06,.009,.06,.002)
 for z in (-2.91,-2.30):box(steel,x,.021,z,.065,.035,.055,.004)
# Under-desk height control with four preset buttons
box(black,-1.088,.696,-2.251,.18,.038,.042,.006)
box(glass,-1.135,.697,-2.229,.065,.022,.003,.001)
for i in range(4):
 lathe(steel,-1.083+i*.022,.696,[(.008,-2.230),(.007,-2.226)],12)
 box(cream,-1.083+i*.022,.696,-2.2255,.004,.001,.001)
for i,segments in enumerate(((0,2,5),(0,1,3,5,6))):
 for j in segments:
  x=-1.145+.017*i;y=.697
  if j in (0,3,6):box(led,x,y+.007-j*.007/3,-2.227,.009,.001,.001)
  else:box(led,x+(.005 if j in (2,5) else -.005),y+(.0035 if j<3 else -.0035),-2.227,.001,.006,.001)
# Pocket sketchbooks, paper blocks and elastic
for i,m in enumerate((red,blue)):
 frame('Sketchbooks',-2.337+i*.011,-2.399,.08-i*.16)
 y=.75+i*.026
 box(cream,0,y+.013,0,.206,.02,.142)
 for off in (.0015,.0245):box(m,0,y+off,0,.214,.003,.15,.001)
 box(m,-.105,y+.013,0,.006,.026,.15,.002)
box(black,.077,.803,0,.009,.002,.15)
box(gold,-.035,.8026,0,.079,.001,.009)
# Bake edge radii by batch and consolidate by assembly.
for label in dict.fromkeys(k[0] for k in groups):
 out=bmesh.new()
 for (name,r),(V,F,M) in groups.items():
  if name!=label:continue
  me=b.data.meshes.new('batch');me.from_pydata(V,[],F);me.update()
  for mat in mats:me.materials.append(mat)
  for p,m in zip(me.polygons,M):p.material_index=m
  if r:
   bm=bmesh.new();bm.from_mesh(me)
   bmesh.ops.bevel(bm,geom=list(bm.edges),offset=r,segments=2 if r>=.003 else 1,affect='EDGES',material=-1)
   bm.to_mesh(me);bm.free()
  out.from_mesh(me);b.data.meshes.remove(me)
 me=b.data.meshes.new(label);out.to_mesh(me);out.free()
 used=sorted(set(p.material_index for p in me.polygons))
 for i in used:me.materials.append(mats[i])
 uv=me.uv_layers.new(name='UVMap')
 for p in me.polygons:
  p.material_index=used.index(p.material_index)
  axis=max(range(3),key=lambda i:abs(p.normal[i]))
  for j in p.loop_indices:
   x,y,z=me.vertices[me.loops[j].vertex_index].co
   uv.data[j].uv=((y if axis==0 else x)*3,(y if axis==2 else z)*.7)
 me.update()
 obj=b.data.objects.new(label,me);b.context.collection.objects.link(obj)
path=str(root/'art/interior.blend')
b.ops.wm.save_as_mainfile(filepath=path)
b.ops.wm.open_mainfile(filepath=path)
for o in b.context.scene.objects:
 assert o.data.uv_layers.active
 print(o.name,len(o.data.polygons),[m.name for m in o.data.materials])
b.ops.export_scene.fbx(filepath=str(root/'art/interior.fbx'),path_mode='COPY',embed_textures=True,axis_forward='-Y',axis_up='Z',apply_unit_scale=True,apply_scale_options='FBX_SCALE_UNITS')
glb=str(root/'assets/interior.glb')
b.ops.export_scene.gltf(filepath=glb,export_yup=True,export_texcoords=True,export_image_format='JPEG',export_jpeg_quality=87)
print('GLB bytes',os.stat(glb).st_size)
assert os.stat(glb).st_size<2000000
# Ray test against just this overlay, from settle eye to active areas.
from mathutils import Vector
from mathutils.bvhtree import BVHTree
eye=Vector((5.4,-6.1,4.15))
deps=b.context.evaluated_depsgraph_get()
trees={o.name:BVHTree.FromObject(o,deps) for o in b.context.scene.objects}
for name,x,y,z,a,w,h in [('TV',-3.45,1.3,1.05,tau/4,1.45,.816),('Main',-1.6,1.3295,-2.82,0,.62,.349),('Stock',-2.38,1.16,-2.68,.42,.3,.52)]:
 frame(name,x,z,a)
 hits={}
 for i in range(101):
  for j in range(61):
   ray=Vector(point(w*(i/100-.5),y+h*(j/60-.5),.0003))-eye
   for key,t in trees.items():
    if t.ray_cast(eye,ray.normalized(),ray.length)[0] is not None:hits[key]=hits.get(key,0)+1
 print(name,'blocked rays out of 6161:',hits)
