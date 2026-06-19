-- =======================================================
-- FINAL PROJECT PEMROGRAMAN SQL II
-- SISTEM INVENTARIS BARANG PERKEBUNAN
-- =======================================================

-- Membuat Database (Bila belum ada)
CREATE DATABASE IF NOT EXISTS db_inventaris_perkebunan;
USE db_inventaris_perkebunan;

-- 1. Tabel Kategori
-- Menyimpan kategori barang perkebunan seperti Pupuk, Pestisida, Bibit, Alat Bantu, dll.
CREATE TABLE IF NOT EXISTS kategori (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama_kategori VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Tabel Barang
-- Menyimpan data barang perkebunan dengan relasi ke kategori.
CREATE TABLE IF NOT EXISTS barang (
    id INT AUTO_INCREMENT PRIMARY KEY,
    kode_barang VARCHAR(50) NOT NULL UNIQUE,
    nama_barang VARCHAR(150) NOT NULL,
    kategori_id INT NOT NULL,
    stok INT DEFAULT 0,
    satuan VARCHAR(50) NOT NULL, -- Pcs, Kg, Liter, Sak, dll.
    lokasi_penyimpanan VARCHAR(100) NOT NULL, -- Gudang A, Gudang B, dll.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (kategori_id) REFERENCES kategori(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Tabel Barang Masuk
-- Mencatat setiap transaksi masuknya barang untuk menambah stok secara dinamis.
CREATE TABLE IF NOT EXISTS barang_masuk (
    id INT AUTO_INCREMENT PRIMARY KEY,
    barang_id INT NOT NULL,
    tanggal_masuk DATE NOT NULL,
    jumlah_masuk INT NOT NULL CHECK (jumlah_masuk > 0),
    keterangan TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (barang_id) REFERENCES barang(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Tabel Barang Keluar
-- Mencatat setiap transaksi keluarnya barang untuk mengurangi stok secara dinamis.
CREATE TABLE IF NOT EXISTS barang_keluar (
    id INT AUTO_INCREMENT PRIMARY KEY,
    barang_id INT NOT NULL,
    tanggal_keluar DATE NOT NULL,
    jumlah_keluar INT NOT NULL CHECK (jumlah_keluar > 0),
    keterangan TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (barang_id) REFERENCES barang(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- =======================================================
-- INPUT DATA SAMPEL (SEEDING) FOR DEMONSTRATION
-- =======================================================

-- Seeding Kategori
INSERT INTO kategori (id, nama_kategori) VALUES
(1, 'Pupuk & Nutrisi'),
(2, 'Pestisida & Herbisida'),
(3, 'Bibit & Tanaman'),
(4, 'Alat Pelindung Diri (APD)'),
(5, 'Suku Cadang Mesin Kebun');

-- Seeding Barang
INSERT INTO barang (id, kode_barang, nama_barang, kategori_id, stok, satuan, lokasi_penyimpanan) VALUES
(1, 'BRG001', 'Pupuk NPK Mutiara 16-16-16', 1, 150, 'Sak', 'Gudang Pupuk Barat'),
(2, 'BRG002', 'Herbisida RoundUp 486 SL', 2, 85, 'Liter', 'Gudang Kimia Utara'),
(3, 'BRG003', 'Bibit Sawit Unggul DxS Chalmer', 3, 500, 'Pohon', 'Pembibitan Blok C'),
(4, 'BRG004', 'Sepatu Boot Karet Hijau', 4, 30, 'Pasang', 'Gudang APD Utama'),
(5, 'BRG005', 'Mata Pisau Egrek Sawit', 5, 25, 'Pcs', 'Gudang Perkakas Barat');

-- Seeding Barang Masuk
INSERT INTO barang_masuk (id, barang_id, tanggal_masuk, jumlah_masuk, keterangan) VALUES
(1, 1, '2026-06-01', 100, 'Restock bulanan dari supplier utama'),
(2, 2, '2026-06-05', 40, 'Pembelian darurat penanganan gulma'),
(3, 3, '2026-06-10', 200, 'Bibit tambahan sertifikasi Socfindo');

-- Seeding Barang Keluar
INSERT INTO barang_keluar (id, barang_id, tanggal_keluar, jumlah_keluar, keterangan) VALUES
(1, 1, '2026-06-12', 30, 'Pemupukan kelapa sawit Blok B'),
(2, 2, '2026-06-14', 15, 'Penyemprotan herbisida piringan sawit');


-- =======================================================
-- TRIGGER UNTUK AUTOMATIC STOCK SYNC (SANGAT COCOK UNTUK MAHASISWA SQL II)
-- =======================================================

DELIMITER $$

-- Trigger 1: Tambah Stok saat Barang Masuk
CREATE TRIGGER setelah_barang_masuk_insert
AFTER INSERT ON barang_masuk
FOR EACH ROW
BEGIN
    UPDATE barang 
    SET stok = stok + NEW.jumlah_masuk 
    WHERE id = NEW.barang_id;
END$$

-- Trigger 2: Kurangi Stok saat Barang Keluar
CREATE TRIGGER setelah_barang_keluar_insert
AFTER INSERT ON barang_keluar
FOR EACH ROW
BEGIN
    UPDATE barang 
    SET stok = stok - NEW.jumlah_keluar 
    WHERE id = NEW.barang_id;
END$$

-- Trigger 3: Update Stok jika jumlah barang masuk diedit
CREATE TRIGGER setelah_barang_masuk_update
AFTER UPDATE ON barang_masuk
FOR EACH ROW
BEGIN
    UPDATE barang 
    SET stok = stok - OLD.jumlah_masuk + NEW.jumlah_masuk
    WHERE id = NEW.barang_id;
END$$

-- Trigger 4: Update Stok jika jumlah barang keluar diedit
CREATE TRIGGER setelah_barang_keluar_update
AFTER UPDATE ON barang_keluar
FOR EACH ROW
BEGIN
    UPDATE barang 
    SET stok = stok + OLD.jumlah_keluar - NEW.jumlah_keluar
    WHERE id = NEW.barang_id;
END$$

-- Trigger 5: Kembalikan Stok jika barang masuk dihapus
CREATE TRIGGER setelah_barang_masuk_delete
AFTER DELETE ON barang_masuk
FOR EACH ROW
BEGIN
    UPDATE barang 
    SET stok = stok - OLD.jumlah_masuk
    WHERE id = OLD.barang_id;
END$$

-- Trigger 6: Kembalikan Stok jika barang keluar dihapus
CREATE TRIGGER setelah_barang_keluar_delete
AFTER DELETE ON barang_keluar
FOR EACH ROW
BEGIN
    UPDATE barang 
    SET stok = stok + OLD.jumlah_keluar
    WHERE id = OLD.barang_id;
END$$

DELIMITER ;
