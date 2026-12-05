-- Kategori toko baru: lembaga & toko digabung jadi website.
UPDATE "Product" SET "category" = 'website' WHERE "category" IN ('lembaga', 'toko');
