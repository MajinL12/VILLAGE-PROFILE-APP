import prisma from '../lib/prisma.js';

// Fungsi helper pembuat slug otomatis
const generateSlug = (title) => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .trim()
    .replace(/\s+/g, '-');
};

export const getAllBerita = async () => {
  return await prisma.post.findMany({
    orderBy: { createdAt: 'desc' }
  });
};

export const createBerita = async (data) => {
  let baseSlug = generateSlug(data.title);
  let slug = baseSlug;
  
  // Pastikan slug unik
  let counter = 1;
  while (await prisma.post.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return await prisma.post.create({
    data: {
      title: data.title,
      slug: slug,
      content: data.content,
      category: data.category || "BERITA",
      imageUrl: data.imageUrl || null
    }
  });
};

export const updateBerita = async (id, data) => {
  let updateData = {
    title: data.title,
    content: data.content,
    category: data.category,
    imageUrl: data.imageUrl
  };

  // Jika judul berubah, perbarui slug-nya juga
  if (data.title) {
    let baseSlug = generateSlug(data.title);
    let slug = baseSlug;
    let counter = 1;
    
    const existing = await prisma.post.findUnique({ where: { id } });
    if (existing && existing.title !== data.title) {
      while (await prisma.post.findFirst({ where: { slug, NOT: { id } } })) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }
      updateData.slug = slug;
    }
  }

  return await prisma.post.update({
    where: { id },
    data: updateData
  });
};

export const deleteBerita = async (id) => {
  return await prisma.post.delete({
    where: { id }
  });
};