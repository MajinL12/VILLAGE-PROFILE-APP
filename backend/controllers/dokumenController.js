// src/controllers/dokumenController.js
import { prisma } from '../prismaClient.js';

export const getDokumen = async (req, res) => {
  try {
    const dokumen = await prisma.document.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(dokumen);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const createDokumen = async (req, res) => {
  try {
    const { title, fileUrl, category } = req.body;
    const newDoc = await prisma.document.create({ data: { title, fileUrl, category } });
    res.status(201).json(newDoc);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const updateDokumen = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, fileUrl, category } = req.body;
    const updated = await prisma.document.update({ where: { id }, data: { title, fileUrl, category } });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteDokumen = async (req, res) => {
  try {
    await prisma.document.delete({ where: { id: req.params.id } });
    res.json({ message: "Dokumen berhasil dihapus" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};