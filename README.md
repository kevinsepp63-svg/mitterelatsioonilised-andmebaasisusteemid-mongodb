# E-poe tooted MongoDB-s

## Autorid

- Kevin Sepp

## Failid

- `seed.js` – loob andmebaasi `ecommerce`, kollektsiooni `products` ja lisab 20 toodet (`insertOne` ja `insertMany`).
- `queries.js` – 12 päringut ülesannete numbritega.
- `docker-compose.yml` – MongoDB käivitamine Docker Compose'iga (valikuline).

Andmetüübid: String (`name`), Number (`price`), Boolean (`inStock`), Array (`tags`, `colors`, `sizes`, `genres`), Object (`specs`), Date (`addedAt`), ObjectId (`_id` ja `supplierId`).

## Käivitamise juhis

Vaja on Dockerit ja Gitit. Kui Docker nõuab õigusi, pane käskude ette `sudo`.

1. Klooni repositoorium ja mine kausta:

```
git clone https://github.com/kevinsepp63-svg/mitterelatsioonilised-andmebaasisusteemid-mongodb.git
cd mitterelatsioonilised-andmebaasisusteemid-mongodb
```

2. Käivita MongoDB Dockeris:

```
docker run -d --name mongodb -p 27017:27017 mongo
```

3. Kopeeri failid konteinerisse:

```
docker cp seed.js mongodb:/seed.js
docker cp queries.js mongodb:/queries.js
```

4. Sisesta andmed (lõpus peab olema rida `Tooteid kokku: 20`):

```
docker exec mongodb mongosh --file /seed.js
```

5. Käivita päringud:

```
docker exec mongodb mongosh --file /queries.js
```

6. Käsurea avamiseks katsete tegemiseks:

```
docker exec -it mongodb mongosh
```

7. Konteineri peatamine ja kustutamine:

```
docker rm -f mongodb
```

`seed.js` kustutab kollektsiooni enne lisamist, seega seda võib käivitada mitu korda. Päringud 10–12 muudavad andmeid, algseisu taastamiseks käivita `seed.js` uuesti.

Docker Compose'iga saab sammud 2 ja 3 asendada ühe käsuga, sest fail ühendab `seed.js` ja `queries.js` konteineriga:

```
docker compose up -d
docker compose exec mongodb mongosh --file /seed.js
docker compose exec mongodb mongosh --file /queries.js
```

Graafiliseks vaatamiseks ühenda Compass aadressiga `mongodb://localhost:27017`.

## Katsed

Katsed tehakse eraldi kollektsioonis `test_products`:

```
docker exec -it mongodb mongosh
use ecommerce
```

### 1. Toode ilma nimeta

```
db.test_products.insertOne({ category: "book", price: 10 })
```

Tulemus: lisati edukalt. MongoDB on schemaless ja ei nõua ühtegi välja, kui valideerimist pole seadistatud.

### 2. Hind tekstina

```
db.test_products.insertOne({ name: "Test", price: "kakskümmend" })
```

Tulemus: lisati edukalt, väli salvestati Stringina. MongoDB ei kontrolli andmetüüpi, kui reegleid pole. Probleem tekib päringutes: `{ price: { $gt: 100 } }` ei leia tekstina salvestatud hindu ja sorteerimine segab tüübid.

### 3. Tühi dokument

```
db.test_products.insertOne({})
```

Tulemus: lisati edukalt. MongoDB lisab dokumendile ise `_id` välja ja sellest piisab.

### 4. Kaks sama `_id`-ga dokumenti

```
db.test_products.insertOne({ _id: 1, name: "A" })
db.test_products.insertOne({ _id: 1, name: "B" })
```

Tulemus: esimene õnnestus, teine andis vea `E11000 duplicate key error`. `_id` peab kollektsioonis olema unikaalne, selleks on `_id` väljal automaatselt unikaalne indeks.

### 5. Uue välja lisamine olemasolevale tootele

```
db.test_products.updateOne({ _id: 1 }, { $set: { color: "red" } })
```

Tulemus: õnnestus. Dokumendi struktuur on paindlik ja väljad võivad dokumentiti erineda.

### 6. Negatiivse hinnaga toode

```
db.test_products.insertOne({ name: "Test", price: -50 })
```

Tulemus: lisati edukalt. MongoDB ei tea, et hind ei tohi olla negatiivne, kui seda reeglina ei määra.

### Katse valideerimisega

```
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

db.test_validated.insertOne({ price: 10 })
db.test_validated.insertOne({ name: "Test", price: "kakskümmend" })
db.test_validated.insertOne({})
db.test_validated.insertOne({ name: "Test", price: -50 })
db.test_validated.insertOne({ name: "Test", price: 50 })
```

Tulemus: esimesed neli (nimeta, hind tekstina, tühi dokument, negatiivne hind) annavad vea `Document failed validation`, viimane (korrektne) õnnestub. Duplikaat `_id` ja uue välja lisamine käituvad nagu enne.

## Uurimisküsimused

### 1. Mis on database, collection ja document?

Database (andmebaas) on kollektsioonide kogum, antud töös `ecommerce`. Collection (kollektsioon) on dokumentide grupp, sarnane tabeliga, antud töös `products`. Document (dokument) on üks kirje JSON-i sarnases vormingus, väljade ja väärtuste kogum, näiteks üks toode.

### 2. Mis vahe on JSON-il ja BSON-il?

JSON on tekstipõhine vorming, mida inimene saab lugeda. BSON (Binary JSON) on selle binaarne versioon, milles MongoDB andmeid salvestab. BSON toetab rohkem andmetüüpe (Date, ObjectId, Int32, Int64, Decimal128, binaarandmed), JSON-il on vaid string, number, boolean, array, object ja null. BSON on arvutile kiirem töödelda.

### 3. Milleks kasutatakse `_id` välja?

`_id` on dokumendi unikaalne identifikaator, igal dokumendil peab see olema. Kui seda ise ei anta, genereerib MongoDB `ObjectId` tüüpi väärtuse. Selle järgi saab dokumenti kiiresti leida ja see tagab, et kahte sama `_id`-ga dokumenti ühes kollektsioonis ei ole.

### 4. Kas dokumentidel peavad olema samad väljad?

Ei pea. Sama kollektsiooni dokumentidel võivad olla erinevad väljad (sülearvutil `specs.ramGB`, raamatul `author`). Vajadusel saab samade väljade nõude seada validatsiooniga.

### 5. Kuidas lahendaksid sama ülesande relatsioonilises andmebaasis?

Tehtaks tabelid, näiteks `products` (id, name, category, price, in_stock) ning kategooriapõhised tabelid `laptops`, `phones`, `clothing` ja `books`, mis viitavad tootele võõrvõtmega (`product_id`). Massiive (märksõnad, suurused, värvid) hoitaks eraldi tabelites seostega. Päringutes kasutataks `JOIN`-e. Struktuur on range, iga veerg peab olema eelnevalt kirjeldatud ja tüübid on kindlad. MongoDB-s on kõik üks dokument ja JOIN-e pole vaja.

### 6. Kuidas saab MongoDB-s vigaste andmete sisestamist takistada?

Kasutades kollektsioonil skeemi valideerimist (`$jsonSchema` validator), mis nõuab kohustuslikke välju, kontrollib tüüpe ja väärtuste piire (näiteks `price` peab olema number ja vähemalt 0). Lisaks saab unikaalsete väärtuste jaoks luua unikaalse indeksi (`createIndex({ isbn: 1 }, { unique: true })`). Vigane dokument lükatakse tagasi veaga `Document failed validation`.
