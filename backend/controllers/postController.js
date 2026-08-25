// src/controllers/postController.js
import { prisma } from '../prismaClient.js';

export const getPosts = async (req, res) => {
  try {
    const posts = await prisma.post.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const createPost = async (req, res) => {
  try {
    const { title, content, category, imageUrl } = req.body;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const newPost = await prisma.post.create({
      data: { title, slug, content, category, imageUrl }
    });
    res.status(201).json(newPost);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deletePost = async (req, res) => {
  try {
    await prisma.post.delete({ where: { id: req.params.id } });
    res.json({ message: "Berita berhasil dihapus" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};