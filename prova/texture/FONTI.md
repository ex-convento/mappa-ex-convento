# Texture della prova realistica (patio)

Tutte CC0, scaricate con `.claude/skills/scan-to-threejs/scripts/fetch_textures.py`, rese neutre (grigie) e tinte in pagina.

- `tufo_*`: Poly Haven, sandstone_blocks_04 (3 × 3 m). Tinta ocra o rosa a seconda del muro.
- `lastre_*`: Poly Haven, large_sandstone_blocks_01 (3 × 3 m). Pavimento a lastre di pietra, tinta pietra chiara.

Tinte di partenza (dai fotogrammi del video del patio, schiarite verso il pastello su richiesta di Francesco):
ocra `#eeba8b`, rosa `#dfa99a`. Vanno ritoccate in pagina finché la resa sotto il sole non coincide con il video.
- `legno_*`: Poly Haven, weathered_planks (CC0). Legno vecchio del pannello arancione e delle due tavole vicino all’arco.

Modelli 3D (`prova/modelli/`, scaricati con `tools/scarica_modello.py`): Poly Haven, CC0 — `planter_pot_clay`, `weed_plant_02`. I modelli della zona forni del giro 80 (scaffali, vasi, scatole, sgabello, cono) non ci sono più: dal giro 141 tutto è disegnato nel codice. Tutti alleggeriti con `tools/prepara_modello.py`. Dal giro 146 le geometrie sono compresse con meshopt (file `<nome>_c.bin`), tranne `weed_plant_02`.

Modelli 3D da Sketchfab (licenza CC-BY 4.0, scaricati con `tools/scarica_sketchfab.py`, alleggeriti con `tools/prepara_modello.py`; la fonte è anche in `FONTE.txt` dentro ogni cartella):
- `scala`: "A wooden ladder" di G-Box (gabszf), https://sketchfab.com/3d-models/a-wooden-ladder-83dbc196405d4e9a8b332d0d504c05d5 — ridotta a 6000 triangoli, colore schiarito e desaturato (legno vecchio grigio).
- `aloe`: "Aloe Plant" di Lassi Kaukonen (thesidekick), https://sketchfab.com/3d-models/aloe-plant-abacab4588fe48108e2edba18b5a8db0 — ridotta a 15000 triangoli.
- `secchio`: "Pail Bucket Plastic 3D Scan" di grafi (zdenkoroman), https://sketchfab.com/3d-models/pail-bucket-plastic-3d-scan-53e3310475974512b39dc46f3a3d7dd5 — ridotto a 8000 triangoli, senza le mappe speculari, scurito in pagina.
- `paletta2`: "Dustpan" di KargaEntiti, https://sketchfab.com/3d-models/dustpan-1cb11820b7964b2186bb37b62ca7f9f9 (CC-BY) — 6300 triangoli, larga 28 cm, tinta grigio scuro. Sostituisce la paletta di c_irby_paint, troppo piatta (giro 48).
- `scopa2`: "Broom" di 1-3D.com, https://sketchfab.com/3d-models/broom-dba39c4dbed747fab4adb5cd2819e97c — licenza **CC-BY-SA 4.0** (accettata da Francesco, giro 49): il modello modificato (manico e testa ridipinti in rosso, scalato a 1,40 m) resta sotto la stessa licenza. 924 triangoli.
- `cactus2`: "Tree-like Cactus Cereus peruvianus" di matousekfoto, https://sketchfab.com/3d-models/tree-like-cactus-cereus-peruvianus-8b1baf5ffe894d95b8411c6bfec9042b (CC-BY). Tolto il vaso e deformato con `tools/cactus_cereus.py` (tronco lungo 1 m, bracci fino a 2 m sopra la terra), 30000 triangoli.
- `yucca`: "I KEA_YUCCA ELEPHANTIPES Planta" di Roberto Domínguez (vmmaniac), https://sketchfab.com/3d-models/i-kea-yucca-elephantipes-planta-a7ebeb174f9c4db88c9e03ac9548896c. 12000 triangoli, alta 1,1 m.
- `pallet2`: "Euro-pallet" di Wittybacon, https://sketchfab.com/3d-models/euro-pallet-4f38d1e992e94966b6ceb2754cc16a22 (CC-BY). Ridotto a 15000 triangoli; sostituisce la scansione di Spogna, che ridotta aveva la superficie rovinata (giro 48).
- `cespuglio`: "Cliff Shrub For Terrain" di Natural_Disbuster (lemedesign), https://sketchfab.com/3d-models/cliff-shrub-for-terrain-7a0f2bf2982c4ff8bacc67856fdbfae2 (CC-BY). 244 triangoli, portato a 1 m di altezza, normali ammorbidite, tolta la mappa delle normali, foglie a 512 px. Tutto il verde attorno al convento (giro 117).
- `vasca`: "CC0 - Plastic Wash Basin 2" di plaggy, https://sketchfab.com/3d-models/cc0-plastic-wash-basin-2-1524f04f2d8147d7a63d36bfee1c5458. Licenza su Sketchfab: CC-BY. Tinta grigia.
- `seduta`: "Chair" di ClearMeshStudio (saeedsd), https://sketchfab.com/3d-models/chair-6626eb6140654973a75a5694ee8907aa. Ho tenuto una sola seduta della panca da tre (588 facce), ingrandita al 125%. Nel patio la seduta è ripetuta quattro volte sulla trave.

Esterno, giro 95 (Poly Haven, CC0, scaricate con `fetch_textures.py`, solo la mappa colore, 1K e 512 px sul telefono):
- `intonaco_diff.webp`: red_plaster_weathered di Amal Kumar (tessera 2 m), resa grigia (`neutral`) e tinta in pagina del rosa della foto del patio. Fianco sul vicolo.
- `esterno_muro_lab.webp` (non scaricata): dalla foto del muro alto del patio, con `tools/muro_lab_da_foto.py`. Fasce dell'edificio del Laboratorio, parapetti, comignoli.

Esterno, giro 114 (Poly Haven, CC0, solo la mappa colore; tinte in pagina guardando i video dal drone, che non sono nel progetto):
- `tetto_diff.webp`: [rustic_stone_wall_02](https://polyhaven.com/a/rustic_stone_wall_02) di Amal Kumar (tessera 1,5 m). Tutti i tetti e le terrazze (al posto di precast_stone_paving, tolta).
- `cortile_diff.webp`: [grass_path_2](https://polyhaven.com/a/grass_path_2) di Rob Tuytel. Giardino dietro il convento.
- `erba_diff.webp`: [leafy_grass](https://polyhaven.com/a/leafy_grass) di Charlotte Baglioni (512 px, 256 sul telefono). Terreno sopra il muro a secco.

Giardino, giro 166 (Poly Haven, CC0, 2K, ricomposte con `tools/muri_giardino.py`):
- `giardino_muro.webp`, `giardino_muro_nor.webp` e `prova/stanze/giardino_rilievo.js`: [stone_wall](https://polyhaven.com/a/stone_wall), [rock_face_03](https://polyhaven.com/a/rock_face_03), [worn_rock_natural_01](https://polyhaven.com/a/worn_rock_natural_01), resi grigi. Muro a secco, massi, cornici in fondo.
- `giardino_intonaco.webp`: [plastered_stone_wall](https://polyhaven.com/a/plastered_stone_wall) (rosso e blu) e worn_rock_natural_01 (verde). Retro del convento, corpi in fondo, portale.
- `giardino_terra.webp`: [rocky_trail](https://polyhaven.com/a/rocky_trail) con sassolini e paglia disegnati. Terreno.
- `bar_sagome.webp` (non scaricata): assi sagomate e scritta del bar, disegnate con `tools/sagome_bar.py`; dalla foto vengono solo i contorni.

Laboratorio, giro 111 (ambientCG, CC0, 512 px; colori portati sulla media misurata nelle foto della stanza, che non sono nel progetto):
- `lab_marmo.webp`, `lab_granito.webp`, `lab_granito_scuro.webp`, `lab_granito_fine.webp`, `lab_giallina.webp` (non scaricate): pietre dei tavoli, disegnate con `tools/pietre_lab.py` (giri 135 e 161).
- `lab_piastrella.webp`: Marble020, pavimento. `lab_intonaco_nor.webp`: PaintedPlaster017 (solo il rilievo), muri e volta. `lab_pino.webp`: Wood092, legni.
- `lab_dettagli.webp` (non scaricata): finiture ed etichette inventate di scaffale, spianatrice e tornio, e cartoni, polistirolo, stoffe e truciolato del Deposito, disegnate con `tools/dettagli_lab.py` (giri 162 e 163).
- `lab_luce.webp` e `lab_luce_volume.webp` (non scaricate): luce del Laboratorio, calcolata con `tools/luce_sala.js` (giro 134).
- `dep_dettagli.webp` (Deposito, giro 113), tre texture in grigio nei tre canali, fatte con `tools/dettagli_materiali.py`: rosso `lab_pino.webp` (Wood092, ambientCG, CC0), verde Cardboard004 (ambientCG, CC0), blu [oriented_strand_board](https://polyhaven.com/a/oriented_strand_board) (Poly Haven, CC0).
- `forni_luce.webp` e `forni_luce_volume.webp` (non scaricate): luce della zona forni, calcolata allo stesso modo (giro 137).
- `dep_luce.webp` e `dep_luce_volume.webp` (non scaricate): luce del Deposito, calcolata come quella del Laboratorio (giro 136).

Gioco della gatta (`gatta/modelli/`, giro 102):
- `totore.glb`: "Somali Cat Animated ver 1.2" di DreamNoms, https://sketchfab.com/3d-models/somali-cat-animated-ver-12-e185c3fd92b64c32b4515a32b29252fc — licenza CC-BY 4.0. Dal giro 187 corpo, testa e pelo sono rifatti da zero come Totore con `tools/totore/` (forma nostra, colore dalle foto di Francesco); dell'originale restano scheletro, animazioni e pesi del corpo. `pelo_totore.jpg` è la mappa di Francesco del giro 103, non più usata dal gioco. Fonte anche in `gatta/modelli/FONTE.txt`.
- Libreria three-mesh-bvh (licenza MIT, da jsDelivr) per le collisioni della gatta.

Serata di stand-up (`serata/`, giro 122):
- `serata/sedia.json`: "Office chair (LOW-POLY)" di kreems, https://sketchfab.com/3d-models/office-chair-low-poly-f353bbc60e6747de83fd0c616fd970b3 — licenza CC-BY 4.0. Tolte le texture, raddrizzata, scalata e ricolorata (struttura nera, cuscini bianchi) con `tools/sedia_serata.py`.
- `serata/sgabelli.json` e, per la mappa, `prova/modelli/sgabello_alto_nero/` e `sgabello_alto_verde/` (giro 126, `tools/sgabelli_alti.py`): "Bar chair" di sunhawk_kingdom, https://sketchfab.com/3d-models/bar-chair-6199043ace3a4545afed4cea060bd7ce, e "Chair" di inven2000, https://sketchfab.com/3d-models/chair-d886d8ef385f4402846dfb523292c86f — licenza CC-BY 4.0. Tolte le texture, scalati e ricolorati; il verde semplificato e con il palo più sottile.
- `serata/muro_*.webp`, `volta.webp`, `pavimento.webp` (giro 124): disegnate con `tools/serata_texture.py`; il pavimento usa `lab_piastrella.webp`. `luce*`, `ombra_sedia.webp`: calcolate con `tools/serata_luce.js`.
- `serata/frisa.webp`: ridisegno del roll-up di Frisa Comedy Club; marchio e grafica sono loro. Caratteri usati: Jost e Nunito (licenza OFL).
- `studio_truciolato.webp` (giro 157): truciolato del bancone dello Studio, disegnato con `tools/truciolato.js`.

Facciata, giro 192:
- `esterno_grana.webp`: [white_stucco_02](https://polyhaven.com/a/white_stucco_02) di Dimitrios Savva (Poly Haven, CC0, tessera 1,8 m): rilievo e tono, si vede solo da vicino. Preparata con `tools/facciata_rilievo.py`.
- `esterno_portone.webp` e `esterno_portone_ril.webp` (non scaricate): legno e pietra dalle foto di Francesco del 27 dicembre 2026, con `tools/portone_da_foto.py`. `esterno_facciata.webp` è la foto del giro 66 senza ciò che ora è un oggetto; `esterno_facciata_ril.webp` è il suo rilievo.

Facciata e chiesa, giro 195: `esterno_portale.webp` e `_ril` (non scaricate) dalla foto frontale del portale, con `tools/portale_da_foto.py`; `esterno_facciata.webp` ora dalla foto frontale nitida del 27 dicembre 2026 e, attorno alla finestra, da quella di scorcio; `esterno_intonaco_a.webp` è una tessera composta con pezzi della stessa facciata (`tools/intonaco_da_foto.py`).

Ala e Laboratorio, giro 200: `esterno_ala.webp` e `_ril` (non scaricate) dalle foto di Francesco del 29 dicembre 2026, con `tools/ala_da_foto.py`; `lab_striscione.webp` (striscione dell'associazione e travi scritte dello scaffale), con `tools/striscione_da_foto.py`. Le foto non sono nel progetto.

Chiostro, giro 206: `chiostro_luce*.webp` calcolate con `tools/luce_sala.js`. Divano: `prova/modelli/divano/`, da "Leather Sofa" di alexguerreros (https://sketchfab.com/3d-models/leather-sofa-812492013524436788d827e100f935f8), CC BY 4.0, portato a due posti e tinto di marrone con `tools/divano.py`.
