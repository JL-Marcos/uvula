# Genera ../media/publico.glb: personas de Microsoft Rocketbox (licencia MIT) sentadas en cojines y de pie.
# Uso: blender -b --factory-startup --python publico_blender.py -- <carpeta con los avatares> <salida.glb> [carpeta de pruebas]
import bpy, bmesh, sys, os, glob
from math import radians
from mathutils import Vector as V, Matrix, Quaternion
SRC, OUT = sys.argv[sys.argv.index('--') + 1:][:2]
PRU = sys.argv[-1] if len(sys.argv) - sys.argv.index('--') > 3 else None
bpy.ops.wm.read_factory_settings(use_empty=True)

def base(d, b):
    d = d.normalized(); b = (b - d * b.dot(d)).normalized(); return Matrix((d, b, d.cross(b))).transposed()

# Direcciones en metros, persona mirando a -Y; lado izquierdo (+X). El derecho se refleja, salvo que se indique.
POSES = {
 'A': dict(inc=8, cab=-6, L=dict(muslo=(.74,-.66,-.10), pant=(-.93,-.20,-.16), braz=(.30,-.22,-.93), ante=(.38,-.82,-.42)), R=dict(muslo=(-.74,-.66,-.08), pant=(.88,-.42,-.18), braz=(-.26,-.30,-.92), ante=(.18,-.90,-.40))),
 'B': dict(inc=16, cab=-14, L=dict(muslo=(.16,-.80,.58), pant=(.02,-.34,-.94), braz=(.18,-.68,-.71), ante=(-.62,-.78,-.05)), R=dict(muslo=(-.14,-.84,.53), pant=(.0,-.30,-.95), braz=(-.18,-.68,-.71), ante=(.60,-.80,.04))),
 'C': dict(inc=-20, cab=16, L=dict(muslo=(.22,-.95,.16), pant=(.02,-.95,-.30), braz=(.24,.40,-.88), ante=(.06,.22,-.97)), R=dict(muslo=(-.20,-.82,.52), pant=(-.02,-.42,-.90), braz=(-.24,.40,-.88), ante=(-.06,.22,-.97))),
 'D': dict(inc=1, cab=0, pie=True, L=dict(muslo=(.05,-.04,-1), pant=(.03,.05,-1), braz=(.16,.03,-.98), ante=(.04,-.22,-.97)), R=dict(muslo=(-.07,.03,-1), pant=(-.02,.08,-1), braz=(-.16,.03,-.98), ante=(-.02,-.28,-.96))),
}
def pose(arm, p):
    Mw = arm.matrix_world.to_3x3().normalized(); Mi = Mw.inverted(); pb = arm.pose.bones
    for b in pb: b.matrix_basis = Matrix()
    bpy.context.view_layer.update()
    rest = {b.name: arm.matrix_world @ b.bone.head_local for b in pb}
    def gira(n, ang):
        b = pb[n]; R = Mi @ Matrix.Rotation(radians(ang), 3, 'X') @ Mw; m = b.matrix.copy()
        b.matrix = Matrix.Translation(m.to_translation()) @ (R @ m.to_3x3()).to_4x4(); bpy.context.view_layer.update()
    # el muslo cuelga de Spine en este esqueleto: se inclina el tronco primero y luego se fijan las piernas
    for n in ('Spine', 'Spine1', 'Spine2'): gira('Bip01 ' + n, p['inc'] / 3)
    gira('Bip01 Neck', p['cab'] / 2); gira('Bip01 Head', p['cab'] / 2)
    def orienta(n, hijo, d, atras, b0):
        b = pb[n]; d0 = rest[hijo] - rest[n]; R = base(V(d), atras) @ base(d0, b0).inverted()
        b.matrix = Matrix.Translation(b.matrix.to_translation()) @ ((Mi @ R @ Mw) @ b.bone.matrix_local.to_3x3()).to_4x4(); bpy.context.view_layer.update()
    for s in 'LR':
        q = p[s]; B = 'Bip01 %s ' % s; mu, pa, br, an = (V(q[k]).normalized() for k in ('muslo', 'pant', 'braz', 'ante'))
        fl = pa - mu * pa.dot(mu); fl = fl if fl.length > .15 else V((0, 1, .01))
        orienta(B + 'Thigh', B + 'Calf', mu, fl, V((0, 1, 0))); orienta(B + 'Calf', B + 'Foot', pa, -mu if fl.length > .15 and not p.get('pie') else V((0, 1, .01)), V((0, 1, 0)))
        fb = an - br * an.dot(br); orienta(B + 'UpperArm', B + 'Forearm', br, fb, V((0, -1, 0))); orienta(B + 'Forearm', B + 'Hand', an, -br, V((0, -1, 0)))
        if p.get('pie'): orienta(B + 'Foot', B + 'Toe0', V((.12 if s == 'L' else -.12, -.75, -.62)), V((0, 0, 1)), V((0, 0, 1)))

mats, hechos = {}, []
for car in sorted(glob.glob(SRC + '/*_Adult_*/')):
    nom = os.path.basename(car.rstrip('/\\')); clave = nom[0] + nom[-2:]; antes = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=os.path.join(car, nom + '.fbx'), use_anim=False)
    nue = [o for o in bpy.data.objects if o not in antes]; arm = next(o for o in nue if o.type == 'ARMATURE'); me = max((o for o in nue if o.type == 'MESH'), key=lambda o: len(o.data.polygons))
    arm.animation_data_clear()
    # materiales nuevos y livianos
    for i, sl in enumerate(me.material_slots):
        t = 'opacity' if 'opacity' in sl.material.name else 'head' if 'head' in sl.material.name else 'body'
        f = glob.glob(car + '/*_%s_color.tga' % t)[0]; im = bpy.data.images.load(f); T = 512; im.scale(T, T)
        m = bpy.data.materials.new(clave + '_' + t); m.use_nodes = True; n = m.node_tree; bs = n.nodes['Principled BSDF']; tx = n.nodes.new('ShaderNodeTexImage'); tx.image = im
        n.links.new(tx.outputs['Color'], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = .85 if t == 'body' else .6
        if t == 'opacity': n.links.new(tx.outputs['Alpha'], bs.inputs['Alpha'])
        sl.material = m
    for k, p in POSES.items():
        pose(arm, p); dg = bpy.context.evaluated_depsgraph_get(); nm = bpy.data.meshes.new_from_object(me.evaluated_get(dg), depsgraph=dg); nm.transform(me.matrix_world)
        cad = (arm.matrix_world @ arm.pose.bones['Bip01 L Thigh'].head + arm.matrix_world @ arm.pose.bones['Bip01 R Thigh'].head) / 2
        z0 = min(v.co.z for v in nm.vertices) if p.get('pie') else cad.z - .105     # origen: superficie donde se sienta (o la planta de los pies)
        nm.transform(Matrix.Translation((-cad.x, -cad.y, -z0))); o = bpy.data.objects.new(clave + '_' + k, nm); bpy.context.collection.objects.link(o)
        ip = next(i for i, m in enumerate(nm.materials) if m.name.endswith('_opacity')) if any(m.name.endswith('_opacity') for m in nm.materials) else -1      # el pelo no se simplifica: al hacerlo se abren huecos
        pel = nm.copy()
        for q, quita in ((nm, lambda f: f.material_index == ip), (pel, lambda f: f.material_index != ip)):
            b = bmesh.new(); b.from_mesh(q); bmesh.ops.delete(b, geom=[f for f in b.faces if quita(f)], context='FACES'); b.to_mesh(q); b.free()
        md = o.modifiers.new('d', 'DECIMATE'); md.ratio = .55; dg = bpy.context.evaluated_depsgraph_get(); fin = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); o.modifiers.clear(); o.data = fin
        if ip >= 0: h = bpy.data.objects.new('pelo', pel); bpy.context.collection.objects.link(h); bpy.ops.object.select_all(action='DESELECT'); h.select_set(True); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.join()
        fin = o.data; fin.name = o.name
        hechos.append(o); print('OK', o.name, len(fin.polygons), [round(x, 2) for x in o.dimensions], 'zmin', round(min(v.co.z for v in fin.vertices), 3))
    for o in nue: bpy.data.objects.remove(o, do_unlink=True)

if PRU:
    sc = bpy.context.scene; cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); bpy.context.collection.objects.link(cam); sc.camera = cam
    su = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); su.data.energy = 3; su.rotation_euler = (.7, .3, -.4); bpy.context.collection.objects.link(su)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .35, .4, 1)
    for i, o in enumerate(hechos): o.location = ((i % 8) * 1.5, (i // 8) * 2.4, 0); o.rotation_euler.z = -.5 if i % 2 else .5
    cam.location = (5.2, -9.5, 5.2); cam.rotation_euler = (radians(66), 0, 0); cam.data.lens = 34
    sc.render.resolution_x, sc.render.resolution_y = 1500, 800; sc.render.filepath = PRU + '/publico.png'
    for e in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT', 'BLENDER_WORKBENCH'):
        try: sc.render.engine = e; break
        except TypeError: pass
    bpy.ops.render.render(write_still=True)
    for o in hechos: o.location = (0, 0, 0); o.rotation_euler.z = 0
bpy.ops.object.select_all(action='DESELECT')
for o in hechos: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_image_format='WEBP', export_image_quality=82, export_animations=False)
print('GLB', os.path.getsize(OUT))
