-------------------------------------------------------------
-- 1. USERS TABLE FIX
-------------------------------------------------------------

-- Tambah kolom tenant_id kalau belum ada
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS tenant_id INTEGER;

-- Tambah kolom status_setup kalau belum ada
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS status_setup VARCHAR(50) DEFAULT 'pending';

-- Tambah kolom has_paid kalau belum ada
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS has_paid BOOLEAN DEFAULT false;

-- Tambah kolom is_approved kalau belum ada
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS is_approved BOOLEAN DEFAULT false;


-------------------------------------------------------------
-- 2. TENANTS TABLE FIX
-------------------------------------------------------------

-- Buat tabel tenant jika belum ada
CREATE TABLE IF NOT EXISTS tenants (
    id SERIAL PRIMARY KEY,
    nama VARCHAR(255),
    alamat TEXT,
    telepon VARCHAR(50),
    logo_url TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);


-------------------------------------------------------------
-- 3. UNIT_USAHA TABLE FIX
-------------------------------------------------------------

-- Tambah kolom tenant_id
ALTER TABLE unit_usaha 
ADD COLUMN IF NOT EXISTS tenant_id INTEGER;

-- Tambah kolom nama_unit
ALTER TABLE unit_usaha 
ADD COLUMN IF NOT EXISTS nama_unit VARCHAR(255);

-- Tambah kolom kode_unit
ALTER TABLE unit_usaha 
ADD COLUMN IF NOT EXISTS kode_unit VARCHAR(255);

-- Tambah kolom alamat
ALTER TABLE unit_usaha 
ADD COLUMN IF NOT EXISTS alamat TEXT;

-- Tambah kolom email
ALTER TABLE unit_usaha 
ADD COLUMN IF NOT EXISTS email VARCHAR(255);

-- Tambah kolom telepon
ALTER TABLE unit_usaha 
ADD COLUMN IF NOT EXISTS telepon VARCHAR(50);

-- Tambah kolom logo_url
ALTER TABLE unit_usaha 
ADD COLUMN IF NOT EXISTS logo_url TEXT;

-- Pastikan bidang_usaha bertipe TEXT
ALTER TABLE unit_usaha 
ALTER COLUMN bidang_usaha TYPE TEXT USING bidang_usaha::TEXT;


-------------------------------------------------------------
-- 4. USER_UNIT TABLE FIX
-------------------------------------------------------------

CREATE TABLE IF NOT EXISTS user_unit (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    unit_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);


-------------------------------------------------------------
-- 5. COMPANIES TABLE FIX
-------------------------------------------------------------

-- Pastikan tabel companies ada
CREATE TABLE IF NOT EXISTS companies (
    id SERIAL PRIMARY KEY,
    user_id INTEGER,
    nama_perusahaan VARCHAR(255),
    bentuk_usaha VARCHAR(255),
    alamat TEXT,
    email VARCHAR(255),
    telp VARCHAR(50),
    logo_url TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);


-------------------------------------------------------------
-- 6. PERBAIKAN OTOMATIS DATA USER TANPA TENANT
-------------------------------------------------------------

-- Buat tenant otomatis untuk user yang belum punya tenant_id
INSERT INTO tenants (nama, alamat, telepon)
SELECT CONCAT('Tenant User ', id), '-', '-' 
FROM users 
WHERE tenant_id IS NULL;

-- Assign tenant_id ke user yang belum punya
UPDATE users u
SET tenant_id = t.id
FROM tenants t
WHERE u.tenant_id IS NULL
  AND t.nama = CONCAT('Tenant User ', u.id);


-------------------------------------------------------------
-- 7. UPDATE UNIT USAHA YANG TIDAK PUNYA TENANT_ID
-------------------------------------------------------------

UPDATE unit_usaha uu
SET tenant_id = (
    SELECT tenant_id FROM users u
    JOIN user_unit su ON su.user_id = u.id
    WHERE su.unit_id = uu.id
    LIMIT 1
)
WHERE uu.tenant_id IS NULL;


-------------------------------------------------------------
-- 8. NORMALISASI BIDANG USAHA (TEXT LOWERCASE)
-------------------------------------------------------------

UPDATE unit_usaha
SET bidang_usaha = LOWER(TRIM(bidang_usaha));


-------------------------------------------------------------
-- 9. SET STATUS_SETUP USER MENJADI 'COMPLETED' JIKA SEMUA DATA LENGKAP
-------------------------------------------------------------

UPDATE users u
SET status_setup = 'completed'
WHERE EXISTS (SELECT 1 FROM companies c WHERE c.user_id = u.id)
  AND EXISTS (SELECT 1 FROM user_unit su WHERE su.user_id = u.id);


-------------------------------------------------------------
-- SELESAI
-------------------------------------------------------------

