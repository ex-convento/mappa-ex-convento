"""Verifica visiva della mappa con un browser headless.

Uso (dalla cartella del progetto, con un server locale attivo):
    python3 -m http.server 8123 &
    python3 tools/screenshot.py            # vista d'insieme, desktop e telefono
    python3 tools/screenshot.py 8 9 12     # anche lo zoom su alcune zone

Richiede: pip install playwright && playwright install chromium
Salva i PNG in ./shots/ e stampa gli errori JavaScript della pagina.
"""
import asyncio, os, sys
from playwright.async_api import async_playwright

URL = os.environ.get('MAPPA_URL', 'http://localhost:8123/index.html')
ZONES = sys.argv[1:]

async def main():
    os.makedirs('shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        for name, vp in [('desktop', {'width': 1280, 'height': 900}), ('telefono', {'width': 390, 'height': 844})]:
            pg = await b.new_page(viewport=vp)
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            await pg.goto(URL)
            await pg.wait_for_timeout(5000)
            await pg.screenshot(path=f'shots/{name}-insieme.png')
            for z in ZONES:
                await pg.click(f'#zl button[data-z="{z}"]')
                await pg.wait_for_timeout(1800)
                await pg.screenshot(path=f'shots/{name}-zona-{z}.png')
            print(name, 'errori:', errs or 'nessuno')
            await pg.close()
        await b.close()

asyncio.run(main())
