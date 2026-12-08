"""Generate the replaceable STAYROMAX XPS board template and GLB export."""
from pathlib import Path
import bpy
from mathutils import Vector

OUT = Path(__file__).resolve().parent


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for collection in list(bpy.data.collections):
        if collection.name != "Collection":
            bpy.data.collections.remove(collection)
    scene = bpy.context.scene
    root_collection = scene.collection.children.get("Collection")
    if root_collection is None:
        root_collection = bpy.data.collections.new("Collection")
        scene.collection.children.link(root_collection)
    root_collection.name = "Scene"
    return root_collection


def new_collection(name, parent):
    collection = bpy.data.collections.new(name)
    parent.children.link(collection)
    return collection


def move_to_collection(obj, collection):
    for old in list(obj.users_collection):
        old.objects.unlink(obj)
    collection.objects.link(obj)


def make_box(name, dimensions, location, material, collection, parent):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.name = f"{name}_MESH"
    obj.data.materials.append(material)
    obj.parent = parent
    move_to_collection(obj, collection)
    return obj


def aim(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


scene_collection = clear_scene()
export_collection = new_collection("EXPORT - Board (select this only)", scene_collection)
studio_collection = new_collection("STUDIO - preview only (not exported)", scene_collection)
studio_collection.hide_viewport = True

scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.unit_settings.length_unit = "METERS"
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x = 1400
scene.render.resolution_y = 1000
scene.render.resolution_percentage = 75
scene.render.image_settings.file_format = "PNG"
scene.render.film_transparent = False
scene.world.color = (0.018, 0.025, 0.035)

blue = bpy.data.materials.new("STAYROMAX blue - placeholder")
blue.diffuse_color = (0.06, 0.38, 0.62, 1)
blue.use_nodes = True
bsdf = blue.node_tree.nodes.get("Principled BSDF")
bsdf.inputs["Base Color"].default_value = (0.035, 0.34, 0.63, 1)
bsdf.inputs["Roughness"].default_value = 0.78

root = bpy.data.objects.new("STAYROMAX_BOARD_ROOT", None)
export_collection.objects.link(root)
root.empty_display_type = "PLAIN_AXES"
root.empty_display_size = 0.12
root.location = (0, 0, 0)
root["Purpose"] = "Keep at origin. Parent the replacement board mesh here."
root["Target dimensions (m)"] = "X 1.250 | Y 0.050 | Z 0.600"
root["Front"] = "Toward Blender -Y; becomes Three.js +Z after glTF export"

# Blender is Z-up. Thus width is X, board height is Z, and thickness is Y.
# The two half-thickness layers approximate the site's 12 mm shiplap overlap.
lap = 0.012
skin_depth = 0.025
make_box("BOARD_BACK_SKIN_REPLACE_ME", (1.25 - lap, skin_depth, 0.6 - lap),
         (-lap / 2, skin_depth / 2, -lap / 2), blue, export_collection, root)
make_box("BOARD_FRONT_SKIN_REPLACE_ME", (1.25 - lap, skin_depth, 0.6 - lap),
         (lap / 2, -skin_depth / 2, lap / 2), blue, export_collection, root)

# Preview-only backdrop and studio lighting are kept outside the export collection.
backdrop_mat = bpy.data.materials.new("Preview backdrop")
backdrop_mat.diffuse_color = (0.025, 0.035, 0.05, 1)
backdrop_mat.use_nodes = True
backdrop_mat.node_tree.nodes.get("Principled BSDF").inputs["Base Color"].default_value = (0.018, 0.027, 0.04, 1)
bpy.ops.mesh.primitive_plane_add(size=3.0, location=(0, 0.07, 0.3), rotation=(1.5708, 0, 0))
backdrop = bpy.context.object
backdrop.name = "Preview backdrop (not exported)"
backdrop.data.materials.append(backdrop_mat)
move_to_collection(backdrop, studio_collection)

camera_data = bpy.data.cameras.new("Template preview camera")
camera = bpy.data.objects.new("Template preview camera", camera_data)
studio_collection.objects.link(camera)
camera.location = (0.12, -2.7, 1.05)
aim(camera, (0, 0, 0.3))
camera_data.lens = 52
scene.camera = camera

def area_light(name, location, energy, size, color):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = energy
    data.shape = "DISK"
    data.size = size
    data.color = color
    obj = bpy.data.objects.new(name, data)
    studio_collection.objects.link(obj)
    obj.location = location
    aim(obj, (0, 0, 0.3))
    return obj

area_light("Key light", (-1.4, -1.2, 1.8), 220, 1.4, (0.78, 0.88, 1.0))
area_light("Fill light", (1.2, -0.8, 0.55), 115, 1.6, (0.48, 0.72, 1.0))
area_light("Edge light", (0.4, 0.45, 1.3), 180, 1.2, (0.42, 0.68, 1.0))

scene.view_settings.view_transform = "AgX"
scene.render.filepath = str(OUT / "board-template-preview.png")

# Configure the opening viewport to show the face and keep the export root selected.
for area in bpy.context.screen.areas:
    if area.type == "VIEW_3D":
        region = area.spaces.active.region_3d
        region.view_distance = 2.35
        region.view_location = (0, 0, 0.3)
        region.view_rotation = camera.rotation_euler.to_quaternion()
        area.spaces.active.shading.type = "MATERIAL"

bpy.ops.object.select_all(action="DESELECT")
root.select_set(True)
for obj in export_collection.objects:
    if obj is not root:
        obj.select_set(True)
bpy.context.view_layer.objects.active = root

blend_path = OUT / "STAYROMAX-XPS-Board-Template.blend"
glb_path = OUT / "STAYROMAX-XPS-Board-Template.glb"
bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

# Export only the root and its board skins. Backdrop, camera, and lights stay in the .blend.
bpy.ops.export_scene.gltf(filepath=str(glb_path), export_format="GLB",
                          use_selection=True, export_apply=True, export_yup=True)

# Produce a convenient preview image from the editable scene.
bpy.ops.render.render(write_still=True)

# Reopen the exported GLB and check that the board's outer dimensions survived export.
existing_objects = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=str(glb_path))
imported_meshes = [obj for obj in bpy.data.objects
                   if obj not in existing_objects and obj.type == "MESH"]
if not imported_meshes:
    raise RuntimeError("GLB verification failed: no board meshes were imported")
points = [obj.matrix_world @ Vector(corner)
          for obj in imported_meshes for corner in obj.bound_box]
mins = [min(point[i] for point in points) for i in range(3)]
maxs = [max(point[i] for point in points) for i in range(3)]
dimensions = [maxs[i] - mins[i] for i in range(3)]
expected = [1.25, 0.05, 0.60]  # Blender X, Y thickness, Z height
if any(abs(actual - target) > 0.0001 for actual, target in zip(dimensions, expected)):
    raise RuntimeError(f"GLB dimensions {dimensions} did not match {expected}")
print(f"Verified GLB dimensions in Blender axes: {dimensions} m")
print(f"Created {blend_path}")
print(f"Created {glb_path}")
