import prisma from '../lib/prisma.js';
import supabase from '../lib/supabase.js';

export const getLayananData = async () => {
  const kontak = await prisma.kontak.findMany({
    orderBy: { createdAt: 'desc' }
  });

  const dokumen = await prisma.document.findMany({
    orderBy: { createdAt: 'desc' }
  });

  return { kontak, dokumen };
};

// Kontak CRUD

export const createKontak = async (data) => {
  return await prisma.kontak.create({
    data: {
      nama: data.nama || data.name,
      jabatan: data.jabatan,
      noHp: data.noHp || data.phone,
      foto: data.foto || data.photo
    }
  });
};

export const updateKontak = async (id, data) => {
  return await prisma.kontak.update({
    where: { id },
    data: {
      nama: data.nama || data.name,
      jabatan: data.jabatan,
      noHp: data.noHp || data.phone,
      foto: data.foto || data.photo
    }
  });
};

export const deleteKontak = async (id) => {
  return await prisma.kontak.delete({
    where: { id }
  });
};

// Dokumen CRUD

export const createDokumen = async (data) => {
  return await prisma.document.create({
    data
  });
};

export const updateDokumen = async (id, data) => {
  return await prisma.document.update({
    where: { id },
    data
  });
};

export const deleteDokumen = async (id) => {
  return await prisma.document.delete({
    where: { id }
  });
};

// Upload file dokumen ke Supabase Storage

export const uploadDokumenFile = async (file) => {
  const fileName = `${Date.now()}-${file.originalname}`;

  const { error } = await supabase.storage
    .from('Surat')
    .upload(fileName, file.buffer, {
      contentType: file.mimetype,
      upsert: false
    });

  if (error) {
    throw error;
  }

  const { data } = supabase.storage
    .from('Surat')
    .getPublicUrl(fileName);

  return {
    fileUrl: data.publicUrl
  };
};