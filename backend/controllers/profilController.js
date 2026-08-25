const villageService = require('../services/villageService');

exports.getProfil = async (req, res, next) => {
  try {
    const data = await villageService.getProfileData();
    return res.status(200).json({
      success: true,
      message: "Berhasil memuat data profil",
      data
    });
  } catch (err) {
    console.error("[Controller Error] getProfil:", err);
    return res.status(500).json({ success: false, message: "Gagal membaca data profil", error: err.message });
  }
};

exports.updateProfil = async (req, res, next) => {
  try {
    // Kirim seluruh objek `req` agar req.body dan req.files (multer) tertangkap di service
    const updatedData = await villageService.updateProfileData(req);
    return res.status(200).json({
      success: true,
      message: "Profil desa berhasil disimpan secara permanen",
      data: updatedData
    });
  } catch (err) {
    console.error("[Controller Error] updateProfil:", err);
    return res.status(500).json({ success: false, message: "Gagal menyimpan data profil ke database", error: err.message });
  }
};