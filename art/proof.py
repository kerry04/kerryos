import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.mesh.primitive_cube_add(size=.1)
bpy.ops.wm.save_as_mainfile(filepath='/tmp/proof.blend')
bpy.ops.wm.open_mainfile(filepath='/tmp/proof.blend')
bpy.ops.export_scene.gltf(filepath='/tmp/proof.glb')
