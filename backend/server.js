require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const multer = require('multer');
const { Pool } = require('pg'); // <-- Ditambahkan untuk pengelolaan koneksi pool PostgreSQL yang stabil
const { verifyToken } = require('./middleware/authMiddleware');

const authController = require('./controllers/authController');
const { getProfil, updateProfil } = require('./controllers/profilController');

const prisma = require('./prismaClient'); // Inisialisasi Prisma Client
const supabase = require('./lib/supabase');

const app = express();
app.set('trust proxy', 1);
const upload = multer({ storage: multer.memoryStorage() });
const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 5, 
  message: {
    success: false,
    message: "Terlalu banyak percobaan login gagal dari IP ini. Silakan coba lagi setelah 15 menit."
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware konfigurasi CORS
// Middleware konfigurasi CORS
const allowedOrigins = [
  "http://localhost:5173",
  "https://wakea-kea.vercel.app"
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ limit: '1mb', extended: true }));
app.use(cookieParser());

// Base Health Check
app.get('/', (req, res) => res.send("Village API Matrix Operational"));

// ==========================================
// AUTHENTICATION ENDPOINTS
// ==========================================
app.post('/api/auth/register', authController.registerAdmin);
app.post('/api/auth/login', loginLimiter,authController.login);
app.post('/api/auth/logout', authController.logout);

// ==========================================
// 1. ENDPOINT CMS BERITA & KEGIATAN
// ==========================================
app.get('/api/berita', async (req, res, next) => {
  try {
    const posts = await prisma.post.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(posts);
  } catch (err) { next(err); }
});

app.get('/api/berita/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) {
      return res.status(404).json({ error: "Not Found", message: "Berita tidak ditemukan" });
    }
    res.json(post);
  } catch (err) { next(err); }
});

app.post('/api/berita', verifyToken, async (req, res, next) => {
  try {
    const { title, content, category, imageUrl } = req.body;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const newPost = await prisma.post.create({
      data: { title, slug, content, category, imageUrl }
    });
    res.status(201).json(newPost);
  } catch (err) { next(err); }
});

app.put('/api/berita/:id', verifyToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, content, category, imageUrl } = req.body;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const updated = await prisma.post.update({
      where: { id },
      data: { title, slug, content, category, imageUrl }
    });
    res.json(updated);
  } catch (err) { next(err); }
});

app.delete('/api/berita/:id', verifyToken, async (req, res, next) => {
  try {
    await prisma.post.delete({ where: { id: req.params.id } });
    res.json({ message: "Berita berhasil dihapus" });
  } catch (err) { next(err); }
});

// ==========================================
// 2 & 3. ENDPOINT LAYANAN
// ==========================================
app.get('/api/layanan', async (req, res, next) => {
  try {
    const [kontak, dokumen] = await Promise.all([
      prisma.kontak.findMany({ orderBy: { createdAt: 'desc' } }),
      prisma.document.findMany({ orderBy: { createdAt: 'desc' } })
    ]);
    res.json({ kontak, dokumen });
  } catch (err) { next(err); }
});

// --- KONTAK DARURAT ---
app.get('/api/layanan/kontak', async (req, res, next) => {
  try {
    const kontak = await prisma.kontak.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(kontak);
  } catch (err) { next(err); }
});

app.post('/api/layanan/kontak', verifyToken, async (req, res, next) => {
  try {
    const { nama, jabatan, noHp, foto, name, phone, photo } = req.body;
    const finalNama = nama || name || "";
    const finalNoHp = noHp || phone || "";
    const finalFoto = foto || photo || null;

    const newKontak = await prisma.kontak.create({ 
      data: { 
        nama: finalNama, 
        jabatan: jabatan || "", 
        noHp: finalNoHp, 
        foto: finalFoto 
      } 
    });
    res.status(201).json(newKontak);
  } catch (err) { next(err); }
});

app.put('/api/layanan/kontak/:id', verifyToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nama, jabatan, noHp, foto, name, phone, photo } = req.body;
    
    const finalNama = nama || name;
    const finalNoHp = noHp || phone;
    const finalFoto = foto || photo;

    const updated = await prisma.kontak.update({ 
      where: { id }, 
      data: { 
        ...(finalNama !== undefined && { nama: finalNama }),
        ...(jabatan !== undefined && { jabatan }),
        ...(finalNoHp !== undefined && { noHp: finalNoHp }),
        ...(finalFoto !== undefined && { foto: finalFoto })
      } 
    });
    res.json(updated);
  } catch (err) { next(err); }
});

app.delete('/api/layanan/kontak/:id', verifyToken, async (req, res, next) => {
  try {
    await prisma.kontak.delete({ where: { id: req.params.id } });
    res.json({ message: "Kontak berhasil dihapus" });
  } catch (err) { next(err); }
});

// --- DOKUMEN / BLANKO SURAT ---
app.get('/api/layanan/dokumen', async (req, res, next) => {
  try {
    const dokumen = await prisma.document.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(dokumen);
  } catch (err) { next(err); }
});

app.post(
  '/api/layanan/dokumen/upload',
  verifyToken,
  upload.single('file'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "File tidak ditemukan"
        });
      }

      const fileName = `${Date.now()}-${req.file.originalname}`;

      const { error } = await supabase.storage
        .from('Surat')
        .upload(fileName, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: false
        });

      if (error) {
        throw error;
      }

      const { data } = supabase.storage
        .from('Surat')
        .getPublicUrl(fileName);

      return res.status(200).json({
        fileUrl: data.publicUrl
      });

    } catch (err) {
      console.error("Gagal upload dokumen:", err);
      next(err);
    }
  }
);
app.post('/api/layanan/dokumen', verifyToken, async (req, res, next) => {
  try {
    const { title, fileUrl, category, namaDokumen, url, kategori } = req.body;
    
    const finalTitle = title || namaDokumen || "";
    const finalFileUrl = fileUrl || url || "";
    const finalCategory = category || kategori || "SURAT";

    const newDoc = await prisma.document.create({ 
      data: { title: finalTitle, fileUrl: finalFileUrl, category: finalCategory } 
    });
    res.status(201).json(newDoc);
  } catch (err) { next(err); }
});

app.put('/api/layanan/dokumen/:id', verifyToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, fileUrl, category, namaDokumen, url, kategori } = req.body;
    
    const finalTitle = title || namaDokumen;
    const finalFileUrl = fileUrl || url;
    const finalCategory = category || kategori;

    const updated = await prisma.document.update({ 
      where: { id }, 
      data: { 
        ...(finalTitle !== undefined && { title: finalTitle }),
        ...(finalFileUrl !== undefined && { fileUrl: finalFileUrl }),
        ...(finalCategory !== undefined && { category: finalCategory })
      } 
    });
    res.json(updated);
  } catch (err) { next(err); }
});

app.delete('/api/layanan/dokumen/:id', verifyToken, async (req, res, next) => {
  try {
    await prisma.document.delete({ where: { id: req.params.id } });
    res.json({ message: "Dokumen berhasil dihapus" });
  } catch (err) { next(err); }
});

// ==========================================
// 4. ENDPOINT DATA MASTER PENDUDUK
// ==========================================
app.get('/api/penduduk', async (req, res, next) => {
  try {
    const penduduk = await prisma.penduduk.findMany({ include: { profil: true } });
    res.json(penduduk);
  } catch (err) { next(err); }
});

app.post('/api/penduduk', verifyToken, async (req, res, next) => {
  try {
    const { nik, noKk, nama, jk, usia, pekerjaan } = req.body;
    const newPenduduk = await prisma.penduduk.create({
      data: { nik, noKk, nama, jk, usia: parseInt(usia), pekerjaan }
    });
    res.status(201).json(newPenduduk);
  } catch (err) { next(err); }
});

// --- ENDPOINT IMPORT BULK EXCEL PENDUDUK ---
app.post('/api/penduduk/bulk', verifyToken, express.json({ limit: '20mb' }), async (req, res, next) => {
  try {
    const { data } = req.body;
    
    if (!data || !Array.isArray(data) || data.length === 0) {
      return res.status(400).json({ message: "Data tidak valid atau kosong" });
    }

    // Pembersihan tipe data usia ke Integer agar tidak error pada Prisma
    const formattedData = data.map(item => ({
      ...item,
      usia: item.usia ? parseInt(item.usia) : 0
    }));

    const result = await prisma.penduduk.createMany({
      data: formattedData,
      skipDuplicates: true, // Mencegah duplikasi NIK
    });

    res.status(200).json({ 
      message: `Berhasil mengimpor ${result.count} data`, 
      count: result.count 
    });
  } catch (err) {
    console.error("Gagal import massal penduduk:", err);
    next(err);
  }
});

app.put('/api/penduduk/:id', verifyToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nik, noKk, nama, jk, usia, pekerjaan } = req.body;
    const updated = await prisma.penduduk.update({
      where: { id },
      data: { nik, noKk, nama, jk, usia: usia ? parseInt(usia) : undefined, pekerjaan }
    });
    res.json(updated);
  } catch (err) { next(err); }
});

app.delete('/api/penduduk/:id', verifyToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.penduduk.delete({
      where: { id }
    });
    res.json({ message: "Data penduduk berhasil dihapus" });
  } catch (err) { next(err); }
});

// ==========================================
// 5. ENDPOINT PROFIL DESA (SINGLE SOURCE OF TRUTH)
// ==========================================

const safeParse = (str) => {
  if (!str) return null;
  if (typeof str === 'object') return str;
  try { 
    return JSON.parse(str); 
  } catch { 
    return str; 
  }
};

const formatProfilResponse = (profil) => {
  if (!profil) return {};

  const parsedHistory = safeParse(profil.history);
  const parsedOrg = safeParse(profil.organization) || [];
  const parsedGeography = safeParse(profil.geography) || {};

  let historyObj = {};
  if (typeof parsedHistory === 'object' && parsedHistory !== null) {
    historyObj = parsedHistory;
  } else {
    historyObj = { asalUsul: parsedHistory || "", timeline: [], pemimpin: [] };
  }

  return {
    ...profil,
    asalUsul: historyObj.asalUsul || "",
    sejarah: historyObj,
    timeline: historyObj.timeline || [],
    pemimpin: historyObj.pemimpin || [],
    visiMisi: safeParse(profil.vision),
    visi: safeParse(profil.vision),
    misi: safeParse(profil.mission),
    geografis: {
      ...parsedGeography,
      mapUrl: parsedGeography.mapUrl || parsedGeography.map || "" 
    },
    demografi: safeParse(profil.demography) || {},
    perangkat: parsedOrg,
    struktur: parsedOrg,
    organization: parsedOrg
  };
};

const handleUpdateProfil = async (req, res, next) => {
  try {
    const { 
      asalUsul, sejarah, visiMisi, visi, misi, geografis, struktur, 
      history, vision, mission, geography, organization, perangkatMetadata,
      timeline, pemimpin, demografi 
    } = req.body;

    const files = req.files || [];
    const existing = await prisma.villageProfile.findFirst();

    let existingHistoryObj = {};
    try {
      if (existing?.history) {
        existingHistoryObj = JSON.parse(existing.history);
      }
    } catch (e) {
      existingHistoryObj = { asalUsul: existing?.history || "", timeline: [], pemimpin: [] };
    }

    let finalAsalUsul = asalUsul ?? sejarah?.asalUsul ?? history?.asalUsul ?? existingHistoryObj.asalUsul ?? "";
    let finalTimeline = timeline ?? sejarah?.timeline ?? history?.timeline ?? existingHistoryObj.timeline ?? [];
    let finalPemimpin = pemimpin ?? sejarah?.pemimpin ?? history?.pemimpin ?? existingHistoryObj.pemimpin ?? [];

    if (typeof sejarah === 'string') {
      finalAsalUsul = sejarah;
    }

    const combinedHistoryObj = {
      asalUsul: finalAsalUsul,
      timeline: Array.isArray(finalTimeline) ? finalTimeline : [],
      pemimpin: Array.isArray(finalPemimpin) ? finalPemimpin : []
    };

    const finalHistoryStr = JSON.stringify(combinedHistoryObj);

    let rawOrg = struktur || organization || perangkatMetadata;
    let parsedOrg = rawOrg;
    
    if (typeof rawOrg === 'string') {
      try { parsedOrg = JSON.parse(rawOrg); } catch (e) { parsedOrg = existing?.organization ? JSON.parse(existing.organization) : []; }
    } else if (!rawOrg && existing?.organization) {
      try { parsedOrg = JSON.parse(existing.organization); } catch (e) { parsedOrg = []; }
    }

    if (Array.isArray(parsedOrg) && files.length > 0) {
      parsedOrg = parsedOrg.map((item, idx) => {
        let fotoFinal = item.foto;
        const targetKey = `fotoPerangkat_${idx}`;
        const matchedFile = files.find(f => f.fieldname === targetKey);
        
        if (matchedFile) {
          fotoFinal = `data:${matchedFile.mimetype};base64,${matchedFile.buffer.toString('base64')}`;
        }
        return {
          nama: item.nama || "",
          jabatan: item.jabatan || "",
          jobdesk: item.jobdesk || "",
          foto: fotoFinal || ""
        };
      });
    }

    const inputVision = visiMisi ?? visi ?? vision ?? existing?.vision ?? "";
    const inputMission = misi ?? mission ?? existing?.mission ?? "";
    const inputGeography = geografis ?? geography ?? (existing?.geography ? JSON.parse(existing.geography) : {});
    
    const existingDemography = existing?.demography ? safeParse(existing.demography) : {};
    const inputDemography = demografi ?? existingDemography;

    const inputOrg = parsedOrg;

    const updateData = {
      history: finalHistoryStr,
      vision: typeof inputVision === 'object' ? JSON.stringify(inputVision) : inputVision,
      mission: typeof inputMission === 'object' ? JSON.stringify(inputMission) : inputMission,
      geography: typeof inputGeography === 'object' ? JSON.stringify(inputGeography) : inputGeography,
      demography: typeof inputDemography === 'object' ? JSON.stringify(inputDemography) : inputDemography,
      organization: typeof inputOrg === 'object' ? JSON.stringify(inputOrg) : inputOrg,
    };

    let result;
    if (existing) {
      result = await prisma.villageProfile.update({
        where: { id: existing.id },
        data: updateData
      });
    } else {
      result = await prisma.villageProfile.create({
        data: updateData
      });
    }

    return res.json(formatProfilResponse(result));
  } catch (err) {
    console.error("❌ Error PUT /api/profil:", err.message);
    return res.status(500).json({ error: err.message });
  }
};

app.get('/api/profil', async (req, res, next) => {
  try {
    const profil = await prisma.villageProfile.findFirst();
    const allPenduduk = await prisma.penduduk.findMany();

    const pria = allPenduduk.filter(p => p.jk === "L" || p.jk === "Laki-laki").length;
    const wanita = allPenduduk.filter(p => p.jk === "P" || p.jk === "Perempuan").length;
    const anak = allPenduduk.filter(p => Number(p.usia) < 17).length;
    const produktif = allPenduduk.filter(p => Number(p.usia) >= 17 && Number(p.usia) < 60).length;
    const lansia = allPenduduk.filter(p => Number(p.usia) >= 60).length;

    const baseResponse = formatProfilResponse(profil);
    const parsedDemografi = safeParse(profil?.demography) || {};

    return res.json({
      ...baseResponse,
      demografi: {
        kk: parsedDemografi.kk ?? "", 
        pria: pria,
        wanita: wanita,
        anak: anak,
        produktif: produktif,
        lansia: lansia,
        totalPenduduk: allPenduduk.length
      }
    });
  } catch (err) {
    console.error("Error GET /api/profil:", err);
    next(err);
  }
});

app.put('/api/profil', verifyToken, upload.any(), handleUpdateProfil);

app.post('/api/penduduk/bulk-delete', verifyToken, async (req, res, next) => {
  try {
    const { ids } = req.body;
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: "Tidak ada ID yang dipilih untuk dihapus" });
    }

    const result = await prisma.penduduk.deleteMany({
      where: {
        id: { in: ids }
      }
    });

    res.status(200).json({ 
      message: `Berhasil menghapus ${result.count} data penduduk`, 
      count: result.count 
    });
  } catch (err) {
    console.error("Gagal menghapus massal penduduk:", err);
    next(err);
  }
});
// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================
app.use((err, req, res, next) => {
  console.error("[SERVER ERROR]", err);
  const isProduction = process.env.NODE_ENV === 'production';

  if (err instanceof URIError && err.message.includes('malformed')) {
    return res.status(400).json({ 
      error: "Bad Request", 
      message: "Request mengandung karakter atau format URL yang tidak valid." 
    });
  }
  
  return res.status(500).json({ 
    error: "Internal Server Error",
    message: isProduction ? "Terjadi kesalahan pada server." : err.message 
  });
});

// --- TAMBAHKAN BARIS INI AGAR SERVER MAJU/HIDUP ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`[SYSTEM] Server running on port ${PORT}`);
});