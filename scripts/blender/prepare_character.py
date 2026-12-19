"""Build the Rustport character from the CC0 Quaternius sources.
Set RUSTPORT_QUATERNIUS_DIR and RUSTPORT_ANIM_GLB before running Blender.
"""
import bpy, bmesh, glob, os, shutil
from mathutils import Vector

root=os.environ["RUSTPORT_QUATERNIUS_DIR"]
anim=os.environ["RUSTPORT_ANIM_GLB"]
out=os.path.abspath(os.path.join(os.path.dirname(__file__),"../../public/rustport/models/player"))
os.makedirs(out,exist_ok=True)
bpy.ops.object.select_all(action="SELECT");bpy.ops.object.delete()
base=glob.glob(os.path.join(root,"*","Base Characters","Godot - UE","Superhero_Male_FullBody.gltf"))[0]
source_dir=os.path.dirname(base)
texture_dir=os.path.join(os.path.dirname(source_dir),"Textures")
for name in ["T_Hair_1_Normal","T_Eye_Normal"]:
    missing=os.path.join(source_dir,name+"_png.png")
    if not os.path.exists(missing):
        shutil.copyfile(os.path.join(texture_dir,name+".png"),missing)
bpy.ops.import_scene.gltf(filepath=base)
rig=next(o for o in bpy.context.scene.objects if o.type=="ARMATURE")
body=next(o for o in bpy.context.scene.objects if o.name.startswith("SuperHero_Male"))
for o in list(bpy.context.scene.objects):
    if o.name.startswith("Icosphere"): bpy.data.objects.remove(o,do_unlink=True)

def mat(name,color,metal=0,rough=.75):
    m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=(*color,1)
    p.inputs["Metallic"].default_value=metal;p.inputs["Roughness"].default_value=rough
    return m
skin=mat("Skin",(.43,.24,.15))
shirt=mat("Cream cotton",(.78,.71,.58))
pants=mat("Graphite cargo",(.085,.093,.105))
shoe=mat("Cream sneaker",(.72,.68,.58))
orange=mat("Orange lining",(.92,.19,.025))
jacket=mat("Graphite bomber",(.045,.05,.06),.08,.63)
lime=mat("Lime sleeve piping",(.47,.72,.015),.05,.5)
hairmat=mat("Dark hair",(.038,.022,.017))

# A weighted outer layer follows the base skin weights through the same armature.
shell=body.copy();shell.data=body.data.copy();shell.name="Bomber shell"
bpy.context.collection.objects.link(shell)
bm=bmesh.new();bm.from_mesh(shell.data)
remove=[]
for f in bm.faces:
    p=shell.matrix_world@f.calc_center_median()
    jacket_area=(.98<p.z<1.56 and abs(p.x)<.27) or (abs(p.x)>=.22 and abs(p.x)<.76 and 1.28<p.z<1.59)
    open_front=abs(p.x)<.115 and p.y<-.045
    if not jacket_area or open_front:remove.append(f)
bmesh.ops.delete(bm,geom=remove,context="FACES")
bm.normal_update()
for v in bm.verts:v.co+=v.normal*.028
bm.to_mesh(shell.data);bm.free()
shell.data.materials.clear()
for m in [jacket,lime,orange]:shell.data.materials.append(m)
for f in shell.data.polygons:
    p=shell.matrix_world@f.center
    f.material_index=1 if abs(p.x)>.27 and 1.49<p.z<1.515 else 2 if p.y<-.045 and .115<abs(p.x)<.145 else 0

body.data.materials.clear()
for m in [skin,shirt,pants,shoe,orange]:body.data.materials.append(m)
for f in body.data.polygons:
    p=body.matrix_world@f.center
    f.material_index=4 if p.z<.12 and p.y>.045 else 3 if p.z<.14 else 2 if p.z<1.0 else 1 if p.z<1.55 and abs(p.x)<.27 else 0

before=set(bpy.data.objects)
hair=glob.glob(os.path.join(root,"*","Hairstyles","Origin at 0","glTF (Godot)","Hair_SimpleParted.gltf"))[0]
bpy.ops.import_scene.gltf(filepath=hair)
for o in list(set(bpy.data.objects)-before):
    if o.type=="MESH":
        o.data.materials.clear();o.data.materials.append(hairmat)
        o.data.transform(o.matrix_world)
        o.matrix_world.identity()
        o.parent=rig
        vg=o.vertex_groups.new(name="Head");vg.add(list(range(len(o.data.vertices))),1,"REPLACE")
        mod=o.modifiers.new("Head skin","ARMATURE");mod.object=rig
    elif o.type=="ARMATURE":bpy.data.objects.remove(o,do_unlink=True)

before=set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=anim)
names={"Idle":"Idle_Loop","Walk":"Walk_Loop","Jog":"Jog_Fwd_Loop","Sprint":"Sprint_Loop",
       "JumpStart":"Jump_Start","JumpLoop":"Jump_Loop","Land":"Jump_Land",
       "Crouch":"Crouch_Idle_Loop","Drive":"Driving_Loop","Ready":"Idle_Talking_Loop","Finish":"Dance_Loop"}
actions={name:bpy.data.actions.get(source) for name,source in names.items()}
if not all(actions.values()):raise RuntimeError("Missing animation clips")
rig.animation_data_create()
rig.animation_data.action=None
for name,action in actions.items():
    action=action.copy();action.name=name
    track=rig.animation_data.nla_tracks.new();track.name=name
    strip=track.strips.new(name,1,action)
    if hasattr(strip,"action_slot") and len(action.slots):strip.action_slot=action.slots[0]
    track.mute=True
for o in set(bpy.data.objects)-before:bpy.data.objects.remove(o,do_unlink=True)
for t in rig.animation_data.nla_tracks:t.mute=False
bpy.ops.object.select_all(action="DESELECT")
rig.select_set(True)
for o in rig.children_recursive:o.select_set(True)
bpy.context.view_layer.objects.active=rig
bpy.ops.export_scene.gltf(filepath=os.path.join(out,"player.glb"),export_format="GLB",
    use_selection=True,export_animations=True,export_animation_mode="NLA_TRACKS")
