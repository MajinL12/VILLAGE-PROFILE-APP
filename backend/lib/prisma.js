const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');

// Standar Perusahaan Besar: Amankan parsing URL database menggunakan Engine URL Native
const dbUrl = new URL(process.env.DATABASE_URL);

const pool = new Pool({
  user: decodeURIComponent(dbUrl.username),
  password: decodeURIComponent(dbUrl.password), // Mengunci karakter spesial (#, %, dll) agar tidak memicu malformed
  host: dbUrl.hostname,
  port: dbUrl.port,
  database: dbUrl.pathname.substring(1), // Menghapus tanda '/' di awal nama database
  ssl: dbUrl.searchParams.get('sslmode') !== 'disable' ? { rejectUnauthorized: false } : false
});

// Bungkus pool koneksi ke dalam Driver Adapter yang valid untuk Prisma v7
const adapter = new PrismaPg(pool);

// Inisialisasi client tunggal (Singleton) menggunakan properti yang diizinkan v7
const prisma = new PrismaClient({ adapter });

module.exports = prisma;