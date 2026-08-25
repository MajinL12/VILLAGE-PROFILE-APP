const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  // 1. Ambil token dari header Authorization (Bearer <token>)
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  // 2. Jika token tidak dikirim sama sekali
  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: "Akses ditolak. Token tidak ditemukan." 
    });
  }

  try {
    // 3. Verifikasi token menggunakan JWT Secret Key milikmu
    // Pastikan JWT_SECRET sudah ada di file .env lu
    const verified = jwt.verify(token, process.env.JWT_SECRET || "rahasia_super_kunci_desa");
    
    // 4. Masukkan data admin hasil verifikasi ke dalam req.admin agar bisa dipakai di route selanjutnya
    req.admin = verified;
    
    next(); // Lanjut ke fungsi controller berikutnya
  } catch (err) {
    return res.status(403).json({ 
      success: false, 
      message: "Token tidak valid atau telah kedaluwarsa." 
    });
  }
};

module.exports = { verifyToken };