const prisma = require('../lib/prisma');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt'); // <── Tambahkan ini

exports.registerAdmin = async (req, res) => {
  try {
    const { username, password, name, role } = req.body;
    
    const existing = await prisma.admin.findUnique({ where: { username } });
    if (existing) return res.status(400).json({ message: "Username sudah terdaftar" });

    // Bungkus password asli dengan bcrypt (10 rounds = standar aman & cepat)
    const hashedPassword = await bcrypt.hash(password, 10);

    const newAdmin = await prisma.admin.create({
      data: { 
        username, 
        password: hashedPassword, // <── Simpan yang sudah di-hash
        name, 
        role: role || "ADMIN" 
      }
    });

    res.status(201).json({ message: "Admin berhasil dibuat", adminId: newAdmin.id });
  } catch (error) {
    console.error("Error Register:", error.message);
    res.status(500).json({ error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // 1. Validasi input kosong
    if (!username || !password) {
      return res.status(400).json({ message: "Username dan password wajib diisi" });
    }

    // 2. Cari admin di database via Prisma
    const admin = await prisma.admin.findUnique({ where: { username } });
    
    // 3. Pengecekan password menggunakan bcrypt.compare
    if (!admin) {
      return res.status(401).json({ message: "Username atau password salah" });
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Username atau password salah" });
    }

    // 4. Pengaman JWT Secret (Biar ga crash 500 kalau .env kosong)
    const secretKey = process.env.JWT_SECRET || "rahasia_super_kunci_desa";

    // 5. Generate Token
    const token = jwt.sign(
      { id: admin.id, username: admin.username, role: admin.role },
      secretKey,
      { expiresIn: '1d' }
    );

    // 6. Set Cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000 // 1 hari
    });

    // 7. Respon ke Frontend
    return res.json({
      message: "Login berhasil",
      token,
      admin: { id: admin.id, username: admin.username, name: admin.name, role: admin.role }
    });
  } catch (error) {
    console.error("BIANG KEROK ERROR 500 LOGIN:", error.message);
    return res.status(500).json({ error: error.message });
  }
};

exports.logout = async (req, res) => {
  res.clearCookie('token');
  res.json({ message: "Logout berhasil" });
};