"""Run with blender -b -t 2 -P art/entry.py. Coordinates in web metres."""
import bpy as b, math, numpy as np
from mathutils import Vector
from pathlib import Path
from math import sin,cos,atan2,hypot,pi
root=Path(__file__).resolve().parents[1]
base=str(root/'art/entry')
glb=str(root/'assets/entry.glb')
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
s=b.context.scene
s.render.fps=24
s.frame_end=193
s.render.resolution_x,s.render.resolution_y=1920,1080
s.render.resolution_percentage=100
s.world=b.data.worlds.new('Ambient')
s.world.color=(.075,.09,.12)
def V(x,y,z):return Vector((x,-z,y))
def mat(name,c,r=.5,m=0,emit=0):
 a=b.data.materials.new(name);a.use_nodes=True
 p=a.node_tree.nodes.get('Principled BSDF').inputs
 p['Base Color'].default_value=(*c,1);p['Roughness'].default_value=r;p['Metallic'].default_value=m
 if emit:
  p['Emission Color'].default_value=(*c,1);p['Emission Strength'].default_value=emit
 a.diffuse_color=(*c,1)
 return a
oak=mat('Oiled walnut',(.28,.11,.05),.37)
y,x=np.mgrid[:256,:256]*2*pi/256
rng=np.random.default_rng(3)
q=y+.018*sin(1)*np.sin(3*x+2*y)+.04*np.sin(x+y)
g=.84+.09*np.sin(22*q)+.045*np.sin(75*q)+.07*np.cos(7*q)+rng.normal(0,.026,x.shape)
im=b.data.images.new('Walnut quarter cut',width=256,height=256)
im.pixels.foreach_set(np.stack([g*.77,g*.48,g*.29,np.ones_like(g)],2).astype('f').ravel())
im.pack()
tree=oak.node_tree
tex=tree.nodes.new('ShaderNodeTexImage');tex.image=im;tex.location=(-500,300)
tree.links.new(tex.outputs[0],tree.nodes['Principled BSDF'].inputs[0])
iron=mat('Blue black powdercoat',(.024,.041,.052),.33,.6)
gold=mat('Brushed champagne',(.72,.41,.14),.27,.82)
sage=mat('Petrol enamel',(.028,.145,.145),.32)
dark=mat('Recess',(.009,.024,.026))
stone=mat('Honed basalt',(.19,.245,.27),.65)
wall=mat('Cutaway plaster',(.74,.66,.52),.82)
ice=mat('Frosted guide',(.83,.94,1),emit=3)
warm=mat('Amber lens',(1,.46,.14),emit=4)
def finish(o,n,a,parent):
 o.name=n;o.data.materials.append(a)
 if parent:o.parent=parent
 return o
def box(n,pos,size,a,edge=.003,parent=None):
 b.ops.mesh.primitive_cube_add(size=1,location=V(*pos))
 o=b.context.object;d=size[0],size[2],size[1]
 mesh=o.data
 for v in mesh.vertices:
  v.co=Vector([k*h for k,h in zip(v.co,d)])
 mesh.update()
 for f in mesh.polygons:
  axes=sorted([i for i in range(3) if abs(f.normal[i])<.5],key=lambda i:-d[i])
  for j in f.loop_indices:
   v=mesh.vertices[mesh.loops[j].vertex_index].co
   mesh.uv_layers.active.data[j].uv=[v[i]/1.6+.5+pos[2]*.37 for i in axes]
 if edge:
  mod=o.modifiers.new('Edge break','BEVEL');mod.width=min(edge,min(d)*.3);mod.segments=2;mod.harden_normals=True
 return finish(o,n,a,parent)
def rod(n,start,end,r,a,parent=None):
 u,v=V(*start),V(*end)
 b.ops.mesh.primitive_cylinder_add(vertices=24,radius=r,depth=(v-u).length,location=(u+v)/2)
 o=b.context.object;o.rotation_euler=(v-u).to_track_quat('Z','Y').to_euler()
 return finish(o,n,a,parent)
def group(n,pos):
 o=b.data.objects.new(n,None);s.collection.objects.link(o);o.location=V(*pos);return o
# Landing and flight
box('Landing slab',(4.35,-.115,1.35),(1.4,.19,1.6),stone,.012)
for i in range(8):
 box('Landing board',(4.35,-.01,.65+i*.2),(1.395,.02,.198),oak)
for i in range(1,13):
 z=2.15+(i-.5)*.29;h=-i*.175
 box('Folded pan',(4.35,h-.065,z),(1.36,.056,.29),iron)
 box('Tread',(4.35,h-.02,z+.01),(1.4,.04,.309),oak,.006)
 for off in [.115,.131]:box('Grip',(4.35,h+.0005,z+off),(1.32,.002,.007),gold,.0006)
 if i%3==1:box('Step lamp',(4.35,h-.055,z+.146),(.49,.014,.006),ice)
for x in [3.71,4.99]:
 box('Stringer',(x,-1.245,3.89),(.084,.19,hypot(3.48,2.1)),iron,.008).rotation_euler.x=atan2(2.1,3.48)
 for i in range(0,13,3):
  z=2.15+.29*i;h=-.175*i
  box('Stanchion',(x,h+.405,z),(.04,1.05,.04),iron)
  box('Ferrule',(x,h+.892,z),(.044,.032,.044),gold)
 for h in [.23,.46,.69,.945]:
  rod('Rake rail',(x,h,2.15),(x,h-2.1,5.63),.029 if h>.9 else .009,oak if h>.9 else iron)
  for a,c in [((4.99,h,2.15),(4.99,h,.61)),((4.99,h,.61),(3.71,h,.61))]:
   rod('Return',a,c,.029 if h>.9 else .009,oak if h>.9 else iron)
 for xx,zz in [(x,.61),(4.99,1.38) if x>4 else (4.35,.61)]:
  box('Guard',(xx,.46,zz),(.04,.94,.04),iron)
# Split wall and independent trim
cut=group('CutawayWall',(0,0,0))
for z,w in [((-3+.85)/2,3.85),((1.85+3)/2,1.15)]:
 box('Plaster',(3.575,1.4,z),(.15,2.8,w),wall,.002,cut)
box('Lintel',(3.575,2.49,1.35),(.15,.62,1),wall,.002,cut)
wall.surface_render_method='BLENDED'
alpha=wall.node_tree.nodes['Principled BSDF'].inputs['Alpha']
for f,val in [(106,1),(135,0),(193,0)]:
 alpha.default_value=val;alpha.keyframe_insert('default_value',frame=f)
for z in [.845,1.855]:
 box('Jamb',(3.57,1.08,z),(.19,2.16,.065),iron)
 box('Reveal',(3.669,1.08,z),(.009,2.16,.012),gold)
box('Head casing',(3.57,2.165,1.35),(.19,.065,1.075),iron)
box('Sill',(3.57,.004,1.35),(.19,.008,.94),gold)
door=group('DoorPivot',(3.5,0,.88))
def leaf(n,x,h,z,w,t,l,a,e=.002):return box(n,(x,h,z),(w,t,l),a,e,door)
leaf('Door',0,1.073,.47,.048,2.106,.936,sage,.005)
for side in [-1,1]:
 for i in range(12):
  leaf('Reeded walnut',side*.029,1.09,.122+i*.034,.012,1.83,.031,oak)
 leaf('Inlay',side*.026,1.09,.545,.005,1.83,.009,gold)
 def pin(n,a,c,h,z,r,material):
  rod(n,(side*a,h,z),(side*c,h,z),r,material,door)
 for h in [.86,1.02]:
  pin('Rose',.024,.037,h,.831,.041,gold)
  pin('Hub',.037,.049,h,.831,.017,dark)
 pin('Lever neck',.045,.091,1.02,.831,.014,gold)
 leaf('Lever',side*.086,1.02,.77,.025,.025,.15,gold,.007)
 pin('Viewer',.024,.034,1.56,.65,.015,gold)
 pin('Optic',.034,.036,1.56,.65,.009,dark)
for h in [.21,1.08,1.94]:
 rod('Hinge',(0,h-.06,0),(0,h+.06,0),.015,gold,door)
for f,deg in [(1,0),(57,0),(94,-96),(105,-92),(113,-92),(135,-5),(140,0),(193,0)]:
 door.rotation_euler.z=math.radians(deg);door.keyframe_insert('rotation_euler',frame=f)
for name,pos,temp,power in [('Stairs 6500K',(4.48,2.42,2.37),6500,165),('Room 3000K',(2.2,2.32,.48),3000,260)]:
 b.ops.object.light_add(type='POINT',location=V(*pos))
 l=b.context.object;l.name=name;l.data.energy=power;l.data.shadow_soft_size=.48
 l.data.color=(1,.441,.155) if temp==3000 else (1,.992,.956)
b.ops.object.camera_add()
cam=s.camera=b.context.object;cam.name='EntryCamera'
cam.data.sensor_fit='VERTICAL';cam.data.sensor_height=24;cam.data.lens=12/math.tan(pi/10)
cam.data.clip_start=.025
rig=group('ShotMotion',(0,0,0))
cam.parent=rig
cam=rig
cam.rotation_mode='QUATERNION'
prev=None
for f,pos,target,mark in [
 (1,(4.35,-.32,5.36),(4.22,.52,2.05),'Stair climb'),
 (33,(4.35,.94,3.32),(3.91,1,1.45),'Approach'),
 (57,(4.61,1.46,1.83),(3.5,1.12,1.35),'Door release'),
 (94,(3.94,1.56,1.43),(2.75,1.04,1.25),'Open'),
 (106,(3.43,1.62,1.43),(2.51,1,1.14),'Fade starts'),
 (135,(3.06,2.14,2.51),(1.83,1.1,.17),'Wall clear'),
 (155,(4.22,3.17,4.37),(.5,1,-.2),'Pull back'),
 (181,(5.4,4.15,6.1),(-.55,.95,-.75),'Settle'),
 (193,(5.4,4.15,6.1),(-.55,.95,-.75),'End')]:
 cam.location=V(*pos);q=(V(*target)-cam.location).to_track_quat('-Z','Y')
 if prev:q.make_compatible(prev)
 prev=q;cam.rotation_quaternion=q
 for prop in ['location','rotation_quaternion']:cam.keyframe_insert(prop,frame=f)
 s.timeline_markers.new(mark,frame=f);print('SHOT %.3fs frame %d %s'%((f-1)/24,f,mark))
s.frame_set(193)
b.ops.wm.save_as_mainfile(filepath=base+'.blend')
b.ops.wm.open_mainfile(filepath=base+'.blend')
s=b.context.scene
for f in [1,94,193]:
 s.frame_set(f);print('REOPEN',f,b.data.objects['DoorPivot'].rotation_euler.z,b.data.objects["ShotMotion"].location[:])
assert (b.data.objects["ShotMotion"].location-V(5.4,4.15,6.1)).length<.00001
assert (b.data.objects["ShotMotion"].rotation_quaternion @ Vector((0,0,-1))).dot((V(-.55,.95,-.75)-b.data.objects["ShotMotion"].location).normalized())>.999999
b.ops.export_scene.gltf(filepath=glb,export_apply=True,export_cameras=True,export_lights=True,export_animation_mode='SCENE',export_current_frame=True)
# Embed material opacity via glTF KHR_animation_pointer.
import struct,json
with open(glb,'rb') as f:
 f.seek(12);n,kind=struct.unpack('<II',f.read(8));doc=json.loads(f.read(n));f.read(8);buf=bytearray(f.read())
def add(values,width):
 idx=len(doc['bufferViews'])
 doc['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=4*len(values)))
 buf.extend(struct.pack('<%df'%len(values),*values))
 acc=dict(bufferView=idx,componentType=5126,count=len(values)//width,type='SCALAR' if width==1 else 'VEC'+str(width))
 if width==1:acc.update(min=[min(values)],max=[max(values)])
 doc['accessors'].append(acc)
 return len(doc['accessors'])-1
mi=next(i for i,m in enumerate(doc['materials']) if m['name']=='Cutaway plaster')
m=doc['materials'][mi];m['alphaMode']='BLEND'
rgb=m['pbrMetallicRoughness']['baseColorFactor'][:3]
anim=doc['animations'][0]
for samp in anim['samplers']:
 acc=doc['accessors'][samp['input']]
 if acc['count']==193 and acc['min'][0]>0:
  samp['input']=add([i/24 for i in range(193)],1)
rig=b.data.objects['ShotMotion']
node=next(i for i,v in enumerate(doc['nodes']) if v['name']=='ShotMotion')
tracks={'translation':[],'rotation':[]}
for frame in range(1,194):
 s.frame_set(frame)
 x,y,z=rig.location
 w,i,j,k=rig.rotation_quaternion.normalized()
 tracks['translation'].extend((x,z,-y))
 tracks['rotation'].extend((i,k,-j,w))
for path,values in tracks.items():
 if any(c['target'].get('node')==node and c['target']['path']==path for c in anim['channels']):continue
 anim['channels'].append(dict(sampler=len(anim['samplers']),target=dict(path=path,node=node)))
 anim['samplers'].append(dict(input=add([i/24 for i in range(193)],1),output=add(values,len(values)//193),interpolation='LINEAR'))
anim['channels'].append(dict(sampler=len(anim['samplers']),target=dict(path='pointer',extensions={'KHR_animation_pointer':dict(pointer=f'/materials/{mi}/pbrMetallicRoughness/baseColorFactor')})))
anim['samplers'].append(dict(input=add([0,105/24,134/24,8],1),output=add(sum([rgb+[a] for a in (1,1,0,0)],[]),4),interpolation='LINEAR'))
doc.setdefault('extensionsUsed',[]).append('KHR_animation_pointer')
doc['buffers'][0]['byteLength']=len(buf)
data=json.dumps(doc,separators=(',',':')).encode();data+=b' '*(-len(data)%4)
with open(glb,'wb') as f:
 f.write(struct.pack('<4sIIII',b'glTF',2,28+len(data)+len(buf),len(data),kind)+data+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
b.ops.export_scene.fbx(filepath=base+'.fbx',bake_anim_simplify_factor=.0,bake_anim_use_all_actions=False,bake_anim_use_nla_strips=False,path_mode='COPY',embed_textures=True)
for path,imp in [(glb,b.ops.import_scene.gltf),(base+'.fbx',b.ops.import_scene.fbx)]:
 b.ops.wm.read_factory_settings(use_empty=True)
 imp(filepath=path)
 sc=b.context.scene
 print('IMPORT',path,Path(path).stat().st_size,len(sc.objects),len(b.data.actions))
 for f in ((0,56,105,192) if path==glb else (2,58,107,194)):
  sc.frame_set(f);print('Pose',f,b.data.objects['DoorPivot'].matrix_world.to_euler()[:],b.data.objects['EntryCamera'].matrix_world.translation[:])
  if path==glb:
   print('Wall alpha',b.data.materials['Cutaway plaster'].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value)
 c=b.data.objects['EntryCamera']
 direction=c.matrix_world.to_quaternion() @ Vector((0,0,-1))
 print('Final camera aim error degrees',math.degrees(direction.angle(V(-.55,.95,-.75)-V(5.4,4.15,6.1))), 'FOV Y',math.degrees(c.data.angle_y))
assert Path(glb).stat().st_size<2000000
