"""Convert the lab's assembled CAD STLs into small GLB files for the site's 3D viewer.
Run from anywhere: py tools/build_models.py   (needs trimesh + fast_simplification)
Colours follow the photos: printed parts are white. 'gold printer' in file names is the printer, not the filament.
FLAT parts are modeled face-up in XY and stay that way; the viewer stands them in place.
"""
from pathlib import Path
import numpy as np
import trimesh
from trimesh.visual.material import PBRMaterial

ROOT = Path(__file__).resolve().parents[2] / 'homelab'
OUT = Path(__file__).resolve().parents[1] / 'public' / 'models'
WHITE, DARK = (232, 232, 226, 255), (58, 60, 66, 255)

MODELS = {
    'intake': [
        ('final_intake/assembly/tile_L.stl', WHITE, 30000),
        ('final_intake/assembly/tile_M.stl', WHITE, 24000),
        ('final_intake/assembly/tile_R.stl', WHITE, 30000),
        *[(f'final_intake/assembly/shroud_{i}.stl', DARK, None) for i in range(3)],
        *[(f'final_intake/assembly/clamp_{p}_{s}.stl', DARK, None) for p in ('front', 'strap') for s in 'LR'],
    ],
    'router': [
        ('router_mount/mount/front_plate.stl', WHITE, 25000),
        ('router_mount/mount/router_tray.stl', WHITE, None),
        ('router_mount/mount/nuc_cradle.stl', WHITE, None),
        ('router_mount/mount/ctrl_shelf.stl', WHITE, None),
    ],
    'omen-cover': [('omen_cover/out/omen_glass_cover_v3.stl', WHITE, 60000)],
    'r740-skin': [
        ('r740_side_cover/out/side_v2_tile_1.stl', WHITE, 28000),
        ('r740_side_cover/out/side_v2_tile_2.stl', WHITE, None),
        ('r740_side_cover/out/side_v2_tile_3.stl', WHITE, None),
        ('r740_side_cover/out/side_v2_tile_4.stl', WHITE, 24000),
    ],
}
FLAT = {'omen-cover', 'r740-skin'}

# Z-up (CAD) to Y-up (web), so the front (-Y) faces the camera
Z_TO_Y = trimesh.transformations.rotation_matrix(-np.pi / 2, [1, 0, 0])

OUT.mkdir(parents=True, exist_ok=True)
for name, parts in MODELS.items():
    meshes = []
    for rel, color, target in parts:
        m = trimesh.load(ROOT / rel, force='mesh')
        if target and len(m.faces) > target:
            m = m.simplify_quadric_decimation(face_count=target)
        if name not in FLAT:
            m.apply_transform(Z_TO_Y)
        m.visual = trimesh.visual.TextureVisuals(material=PBRMaterial(
            baseColorFactor=[c / 255 for c in color], metallicFactor=0.0, roughnessFactor=0.75))
        meshes.append(m)
    # centre the whole assembly on the origin so it rotates about its middle
    lo = np.min([m.bounds[0] for m in meshes], axis=0)
    hi = np.max([m.bounds[1] for m in meshes], axis=0)
    centre = (lo + hi) / 2
    scene = trimesh.Scene()
    for i, m in enumerate(meshes):
        m.apply_translation(-centre)
        scene.add_geometry(m, node_name=f'{name}_{i}')
    path = OUT / f'{name}.glb'
    path.write_bytes(scene.export(file_type='glb'))
    print(f'{path.name}: {path.stat().st_size // 1024} KB, {sum(len(m.faces) for m in meshes)} faces, size {np.round(hi - lo).tolist()} mm')
