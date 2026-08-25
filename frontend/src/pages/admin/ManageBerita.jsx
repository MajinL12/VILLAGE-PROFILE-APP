import React, { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

export default function AdminBerita() {
  const [beritaList, setBeritaList] = useState([]);
  const [loading, setLoading] = useState(true);

  // STATE KONTROL FORM & MODAL
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  // STATE INPUT FIELD (Disesuaikan dengan field schema Prisma: title, category, imageUrl, content)
  const [formData, setFormData] = useState({
    title: "",
    category: "BERITA",
    imageUrl: "",
    content: ""
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/berita");
      setBeritaList(res.data || []);
    } catch (err) {
      console.error("Gagal mengambil daftar berita:", err);
      setBeritaList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setIsEditMode(false);
    setFormData({ title: "", category: "BERITA", imageUrl: "", content: "" });
    setIsModalOpen(true);
  };

  const openEditModal = (berita) => {
    setIsEditMode(true);
    setSelectedId(berita.id);
    setFormData({
      title: berita.title || "",
      category: berita.category || "BERITA",
      imageUrl: berita.imageUrl || "",
      content: berita.content || ""
    });
    setIsModalOpen(true);
  };

  // Fungsi pengonversi file lokal ke teks Base64
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran gambar terlalu besar! Maksimal ukuran file adalah 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData({
        ...formData,
        imageUrl: reader.result
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditMode) {
        await api.put(`/api/berita/${selectedId}`, formData);
      } else {
        await api.post("/api/berita", formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      console.error("Gagal menyimpan berita:", err);
      alert("Gagal menyimpan berita. Silakan coba lagi.");
    }
  };

  // FUNGSI HAPUS BERITA
  const handleDelete = async (id) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus berita ini secara permanen?")) {
      try {
        await api.delete(`/api/berita/${id}`);
        setBeritaList((prev) => prev.filter((item) => item.id !== id));
      } catch (err) {
        console.error("Gagal menghapus berita:", err);
        alert("Gagal menghapus berita dari server.");
      }
    }
  };

  if (loading) return <div className="text-center py-20 text-indigo-600 animate-pulse">Memuat Manajemen Berita...</div>;

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-16">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* TOP CONTROLS */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Panel Kelola Berita</h1>
            <p className="text-gray-500 text-sm mt-1">Publikasi, modifikasi, dan penghapusan artikel berita desa.</p>
          </div>
          <button
            onClick={openAddModal}
            className="w-full lg:w-auto px-4 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl shadow-sm hover:bg-indigo-700 transition-colors"
          >
            ✍️ Tulis Berita Baru
          </button>
        </div>

        {/* LISTING ARTIKEL FOR ADMIN */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 bg-gray-50/50 border-b text-xs font-bold text-gray-500 uppercase tracking-wider">
            Daftar Artikel Aktif ({beritaList.length})
          </div>
          
          {beritaList.length === 0 ? (
            <div className="text-center py-16 text-gray-400 italic text-sm">
              Belum ada berita yang diterbitkan. Silakan tulis berita pertama desa.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {beritaList.map((berita) => (
                <div key={berita.id} className="p-4 sm:p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 hover:bg-gray-50/40 transition-colors">
                  <div className="flex gap-4 items-start">
                    {berita.imageUrl ? (
                      <img src={berita.imageUrl} alt="Thumb" className="w-20 h-20 sm:w-16 sm:h-16 rounded-xl object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-20 h-20 sm:w-16 sm:h-16 bg-gray-100 text-gray-400 font-bold rounded-xl flex items-center justify-center text-[10px] flex-shrink-0">NO IMG</div>
                    )}
                    <div>
                      <span className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-wider px-2 py-0.5 bg-indigo-50 rounded">
                        {berita.category}
                      </span>
                      <h3 className="font-bold text-gray-900 text-base mt-1 leading-snug">{berita.title}</h3>
                      <p className="text-xs text-gray-400 mt-0.5 font-medium">
                        Tanggal: {berita.createdAt ? new Date(berita.createdAt).toLocaleDateString("id-ID") : "Baru saja"}
                      </p>
                    </div>
                  </div>
                  
                  {/* AKSI KONTROL ARTIKEL */}
                  <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                    <button
                      onClick={() => openEditModal(berita)}
                      className="w-full sm:w-auto px-3 py-2 bg-amber-50 text-amber-700 text-xs font-bold rounded-lg hover:bg-amber-100 transition-colors"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDelete(berita.id)}
                      className="w-full sm:w-auto px-3 py-2 bg-red-50 text-red-600 text-xs font-bold rounded-lg hover:bg-red-100 transition-colors"
                    >
                      🗑️ Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* OVERLAY MODAL CRUD BERITA */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border w-full max-w-2xl p-4 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 border-b pb-2">
              {isEditMode ? "Perbarui Artikel Berita" : "Tulis Publikasi Baru"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3">
                <div className="col-span-2">
                  <label className="block text-gray-600 font-bold mb-1">Judul Berita</label>
                  <input required type="text" className="w-full p-2.5 border rounded-xl bg-gray-50 text-sm outline-none" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} placeholder="Masukkan judul artikel..." />
                </div>
                <div>
                  <label className="block text-gray-600 font-bold mb-1">Kategori</label>
                  <select className="w-full p-2.5 border rounded-xl bg-gray-50 text-sm outline-none font-medium" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}>
                    <option value="BERITA">Berita</option>
                    <option value="KEGIATAN">Kegiatan</option>
                    <option value="GALERI">Galeri</option>
                  </select>
                </div>
              </div>

              {/* BAGIAN UPLOAD & PREVIEW GAMBAR */}
              <div className="space-y-2">
                <label className="block text-gray-600 font-bold">Cover Gambar Berita</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
                  <div className="space-y-2">
                    <div className="border border-dashed border-gray-300 rounded-xl p-3 bg-gray-50 flex flex-col items-center justify-center text-center">
                      <span className="text-gray-400 text-lg mb-1">📷</span>
                      <p className="text-gray-500 font-semibold mb-1">Pilih File dari Device</p>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleFileChange}
                        className="text-xs text-gray-500 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" 
                      />
                    </div>
                    <div className="text-center text-gray-400 font-bold">atau</div>
                    <input 
                      type="text" 
                      className="w-full p-2.5 border rounded-xl bg-gray-50 text-sm outline-none" 
                      value={formData.imageUrl.startsWith("data:image") ? "" : formData.imageUrl} 
                      onChange={(e) => setFormData({...formData, imageUrl: e.target.value})} 
                      placeholder="Masukkan URL Gambar biasa (https://...)" 
                    />
                  </div>

                  <div className="flex flex-col items-center justify-center border rounded-xl p-2 bg-gray-100 min-h-[180px] sm:min-h-[140px]">
                    {formData.imageUrl ? (
                      <>
                        <img src={formData.imageUrl} alt="Preview Cover" className="max-h-32 max-w-full rounded-lg object-contain" />
                        <button 
                          type="button" 
                          onClick={() => setFormData({...formData, imageUrl: ""})} 
                          className="mt-1.5 text-red-500 font-bold hover:underline text-[11px]"
                        >
                          Hapus Gambar
                        </button>
                      </>
                    ) : (
                      <span className="text-gray-400 italic font-medium">Belum ada gambar terpilih</span>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-gray-600 font-bold mb-1">Isi Berita Lengkap</label>
                <textarea required rows={8} className="w-full p-3 border rounded-xl bg-gray-50 text-sm outline-none resize-none leading-relaxed" value={formData.content} onChange={(e) => setFormData({...formData, content: e.target.value})} placeholder="Tuliskan materi berita di sini..." />
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-4 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200">Batal</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700">
                  {isEditMode ? "Simpan Perubahan" : "Terbitkan Berita"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}