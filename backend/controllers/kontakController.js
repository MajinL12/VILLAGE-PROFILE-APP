// src/controllers/kontakController.js
import { prisma } from '../prismaClient.js';

export const getKontak = async (req, res) => {
  try {
    const kontak = await prisma.kontak.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(kontak);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const createKontak = async (req, res) => {
  try {
    const { nama, jabatan, noHp } = req.body;
    const newKontak = await prisma.kontak.create({ data: { nama, jabatan, noHp } });
    res.status(201).json(newKontak);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const updateKontak = async (req, res) => {
  try {
    const { id } = req.params;
    const { nama, jabatan, noHp } = req.body;
    const updated = await prisma.kontak.update({ where: { id }, data: { nama, jabatan, noHp } });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteKontak = async (req, res) => {
  try {
    await prisma.kontak.delete({ where: { id: req.params.id } });
    res.json({ message: "Kontak berhasil dihapus" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};