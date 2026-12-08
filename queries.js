db = db.getSiblingDB("ecommerce");

print("1. Kõik tooted");
printjson(db.products.find().toArray());

print("2. Sülearvutid");
printjson(db.products.find({ category: "laptop" }).toArray());

print("3. Hind üle 100");
printjson(db.products.find({ price: { $gt: 100 } }).toArray());

print("4. Hind 50-500");
printjson(db.products.find({ price: { $gte: 50, $lte: 500 } }).toArray());

print("5. Laos saadaval");
printjson(db.products.find({ inStock: true }).toArray());

print("6. Hinna järgi kasvavalt");
printjson(db.products.find().sort({ price: 1 }).toArray());

print("7. Viis kallimat");
printjson(db.products.find().sort({ price: -1 }).limit(5).toArray());

print("8. Sülearvutid vähemalt 16 GB");
printjson(db.products.find({ category: "laptop", "specs.ramGB": { $gte: 16 } }).toArray());

print("9. Ainult nimi ja hind");
printjson(db.products.find({}, { _id: 0, name: 1, price: 1 }).toArray());

print("10. Hinna muutmine");
printjson(db.products.updateOne({ name: "Acer Aspire 3" }, { $set: { price: 379 } }));

print("11. Riided mittesaadavaks");
printjson(db.products.updateMany({ category: "clothing" }, { $set: { inStock: false } }));

print("12. Toote kustutamine");
printjson(db.products.deleteOne({ name: "Nokia G42" }));