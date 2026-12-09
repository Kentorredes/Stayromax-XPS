# STAYROMAX XPS board model template

## Files

- `STAYROMAX-XPS-Board-Template.blend` — editable Blender scene. Open this to replace the placeholder with your model.
- `STAYROMAX-XPS-Board-Template.glb` — web-ready export containing only the board and its materials.
- `board-template-preview.png` — picture of the template.
- `create_board_template.py` — script used to create the files.

## Replace the placeholder in Blender

1. Open `STAYROMAX-XPS-Board-Template.blend`.
2. In the Outliner, expand **EXPORT - Board (select this only)**.
3. Delete `BOARD_BACK_SKIN_REPLACE_ME` and `BOARD_FRONT_SKIN_REPLACE_ME`.
4. Import or paste your board model. Keep the board centered around the 3D cursor/origin and parent it to `STAYROMAX_BOARD_ROOT`.
5. Match the template's orientation: the board's wide direction is X, its 600 mm direction is Z, and its 50 mm thickness is Y. The display face points toward Blender's -Y direction.
6. Keep the whole board within **1250 × 600 × 50 mm**. Keep `STAYROMAX_BOARD_ROOT` at location `(0, 0, 0)` and rotation `(0, 0, 0)`.
7. Select the root and all board parts in **EXPORT - Board**. Use **File → Export → glTF 2.0**, choose **glTF Binary (.glb)**, enable **Selected Objects**, then export over `STAYROMAX-XPS-Board-Template.glb`.

The **STUDIO - preview only (not exported)** collection contains the camera, backdrop, and lights for viewing the board in Blender. Leave those objects out of the GLB export.

## Website fit

The site currently shows a 1250 × 600 mm board and starts at 50 mm thickness. The `.glb` is oriented for the website's Three.js scene (X = width, Y = height, front = +Z). The site draws its logo separately. Its thickness and surface-finish controls currently change the procedural board, so those controls will need to be connected to model parts or variants when the new model is integrated.
