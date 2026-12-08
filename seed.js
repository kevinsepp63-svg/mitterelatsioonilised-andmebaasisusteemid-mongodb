db = db.getSiblingDB("ecommerce");
db.products.drop();

const supplierId = new ObjectId();

db.products.insertOne({
  name: "Lenovo ThinkPad E14",
  category: "laptop",
  price: 799,
  inStock: true,
  addedAt: new Date("2026-01-10"),
  supplierId: supplierId,
  specs: { cpu: "Intel Core i5", ramGB: 16, storageGB: 512 },
  tags: ["business", "windows"]
});

db.products.insertMany([
  { name: "ASUS Vivobook 15", category: "laptop", price: 549, inStock: true, addedAt: new Date("2026-01-12"), supplierId: supplierId, specs: { cpu: "AMD Ryzen 5", ramGB: 8, storageGB: 512 }, tags: ["student"] },
  { name: "Apple MacBook Air M3", category: "laptop", price: 1299, inStock: true, addedAt: new Date("2026-02-01"), supplierId: supplierId, specs: { cpu: "Apple M3", ramGB: 16, storageGB: 512 }, tags: ["apple"] },
  { name: "HP Pavilion 15", category: "laptop", price: 649, inStock: false, addedAt: new Date("2026-02-14"), supplierId: supplierId, specs: { cpu: "Intel Core i7", ramGB: 16, storageGB: 1024 }, tags: ["home"] },
  { name: "Acer Aspire 3", category: "laptop", price: 399, inStock: true, addedAt: new Date("2026-03-03"), supplierId: supplierId, specs: { cpu: "Intel Core i3", ramGB: 8, storageGB: 256 }, tags: ["budget"] },

  { name: "iPhone 15", category: "phone", price: 899, inStock: true, addedAt: new Date("2026-01-20"), supplierId: supplierId, specs: { os: "iOS", storageGB: 128, screenInch: 6.1 }, colors: ["black", "blue"] },
  { name: "Samsung Galaxy S24", category: "phone", price: 799, inStock: true, addedAt: new Date("2026-01-25"), supplierId: supplierId, specs: { os: "Android", storageGB: 256, screenInch: 6.2 }, colors: ["black", "gray"] },
  { name: "Google Pixel 8a", category: "phone", price: 499, inStock: true, addedAt: new Date("2026-02-10"), supplierId: supplierId, specs: { os: "Android", storageGB: 128, screenInch: 6.1 }, colors: ["blue", "white"] },
  { name: "Xiaomi Redmi Note 13", category: "phone", price: 229, inStock: false, addedAt: new Date("2026-02-20"), supplierId: supplierId, specs: { os: "Android", storageGB: 128, screenInch: 6.67 }, colors: ["black", "green"] },
  { name: "Nokia G42", category: "phone", price: 149, inStock: true, addedAt: new Date("2026-03-05"), supplierId: supplierId, specs: { os: "Android", storageGB: 128, screenInch: 6.56 }, colors: ["gray"] },

  { name: "Talvejope", category: "clothing", price: 119, inStock: true, addedAt: new Date("2026-01-05"), supplierId: supplierId, material: "polyester", sizes: ["S", "M", "L", "XL"] },
  { name: "Teksapüksid", category: "clothing", price: 59, inStock: true, addedAt: new Date("2026-01-08"), supplierId: supplierId, material: "cotton", sizes: ["30", "32", "34"] },
  { name: "Villane kampsun", category: "clothing", price: 75, inStock: true, addedAt: new Date("2026-01-18"), supplierId: supplierId, material: "wool", sizes: ["S", "M", "L"] },
  { name: "Puuvillane T-särk", category: "clothing", price: 15, inStock: true, addedAt: new Date("2026-02-02"), supplierId: supplierId, material: "cotton", sizes: ["S", "M", "L"] },
  { name: "Jooksutossud", category: "clothing", price: 89, inStock: false, addedAt: new Date("2026-02-25"), supplierId: supplierId, material: "synthetic", sizes: ["M", "L"] },

  { name: "Tõde ja õigus I", category: "book", price: 24, inStock: true, addedAt: new Date("2026-01-03"), supplierId: supplierId, author: "A. H. Tammsaare", pages: 400, genres: ["classic"] },
  { name: "Clean Code", category: "book", price: 42, inStock: true, addedAt: new Date("2026-01-15"), supplierId: supplierId, author: "Robert C. Martin", pages: 464, genres: ["programming"] },
  { name: "Sapiens", category: "book", price: 19, inStock: true, addedAt: new Date("2026-02-05"), supplierId: supplierId, author: "Yuval Noah Harari", pages: 498, genres: ["history"] },
  { name: "Kevade", category: "book", price: 12, inStock: true, addedAt: new Date("2026-02-18"), supplierId: supplierId, author: "Oskar Luts", pages: 240, genres: ["classic"] },
  { name: "The Pragmatic Programmer", category: "book", price: 45, inStock: false, addedAt: new Date("2026-03-01"), supplierId: supplierId, author: "Andrew Hunt", pages: 352, genres: ["programming"] }
]);

print("Tooteid kokku: " + db.products.countDocuments());