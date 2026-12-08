# E-poe tooted MongoDB-s

See väike projekt demonstreerib MongoDB põhikontseptsioone: andmebaasi, kollektsiooni, dokumente, BSON-andmetüüpe, püsivat Docker-mahtu, päringuid, uuendusi ja kustutusi.

## Autor

- Kevin Sepp

## Projekti eesmärk

Loodakse andmebaas `ecommerce` ning kollektsioon `products`, milles on 20 kategooriatesse kuuluvat toodet:

- sülearvutid;
- telefonid;
- riided;
- raamatud.

Dokumentidel on sarnane põhiinfo, kuid erinevate toodete lisaväljad võivad erineda. Näiteks sülearvutil on `specs.ramGB`, riietel `sizes` ja raamatutel `author` ning `genres`.

## Projekti failid

| Fail | Kirjeldus |
| --- | --- |
| `seed.js` | Kustutab olemasoleva `products`-kollektsiooni sisu ja lisab 20 algandmetega toodet. Skript on korduvkäivitatav. |
| `queries.js` | Sisaldab 12 MongoDB-päringut, muudatust ja kustutamist. |
| `docker-compose.yml` | Käivitab MongoDB konteineri ja loob andmete säilitamiseks nimetatud mahu. |
| `README.md` | Projekti kirjeldus, käivitamise juhised ja uurimisküsimuste vastused. |

## Kasutatavad andmetüübid

| Tüüp | Näide |
| --- | --- |
| String | `name`, `category`, `author` |
| Number | `price`, `specs.ramGB`, `pages` |
| Boolean | `inStock` |
| Array | `tags`, `colors`, `sizes`, `genres` |
| Object | `specs` |
| Date | `addedAt` |
| ObjectId | `_id`, `supplierId` |

Näidis-dokument:

```javascript
{
  name: "Lenovo ThinkPad E14",
  category: "laptop",
  price: 799,
  inStock: true,
  addedAt: ISODate("2026-01-10T00:00:00Z"),
  supplierId: ObjectId("..."),
  specs: {
    cpu: "Intel Core i5",
    ramGB: 16,
    storageGB: 512
  },
  tags: ["business", "windows"]
}
```

## Eeldused

Vajalikud on:

- Docker;
- Docker Compose;
- terminal/PowerShell;
- MongoDB Shell (`mongosh`) konteineri sees.

MongoDB ei pea olema arvutisse eraldi paigaldatud.

## Käivitamine Docker Compose'iga

1. Klooni projekt ja liigu projekti kausta:

```bash
git clone https://github.com/kevinsepp63-svg/mitterelatsioonilised-andmebaasisusteemid-mongodb.git
cd mitterelatsioonilised-andmebaasisusteemid-mongodb
```

2. Käivita MongoDB:

```bash
docker compose up -d
```

3. Kontrolli, et konteiner töötab:

```bash
docker compose ps
```

4. Lisa algandmed:

```bash
docker compose exec mongodb mongosh /app/seed.js
```

Käsu lõpus peaks kuvatama:

```text
Tooteid kokku: 20
```

5. Käivita kõik 12 demonstratsioonipäringut:

```bash
docker compose exec mongodb mongosh /app/queries.js
```

## Käivitamine ilma Docker Compose'ita

Loo konteiner ja kopeeri projekti skriptid konteineri sisse:

```bash
docker run -d --name mongodb -p 27017:27017 mongo
docker cp seed.js mongodb:/seed.js
docker cp queries.js mongodb:/queries.js

docker exec mongodb mongosh --file /seed.js
docker exec mongodb mongosh --file /queries.js
```

## Interaktiivne kasutamine

```bash
docker compose exec mongodb mongosh
```

Seejärel MongoDB Shellis:

```javascript
use ecommerce
db.products.countDocuments()
db.products.find({ category: "laptop" }).pretty()
db.products.find({ price: { $gte: 50, $lte: 500 } })
```

## Päringud

Fail `queries.js` sisaldab järgmisi toiminguid:

1. kõikide toodete kuvamine;
2. sülearvutite filtreerimine;
3. hind suurem kui 100;
4. hind vahemikus 50–500;
5. laos olevate toodete otsimine;
6. sorteerimine hinna järgi kasvavalt;
7. viie kõige kallima toote otsimine;
8. sülearvutid, millel on vähemalt 16 GB muutmälu;
9. ainult nimede ja hindade kuvamine;
10. Acer Aspire 3 hinna muutmine;
11. kõigi riiete müügiväliselt märkimine;
12. Nokia G42 kustutamine.

Päringute 10–12 toimingud muudavad andmeid:

- Acer Aspire 3 hind muutub väärtuseks 379;
- kõik riided saavad `inStock: false`;
- Nokia G42 kustutatakse.

Algseis taastamiseks käivita uuesti:

```bash
docker compose exec mongodb mongosh /app/seed.js
```

## MongoDB Compass

GitHubi MongoDB Compassiga ühendamiseks kasuta ühenduse URL-i:

```text
mongodb://localhost:27017
```

Vali andmebaas `ecommerce` ja seejärel kollektsioon `products`.

## Schemaless-i katsed

MongoDB ei sea dokumendile andmetüübi- või väljanõudeid, kui kollektsioonil pole valideerimisreeglit. Katsed saavad olema eraldi kollektsioonis `test_products`.

1. Toode ilma `name` väljata:

```javascript
db.test_products.insertOne({ category: "book", price: 10 })
```

Lisamine õnnestub.

2. Hind tekstina:

```javascript
db.test_products.insertOne({ name: "Test", price: "kakskümmend" })
```

Lisamine õnnestub, kuid `price` on salvestatud stringina. Arvupõhine filtreerimine ja sorteerimine ei tööta oodatult.

3. Tühi dokument:

```javascript
db.test_products.insertOne({})
```

Lisamine õnnestub. MongoDB genereerib dokumendile `_id` väärtuse.

4. Kaks sama `_id` väärtusega dokumenti:

```javascript
db.test_products.insertOne({ _id: 1, name: "A" })
db.test_products.insertOne({ _id: 1, name: "B" })
```

Esimene lisamine õnnestub, teine annab veateate `E11000 duplicate key error`, sest `_id` peab kollektsioonis olema unikaalne.

5. Uue välja lisamine:

```javascript
db.test_products.updateOne(
  { _id: 1 },
  { $set: { color: "red" } }
)
```

Lisavälja lisamine õnnestub. Sama kollektsiooni dokumentid võivad omada erinevaid välju.

6. Negatiivse hinnaga toode:

```javascript
db.test_products.insertOne({ name: "Test", price: -50 })
```

Lisamine õnnestub, kui kollektsioonil pole kehtivaid minimaalse hinna reegleid.

## Valideerimise katse

Valideerimise lisamiseks loome kollektsiooni `test_validated`:

```javascript
db.createCollection("test_validated", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "price"],
      properties: {
        name: { bsonType: "string" },
        price: { bsonType: "number", minimum: 0 }
      }
    }
  }
})
```

Katseandmed:

```javascript
db.test_validated.insertOne({ price: 10 })
db.test_validated.insertOne({ name: "Test", price: "kakskümmend" })
db.test_validated.insertOne({})
db.test_validated.insertOne({ name: "Test", price: -50 })
db.test_validated.insertOne({ name: "Test", price: 50 })
```

Neli esimest dokumenti ei läbi valideerimist ja viimane dokument lisatakse edukalt:

- `name` on kohustuslik;
- `price` on kohustuslik;
- `name` peab olema string;
- `price` peab olema arv;
- `price` peab olema vähemalt 0.

## Uurimisküsimused

### Mis vahe on andmebaasil, kollektsioonil ja dokumendil?

- **Andmebaas** on kollektsioonide kogum. Selle projekti andmebaas on `ecommerce`.
- **Kollektsioon** on dokumentide grupp. Relatsioonilise andmebaasi tabeli sarnane kogum on `products`.
- **Dokument** on üks JSON-il või BSON-il põhinev kirje. Üks dokument kirjeldab üht toodet.

### Mis vahe on JSON-il ja BSON-il?

JSON on inimloetav tekstivorming. BSON on MongoDB-s kasutatav binaarne andmevorming, mis võimaldab kiiremat töötlemist ning toetab lisatüüpe, nagu `Date`, `ObjectId`, `Int32`, `Int64` ja `Decimal128`.

### Milleks kasutatakse `_id` välja?

`_id` on dokumendi unikaalne identifikaator. Kui kasutaja seda ei sisesta, genereerib MongoDB väärtuse tüübiga `ObjectId`. `_id` peab kollektsioonis olema unikaalne ja selle järgi saab dokumenti kiiresti leida.

### Kas dokumentidel peavad olema samad väljad?

Ei. Sama kollektsiooni dokumentidel võivad väljad erineda. Näiteks arvutil on `specs`, kuid särgil on `sizes`. Vajaduse korral saab sarnasust sundida kollektsiooni `$jsonSchema`-valideerimisega.

### Kuidas lahendataks sama ülesanne relatsioonilises andmebaasis?

Loodaks näiteks tabelid `products`, `laptops`, `phones`, `clothing` ja `books`. Kategooriatabelid viitaksid tootele välisvõtmega `product_id`. Massiivsed väärtused, näiteks värvid, suurused ja žanrid, oleksid eraldi seose- või alamtabelites. Andmeid ühendataks `JOIN`-päringutega ja väljade ning andmetüüpide jaoks kehtiks kindel skeem.

### Kuidas takistada vigaste andmete sisestamist?

Kasuta kollektsiooni valideerimist. Näiteks `$jsonSchema` võib nõuda kohustuslikke välju, kontrollida väljade BSON-tüüpe ja piirata väärtusi:

```javascript
name: { bsonType: "string" }
price: { bsonType: "number", minimum: 0 }
```

Unikaalsete äriväärtuste, näiteks ISBN-i või e-posti aadressi, jaoks saab lisada unikaalse indeksi:

```javascript
db.products.createIndex({ isbn: 1 }, { unique: true })
```

Valideerimisvea korral lükkab MongoDB vigase dokumendi tagasi veaga `Document failed validation`.

## Andmete puhastamine ja konteineri kustutamine

Peata ja eemalda konteinerid, kuid säilita andmed Docker mahu kaudu:

```bash
docker compose down
```

Kustuta konteinerid ja `products`-andmed sisaldav nimetatud maht:

```bash
docker compose down -v
```

Või eemalda eraldi käivitatud MongoDB konteiner:

```bash
docker rm -f mongodb
```
