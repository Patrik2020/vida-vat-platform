# Tesztlabor

A Render Blueprint a gyökérben található `render.yaml` fájlból hozható létre. A szolgáltatás létrehozása külön művelet; a merge önmagában nem telepít.

A szolgáltatás URL-jén a `/playground` útvonal nyitja meg a felületet, a `/health` az állapotellenőrzés, a `/docs` az API dokumentációja.

Helyben: `pnpm install`, `ENABLE_PLAYGROUND=true pnpm dev` (POSIX shell), majd `http://localhost:3000/playground`.

A sandbox nyilvános, nincs ügyfél-hitelesítés, ezért kizárólag fiktív adatokkal használható. Nem tartalmaz NAV-hitelesítő adatokat vagy beküldési funkciót. Éles ügyféladatokhoz külön hozzáférés-vezérlés és adatvédelmi felülvizsgálat szükséges. A free csomag hidegindítása lassú lehet.
