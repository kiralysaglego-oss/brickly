# Brickly

Reszponzív, magyar nyelvű játékbolt-bemutató oldal. A közös termékfeltöltés Supabase adatbázist, képtárat és admin belépést használ.

## Helyi megnyitás

Nyisd meg az `index.html` fájlt egy böngészővel, vagy indíts egyszerű webszervert a mappában:

```sh
python3 -m http.server 4173
```

## Közös termékfeltöltés beállítása

1. Hozz létre egy Supabase-projektet a saját fiókodban.
2. Nyisd meg a Supabase projektben az **Authentication > Users** menüt.
3. Kattints az **Add user > Create new user** lehetőségre, adj meg admin e-mail-címet és jelszót, majd koppints a felhasználó létrehozására.
4. Másold ki az új felhasználó **UUID** értékét. Ez kerüljön mind a `supabase-setup.sql` két admin UUID helyére, mind a `supabase-config.js` `adminUserId` mezőjébe.
5. Az **Authentication > Providers > Email** részen kapcsold ki a nyilvános regisztrációt.
6. A `supabase-setup.sql` teljes tartalmát futtasd le a Supabase **SQL Editorban**.
7. Ellenőrizd, hogy a `supabase-config.js` fájlban lévő projekt URL és publishable kulcs megfelel a **Project Settings > Data API** és **Project Settings > API Keys** oldalakon látható adatoknak.
8. A `service_role` kulcsot soha ne tedd a weboldalba. A publishable kulcs a böngészőben látható; az adatbázis-hozzáférést az RLS-szabályok korlátozzák.

Ezután a bal oldali menü **Hozzáadás** pontjában admin e-maillel és jelszóval bejelentkezve lehet terméknevet, kategóriát, árat és fotót feltölteni. A fotó telefonon a kamerával is elkészíthető. A közzétett termékek és képek minden látogatónak megjelennek; az adatbázis és tárhely hozzáférését RLS-szabályok védik.

## GitHub Pages

A weboldalt a `main` ágról a `.github/workflows/pages.yml` telepíti.

## Látogatottság mérése

A Google Tag Manager konténer `GTM-5TSDSMZ6`, a GA4 mérési azonosító `G-76ZB5PQ3DW`. A Google mérőkódok csak a látogató hozzájárulása után töltődnek be; a választás a „Sütibeállítások” gombbal később módosítható.

## Pénztár tesztmód

A pénztár jelenlegi felülete kizárólag teszt: a bankkártyás és utánvétes mód kiválasztható, de rendelés, fizetés és adatküldés nem történik. Élesítés előtt fizetési szolgáltatói fiók, biztonságos szerveroldali fizetésfeldolgozás, rendelés-adatbázis, szállítási díjak és vásárlási feltételek szükségesek.
