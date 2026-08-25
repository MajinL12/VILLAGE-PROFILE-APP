const prisma = require('../lib/prisma');

// Ambil semua data penduduk
exports.getAllPenduduk = async (req, res) => {
  try {
    const data = await prisma.penduduk.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ message: "Gagal mengambil data penduduk", error: err.message });
  }
};

// Tambah satu data penduduk
exports.createPenduduk = async (req, res) => {
  try {
    const { nama, nik, noKk, jk, usia, pekerjaan } = req.body;
    const newData = await prisma.penduduk.create({
      data: {
        nama,
        nik,
        noKk,
        jk,
        usia: Number(usia),
        pekerjaan: pekerjaan || null
      }
    });
    return res.status(201).json(newData);
  } catch (err) {
    return res.status(500).json({ message: "Gagal menambah data penduduk (NIK mungkin sudah terdaftar)", error: err.message });
  }
};

// TAMBAHAN KUNCI: Import Bulk / Massal dari Excel
exports.bulkCreatePenduduk = async (req, res) => {
  try {
    const { data } = req.body; // Menerima array dari frontend
    if (!Array.isArray(data) || data.length === 0) {
      return res.status(400).json({ message: "Data tidak valid atau kosong" });
    }

    // Menggunakan createMany dengan skipDuplicates agar NIK kembar tidak membuat crash server
    const result = await prisma.penduduk.createMany({
      data: data.map(item => ({
        nama: item.nama,
        nik: String(item.nik),
        noKk: String(item.noKk || ""),
        jk: item.jk || "L",
        usia: Number(item.usia || 0),
        pekerjaan: item.pekerjaan || null
      })),
      skipDuplicates: true 
    });

    return res.status(200).json({ message: "Berhasil mengimpor data massal", count: result.count });
  } catch (err) {
    return res.status(500).json({ message: "Gagal melakukan bulk insert penduduk", error: err.message });
  }
};

// Update data penduduk
exports.updatePenduduk = async (req, res) => {
  try {
    const { id } = req.params;
    const { nama, nik, noKk, jk, usia, pekerjaan } = req.body;
    const updated = await prisma.penduduk.update({
      where: { id },
      data: {
        nama,
        nik,
        noKk,
        jk,
        usia: Number(usia),
        pekerjaan: pekerjaan || null
      }
    });
    return res.status(200).json(updated);
  } catch (err) {
    return res.status(500).json({ message: "Gagal memperbarui data penduduk", error: err.message });
  }
};

// Hapus data penduduk
exports.deletePenduduk = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.penduduk.delete({ where: { id } });
    return res.status(200).json({ message: "Data penduduk berhasil dihapus" });
  } catch (err) {
    return res.status(500).json({ message: "Gagal menghapus data penduduk", error: err.message });
  }
};