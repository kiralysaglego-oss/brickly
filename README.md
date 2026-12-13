# Brickly

Reszponzív, magyar nyelvű játékbolt-bemutató oldal. A közös termékfeltöltés Supabase adatbázist, képtárat és admin belépést használ.

## Helyi megnyitás

Nyisd meg az `index.html` fájlt egy böngészővel, vagy indíts egyszerű webszervert a mappában:

```sh
python3 -m http.server 4173
```

## Közös termékfeltöltés beállítása

1. Hozz létre egy Supabase-projektet a saját fiókodban.
2. A Supabase SQL Editorban nyisd meg a `supabase-setup.sql` fájlt, az `ADMIN_EMAIL_HERE` szöveget cseréld a saját admin e-mail-címedre, majd futtasd le.
3. A Supabase Authentication felületén adj hozzá admin felhasználót ugyanezzel az e-mail-címmel. Kapcsold ki az új felhasználók nyilvános regisztrációját, hogy csak az admin férhessen hozzá a feltöltéshez.
4. A Supabase projekt URL-jét és `anon`/publishable kulcsát írd a `supabase-config.js` megfelelő mezőibe. Az `adminEmail` mezőbe az admin e-mail-cím kerüljön. A `service_role` kulcsot soha ne tedd a weboldalba.
5. Publikáld újra a GitHub Pages oldalt.

Ezután a bal oldali menü **Hozzáadás** pontjában admin e-maillel és jelszóval bejelentkezve lehet terméknevet, kategóriát, árat és fotót feltölteni. A fotó telefonon a kamerával is elkészíthető. A közzétett termékek és képek minden látogatónak megjelennek; az adatbázis és tárhely hozzáférését RLS-szabályok védik.

## GitHub Pages

A weboldalt a `main` ágról a `.github/workflows/pages.yml` telepíti.
