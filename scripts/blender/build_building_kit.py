"""Create six original, modular Rustport facades. Run with Blender 4.5 LTS."""
import bpy
import math
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../public/rustport/models/buildings"))
os.makedirs(ROOT, exist_ok=True)

def material(name, color, metallic=0, roughness=.7, emission=0):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*color,1)
    m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=(*color,1)
    p.inputs["Metallic"].default_value=metallic
    p.inputs["Roughness"].default_value=roughness
    p.inputs["Emission Color"].default_value=(*color,1)
    p.inputs["Emission Strength"].default_value=emission
    return m

for style in range(6):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    wall=material("Wall",[(.45,.19,.11),(.32,.36,.39),(.47,.43,.35),(.24,.34,.41),(.42,.23,.15),(.36,.31,.26)][style])
    trim=material("Trim",(.23,.25,.26),.45,.5)
    glass=material("Glass",(.13,.23,.29),.5,.24)
    lit=material("Lit",(.95,.46,.15),.1,.35,.8)
    roof=material("Roof",(.12,.16,.18),.35,.7)
    groups={m.name:[] for m in [wall,trim,glass,lit,roof]}

    def box(pos, size, mat, bevel=0):
        bpy.ops.mesh.primitive_cube_add(size=1,location=pos)
        obj=bpy.context.object
        obj.scale=size
        bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        obj.data.materials.append(mat)
        if bevel:
            mod=obj.modifiers.new("Edge bevel","BEVEL")
            mod.width=bevel
            mod.segments=2
            bpy.context.view_layer.objects.active=obj
            bpy.ops.object.modifier_apply(modifier=mod.name)
        groups[mat.name].append(obj)

    # The core sits behind the facade layers, leaving framed window recesses.
    box((0,0,7.8),(19.4,23.4,15.6),wall,.08)
    for sign in [-1,1]:
        y=sign*11.85
        for floor in range(4):
            z=1.9+floor*3.8
            box((0,y,z-1.7),(20,.5,.28),trim)
            for col in range(6):
                x=-8.1+col*3.24
                box((x,y,z),(2.1,.25,2.6),trim)
                pane=lit if (col*7+floor*3+style)%5==0 else glass
                box((x,y+sign*.15,z),(1.76,.08,2.24),pane)
                box((x,y+sign*.23,z),(.07,.09,2.24),trim)
                box((x,y+sign*.22,z-1.27),(2.35,.7,.18),trim,.04)
                if style in [2,5] and floor>0 and col%2==0:
                    box((x,y+sign*.5,z-1.38),(2.5,1.25,.2),roof)
                    box((x,y+sign*1.05,z-.8),(2.5,.1,.9),trim)
        x=sign*9.85
        for floor in range(4):
            z=1.9+floor*3.8
            box((x,0,z-1.7),(.5,24,.28),trim)
            for col in range(6):
                y=-9.7+col*3.88
                box((x,y,z),(.25,2.1,2.6),trim)
                box((x+sign*.15,y,z),(.08,1.76,2.24),lit if (col+floor+style)%6==0 else glass)
                box((x+sign*.22,y,z),(.09,.07,2.24),trim)
    box((0,0,15.7),(20.7,24.7,.5),trim,.08)
    box((0,0,16.05),(20.2,24.2,.25),roof)
    for x in [-9.9,9.9]:
        box((x,0,16.4),(.35,24.3,.65),wall)
    for y in [-12,12]:
        box((0,y,16.4),(20,.35,.65),wall)
    box((4,4,16.9),(4,3,1.5),roof,.12)
    box((-5,7,17.1),(1.4,1.4,2),trim,.08)
    bpy.ops.object.select_all(action="DESELECT")
    for name, objects in groups.items():
        for obj in objects: obj.select_set(True)
        bpy.context.view_layer.objects.active=objects[0]
        bpy.ops.object.join()
        obj=bpy.context.object
        bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
        obj.name=name
        bpy.ops.object.select_all(action="DESELECT")
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT,f"building-{style}.glb"),
        export_format="GLB",export_apply=True)
