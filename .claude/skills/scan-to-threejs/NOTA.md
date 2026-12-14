# Da dove viene questa skill

Copia della skill `scan-to-threejs` dalla repo [wesbos/3d-model-anything](https://github.com/wesbos/3d-model-anything) (licenza MIT, vedi `LICENSE`), aggiunta il 14 dicembre 2026.

La skill è scritta per il visualizzatore di Wes Bos (`demos/`, `RoomModule`, `apps/room-viewer`), che **non** è in questa repo. Qui la mappa ha il suo motore (`index.html` + `stanze/<id>.js`). Usa quindi gli script di conversione e misura così come sono, ma integra il risultato nel nostro motore. Per i dettagli leggi `docs/METODO-SCAN.md`.

Script che funzionano anche qui (si lanciano dalla radice della repo, con `S=.claude/skills/scan-to-threejs/scripts`):

- `bundle_plan.py`, `bundle_to_room.py`, `prepare_photos.py`, `photos_for.py`: per gli export dell'app 3D Model Anything;
- `reconstruct_bundle.py`: colora la mesh LiDAR con le foto (richiede numpy, open3d e pillow in un virtualenv);
- `measure_scan.mjs`, `ortho.py`, `mesh_probe.py`: per gli scan `.glb` (anche Polycam);
- `fetch_textures.py`: texture CC0 da Poly Haven e ambientCG (i domini devono essere consentiti).

Script che **non** funzionano qui senza adattarli: `cap.sh`, `cmp.sh` e `cmp_photo.sh`, perché cercano il visualizzatore di Wes Bos.
