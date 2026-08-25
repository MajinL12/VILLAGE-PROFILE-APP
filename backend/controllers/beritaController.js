import * as beritaService from '../services/beritaService.js';

export const getBerita = async (req, res) => {
  try {
    const data = await beritaService.getAllBerita();
    return res.status(200).json(data);
  } catch (err) {
    console.error("Gagal mengambil data berita:", err);
    return res.status(500).json({ message: "Gagal mengambil data berita", error: err.message });
  }
};

export const addBerita = async (req, res) => {
  try {
    const result = await beritaService.createBerita(req.body);
    return res.status(201).json(result);
  } catch (err) {
    console.error("Gagal menambah berita:", err);
    return res.status(500).json({ message: "Gagal menambah berita", error: err.message });
  }
};

export const editBerita = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await beritaService.updateBerita(id, req.body);
    return res.status(200).json(result);
  } catch (err) {
    console.error("Gagal memperbarui berita:", err);
    return res.status(500).json({ message: "Gagal memperbarui berita", error: err.message });
  }
};

export const removeBerita = async (req, res) => {
  try {
    const { id } = req.params;
    await beritaService.deleteBerita(id);
    return res.status(200).json({ message: "Berita berhasil dihapus" });
  } catch (err) {
    console.error("Gagal menghapus berita:", err);
    return res.status(500).json({ message: "Gagal menghapus berita", error: err.message });
  }
};