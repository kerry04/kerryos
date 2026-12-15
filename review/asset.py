from session import *
p=browser(960,540)
p.goto(url)
print(p.evaluate("""async()=>{
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
const T=await import('three'), loader=new GLTFLoader()
const entry=await loader.loadAsync('assets/entry.glb'), interior=await loader.loadAsync('assets/interior.glb')
const mixer=new T.AnimationMixer(entry.scene)
for(const clip of entry.animations){const a=mixer.clipAction(clip);a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;a.play()}
mixer.setTime(8)
entry.scene.updateMatrixWorld(true)
const cam=entry.cameras[0],pos=cam.getWorldPosition(new T.Vector3()),dir=cam.getWorldDirection(new T.Vector3())
const err=pos.distanceTo(new T.Vector3(5.4,4.15,6.1)),angle=dir.angleTo(new T.Vector3(-.55,.95,-.75).sub(pos))
if(err>.001||angle>.001||Math.abs(cam.fov-36)>.01)throw Error('end camera mismatch')
return {end:pos.toArray(),angleRadians:angle,verticalFOV:cam.fov,meshes:interior.scene.children.map(m=>m.name)}
}"""))
b.close()
