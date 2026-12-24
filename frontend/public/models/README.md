# Custom 3D Vehicle Models (`.glb` / `.gltf`)

TN Self Drives ships with built-in, high-detail procedural PBR 3D vehicle models for every body type (`hatchback`, `sedan`, `suv`, `mpv`) so the interactive 3D hero and showroom work instantaneously with zero external dependencies.

To replace any vehicle with a custom photorealistic `.glb` / `.gltf` asset:

1. Optimize your model (Draco compression recommended, target < 5 MB, centered at origin, facing `+Z`).
2. Place the file inside this folder, e.g.:
   - `frontend/public/models/hyundai-creta.glb`
   - `frontend/public/models/toyota-innova.glb`
   - `frontend/public/models/maruti-baleno.glb`
   - `frontend/public/models/maruti-swift.glb`
3. In the **Admin Dashboard -> Fleet**, edit the vehicle and set **3D Model URL** to `/models/hyundai-creta.glb` (or a hosted HTTPS `.glb` URL).

The showroom automatically loads the custom `.glb` via `useGLTF` and falls back seamlessly to the sculpted procedural 3D model if a model fails to load or is not configured.
