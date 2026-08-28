import * as layananService from '../services/layananService.js';

export const getLayanan = async (req, res) => {
  try {
    const data = await layananService.getLayananData();
    return res.status(200).json(data);
  } catch (err) {
    console.error("Gagal mengambil data layanan:", err);
    return res.status(500).json({
      message: "Gagal mengambil data layanan",
      error: err.message
    });
  }
};

// Kontak Actions

export const addKontak = async (req, res) => {
  try {
    const result = await layananService.createKontak(req.body);
    return res.status(201).json(result);
  } catch (err) {
    return res.status(500).json({
      message: "Gagal menambah kontak",
      error: err.message
    });
  }
};

export const editKontak = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await layananService.updateKontak(id, req.body);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({
      message: "Gagal memperbarui kontak",
      error: err.message
    });
  }
};

export const removeKontak = async (req, res) => {
  try {
    const { id } = req.params;
    await layananService.deleteKontak(id);
    return res.status(200).json({
      message: "Kontak berhasil dihapus"
    });
  } catch (err) {
    return res.status(500).json({
      message: "Gagal menghapus kontak",
      error: err.message
    });
  }
};

// Dokumen Actions

export const addDokumen = async (req, res) => {
  try {
    const result = await layananService.createDokumen(req.body);
    return res.status(201).json(result);
  } catch (err) {
    return res.status(500).json({
      message: "Gagal menambah dokumen",
      error: err.message
    });
  }
};

export const editDokumen = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await layananService.updateDokumen(id, req.body);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({
      message: "Gagal memperbarui dokumen",
      error: err.message
    });
  }
};

export const removeDokumen = async (req, res) => {
  try {
    const { id } = req.params;
    await layananService.deleteDokumen(id);
    return res.status(200).json({
      message: "Dokumen berhasil dihapus"
    });
  } catch (err) {
    return res.status(500).json({
      message: "Gagal menghapus dokumen",
      error: err.message
    });
  }
};

// Upload Dokumen / Blanko Surat

export const uploadDokumen = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "File tidak ditemukan"
      });
    }

    const result = await layananService.uploadDokumenFile(req.file);

    return res.status(200).json(result);
  } catch (err) {
    console.error("Gagal upload dokumen:", err);

    return res.status(500).json({
      message: "Gagal upload dokumen",
      error: err.message
    });
  }
};