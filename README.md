# Brickly

Reszponzív, magyar nyelvű játékbolt-bemutató oldal. A közös termékfeltöltés Supabase adatbázist, képtárat és admin belépést használ.

## Helyi megnyitás

Nyisd meg az `index.html` fájlt egy böngészővel, vagy indíts egyszerű webszervert a mappában:

```sh
python3 -m http.server 4173
```

## Közös termékfeltöltés beállítása

1. Hozz létre egy Supabase-projektet a saját fiókodban.
2. A Supabase Authentication felületén hozz létre admin felhasználót a saját e-mail-címeddel. Kapcsold ki az új felhasználók nyilvános regisztrációját.
3. Az admin felhasználó UUID-ját másold ki a Supabase Authentication → Users táblából. A `supabase-setup.sql` fájlban cseréld le mindkét `ADMIN_USER_ID_HERE` részt erre az UUID-ra, majd futtasd le a fájl tartalmát a Supabase SQL Editorban.
4. A Supabase projekt URL-je és publishable kulcsa már be van írva a `supabase-config.js` fájlba. Írd az admin felhasználó UUID-ját az `adminUserId` értékébe, majd publikáld újra a GitHub Pages oldalt.
5. A `service_role` kulcsot soha ne tedd a weboldalba. A publishable kulcs a böngészőben látható; az adatbázis-hozzáférést az RLS-szabályok korlátozzák.

Ezután a bal oldali menü **Hozzáadás** pontjában admin e-maillel és jelszóval bejelentkezve lehet terméknevet, kategóriát, árat és fotót feltölteni. A fotó telefonon a kamerával is elkészíthető. A közzétett termékek és képek minden látogatónak megjelennek; az adatbázis és tárhely hozzáférését RLS-szabályok védik.

## GitHub Pages

A weboldalt a `main` ágról a `.github/workflows/pages.yml` telepíti.
