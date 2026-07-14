-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Order" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nomorPesanan" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "telepon" TEXT NOT NULL,
    "alamat" TEXT NOT NULL,
    "kota" TEXT NOT NULL,
    "kodePos" TEXT NOT NULL,
    "catatan" TEXT NOT NULL DEFAULT '',
    "metodePengiriman" TEXT NOT NULL,
    "totalHarga" REAL NOT NULL,
    "ongkir" REAL NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "paymentStatus" TEXT NOT NULL DEFAULT 'unpaid',
    "midtransOrderId" TEXT,
    "snapToken" TEXT,
    "itemsJson" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_Order" ("alamat", "catatan", "createdAt", "id", "itemsJson", "kodePos", "kota", "metodePengiriman", "nama", "nomorPesanan", "ongkir", "status", "telepon", "totalHarga") SELECT "alamat", "catatan", "createdAt", "id", "itemsJson", "kodePos", "kota", "metodePengiriman", "nama", "nomorPesanan", "ongkir", "status", "telepon", "totalHarga" FROM "Order";
DROP TABLE "Order";
ALTER TABLE "new_Order" RENAME TO "Order";
CREATE UNIQUE INDEX "Order_nomorPesanan_key" ON "Order"("nomorPesanan");
CREATE UNIQUE INDEX "Order_midtransOrderId_key" ON "Order"("midtransOrderId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
