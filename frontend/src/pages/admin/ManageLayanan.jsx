import React, { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

export default function AdminLayanan() {
  const [data, setData] = useState({ kontak: [], dokumen: [] });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadingFoto, setUploadingFoto] = useState(false);

  // KONTROL MODAL & FORM
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState("kontak"); // "kontak" atau "dokumen"
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  // FIELD DATA FORM (Menyediakan multi-key agar sinkron dengan database)
  const [formKontak, setFormKontak] = useState({ nama: "", jabatan: "", noHp: "", foto: "" });
  const [formDokumen, setFormDokumen] = useState({ title: "", fileUrl: "", category: "SURAT" });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/layanan");
      setData(res.data || { kontak: [], dokumen: [] });
    } catch (err) {
      console.error("Gagal memuat manajemen layanan:", err);
      setData({ kontak: [], dokumen: [] });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // HANDLER UPLOAD FILE DOKUMEN
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);
    try {
      const res = await api.post("/api/layanan/dokumen/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      setFormDokumen((prev) => ({
        ...prev,
        fileUrl: res.data.fileUrl || res.data.url || file.name,
      }));
      alert("File berhasil diunggah!");
    } catch (err) {
      console.warn("Endpoint upload khusus belum ada, menggunakan nama file lokal:", err);
      setFormDokumen((prev) => ({
        ...prev,
        fileUrl: file.name,
      }));
      alert("File fisik dipilih. URL diset otomatis menggunakan nama file.");
    } finally {
      setUploading(false);
    }
  };

  // HANDLER UPLOAD FOTO MUKA KONTAK (Dilengkapi penanganan asynchronous yang aman)
  const handleFotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingFoto(true);

    const reader = new FileReader();
    
    reader.onloadend = async () => {
      const base64Data = reader.result;

      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await api.post("/api/layanan/kontak/upload-foto", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        const serverUrl = res.data.fileUrl || res.data.url || res.data.foto || res.data.photo || res.data.image || base64Data;
        setFormKontak((prev) => ({ ...prev, foto: serverUrl }));
      } catch (err) {
        console.warn("Endpoint upload foto belum tersedia, menggunakan Base64 lokal:", err);
        setFormKontak((prev) => ({ ...prev, foto: base64Data }));
      } finally {
        setUploadingFoto(false);
      }
    };

    reader.onerror = () => {
      setUploadingFoto(false);
      alert("Gagal membaca file gambar.");
    };

    reader.readAsDataURL(file);
  };

  // OPEN MODAL HANDLERS
  const openAddKontak = () => {
    setModalType("kontak");
    setIsEditMode(false);
    setFormKontak({ nama: "", jabatan: "", noHp: "", foto: "" });
    setIsModalOpen(true);
  };

  const openEditKontak = (item) => {
    setModalType("kontak");
    setIsEditMode(true);
    setSelectedId(item.id);
    
    // Ekstraksi foto dari berbagai kemungkinan key database
    const extractedFoto = item.foto || item.photo || item.image || item.img || "";

    setFormKontak({ 
      nama: item.nama || item.name || "", 
      jabatan: item.jabatan || "", 
      noHp: item.noHp || item.phone || "", 
      foto: extractedFoto 
    });
    setIsModalOpen(true);
  };

  const openAddDokumen = () => {
    setModalType("dokumen");
    setIsEditMode(false);
    setFormDokumen({ title: "", fileUrl: "", category: "SURAT" });
    setIsModalOpen(true);
  };

  const openEditDokumen = (item) => {
    setModalType("dokumen");
    setIsEditMode(true);
    setSelectedId(item.id);
    setFormDokumen({ title: item.title || "", fileUrl: item.fileUrl || "", category: item.category || "SURAT" });
    setIsModalOpen(true);
  };

  // HANDLER SET SEBAGAI KONTAK DARURAT UTAMA (MENGIRIM FOTO & FORMAT GANDA)
  const handleSetDarurat = async (item) => {
    const namaKontak = item.nama || item.name || "Kontak Ini";
    const fotoItem = item.foto || item.photo || item.image || item.img || "";

    if (window.confirm(`Jadikan "${namaKontak}" sebagai Kontak Darurat Utama desa?`)) {
      try {
        await api.put(`/api/layanan/kontak/${item.id}/set-darurat`);
      } catch (err) {
        console.warn("Endpoint spesifik set-darurat tidak ditemukan, menggunakan update data put biasa:", err);
        const payload = {
          nama: item.nama || item.name,
          name: item.nama || item.name,
          jabatan: item.jabatan,
          noHp: item.noHp || item.phone,
          phone: item.noHp || item.phone,
          foto: fotoItem,
          photo: fotoItem,
          image: fotoItem,
          isDarurat: true,
          darurat: true,
          status: "darurat"
        };
        await api.put(`/api/layanan/kontak/${item.id}`, payload);
      }
      
      alert("Kontak darurat utama berhasil diperbarui!");
      fetchData();
    }
  };

  // HANDLER SUBMIT CRUD (DILENGKAPI VALIDASI UPLOAD FOTO)
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (uploadingFoto) {
      alert("Mohon tunggu sebentar, foto sedang diproses oleh sistem.");
      return;
    }

    try {
      if (modalType === "kontak") {
        const kontakData = {
          nama: formKontak.nama,
          name: formKontak.nama,      
          noHp: formKontak.noHp,
          phone: formKontak.noHp,    
          jabatan: formKontak.jabatan,
          foto: formKontak.foto,
          photo: formKontak.foto,
          image: formKontak.foto
        };

        if (isEditMode) {
          await api.put(`/api/layanan/kontak/${selectedId}`, kontakData);
        } else {
          await api.post("/api/layanan/kontak", kontakData);
        }
      } else {
        const dokumenData = {
          title: formDokumen.title,   
          fileUrl: formDokumen.fileUrl, 
          category: formDokumen.category 
        };

        if (isEditMode) {
          await api.put(`/api/layanan/dokumen/${selectedId}`, dokumenData);
        } else {
          await api.post("/api/layanan/dokumen", dokumenData);
        }
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      console.error(`Gagal memproses aksi pada ${modalType}:`, err);
      alert("Gagal menyimpan data. Pastikan semua field terisi dengan benar.");
    }
  };

  // HANDLER HAPUS
  const handleDelete = async (type, id) => {
    if (window.confirm(`Hapus entri ${type} ini secara permanen?`)) {
      try {
        await api.delete(`/api/layanan/${type}/${id}`);
        fetchData();
      } catch (err) {
        console.error(`Gagal menghapus data ${type}:`, err);
        alert("Gagal menghapus data dari server.");
      }
    }
  };

  if (loading) return <div className="text-center py-20 text-indigo-600 animate-pulse">Memuat Manajemen Layanan...</div>;

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-16">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold font-extrabold text-gray-900 tracking-tight">Panel Kelola Layanan</h1>
          <p className="text-gray-500 text-sm mt-1">Kelola kontak darurat instansi dan manajemen berkas surat unduhan warga.</p>
        </div>

        {/* DOUBLE COLUMN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-1gap-8 lg:gap-12">
          
          {/* MANAJEMEN KONTAK */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b pb-2">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">📞 Kontak </h2>
              <button onClick={openAddKontak} className="w-full sm:w-auto px-3 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl shadow-sm hover:bg-indigo-700">
                ➕ Tambah Kontak
              </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-100">
              {data.kontak.length === 0 ? (
                <div className="p-8 text-center text-gray-400 italic text-xs">Belum ada kontak terdaftar.</div>
              ) : (
                data.kontak.map((p) => {
                  const namaKontak = p.nama || p.name || "Tanpa Nama";
                  const nomorHp = p.noHp || p.phone || "";
                  const fotoKontak = p.foto || p.photo || p.image || p.img || "";
                  const isAktifDarurat = p.isDarurat === true || p.darurat === true || p.status === "darurat";

                  return (
                    <div key={p.id} className="p-4 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 justify-between items-start sm:items-center gap-3 hover:bg-gray-50/50">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 overflow-hidden flex-shrink-0 border border-gray-200">
                          {fotoKontak ? (
                            <img src={fotoKontak} alt={namaKontak} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-indigo-600 font-bold text-xs">
                              {namaKontak.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 text-sm flex items-center gap-2">
                            {namaKontak}
                            {isAktifDarurat && (
                              <span className="bg-red-100 text-red-600 text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Utama</span>
                            )}
                          </p>
                          <p className="text-[10px] font-extrabold text-indigo-600 uppercase mt-0.5 tracking-wider">{p.jabatan}</p>
                          <p className="text-xs text-gray-400 font-mono mt-1">{nomorHp}</p>
                        </div>
                      </div>

                      {/* TOMBOL AKSI: JADIKAN DARURAT, EDIT, & HAPUS */}
                      <div className="flex flex-wrap gap-2 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                        <button 
                          onClick={() => handleSetDarurat(p)} 
                          title="Jadikan Kontak Darurat Utama"
                          className="px-2.5 py-1.5 bg-red-50 text-red-700 text-[11px] font-bold rounded-lg hover:bg-red-100 transition flex items-center gap-1"
                        >
                          🚨 <span className="hidden md:inline">Set Darurat</span>
                        </button>
                        <button onClick={() => openEditKontak(p)} className="p-1.5 bg-amber-50 text-amber-700 text-xs font-bold rounded-lg hover:bg-amber-100" title="Edit Kontak">✏️</button>
                        <button onClick={() => handleDelete("kontak", p.id)} className="p-1.5 bg-red-50 text-red-600 text-xs font-bold rounded-lg hover:bg-red-100" title="Hapus Kontak">🗑️</button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* MANAJEMEN DOKUMEN */}
          <section className="space-y-4">
            <div className="p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b pb-2">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">📄 Blanko Surat</h2>
              <button onClick={openAddDokumen} className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-xl shadow-sm hover:bg-indigo-700">
                ➕ Tambah Dokumen
              </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-100">
              {data.dokumen.length === 0 ? (
                <div className="p-8 text-center text-gray-400 italic text-xs">Belum ada dokumen yang diunggah.</div>
              ) : (
                data.dokumen.map((surat) => (
                  <div key={surat.id} className="p-4 flex justify-between items-center hover:bg-gray-50/50">
                    <div>
                      <p className="font-bold text-gray-800 text-sm">{surat.title}</p>
                      <p className="text-[10px] font-semibold text-gray-400 uppercase mt-0.5">Kategori: {surat.category}</p>
                    </div>
                    <div className="flex w-full sm:w-auto gap-2">
                      <button onClick={() => openEditDokumen(surat)} className="p-1.5 bg-amber-50 text-amber-700 text-xs font-bold rounded-lg hover:bg-amber-100">✏️</button>
                      <button onClick={() => handleDelete("dokumen", surat.id)} className="p-1.5 bg-red-50 text-red-600 text-xs font-bold rounded-lg hover:bg-red-100">🗑️</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

        </div>
      </main>

      {/* OVERLAY MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border w-full max-w-md p-4 sm:p-6 space-y-4">
            <h3 className="text-lg font-bold text-gray-900 border-b pb-2">
              {isEditMode ? "Ubah Entri Layanan" : "Tambah Entri Layanan Baru"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {modalType === "kontak" ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Nama Perangkat / Instansi</label>
                    <input required type="text" className="w-full p-2.5 border rounded-xl bg-gray-50 text-sm outline-none" value={formKontak.nama} onChange={(e) => setFormKontak({...formKontak, nama: e.target.value})} placeholder="Contoh: Budi Sudarsono" />
                  </div>
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Jabatan / Keterangan</label>
                    <input required type="text" className="w-full p-2.5 border rounded-xl bg-gray-50 text-sm outline-none" value={formKontak.jabatan} onChange={(e) => setFormKontak({...formKontak, jabatan: e.target.value})} placeholder="Contoh: Kepala Dusun I / Ambulans Desa" />
                  </div>
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Nomor WhatsApp Aktif</label>
                    <input required type="text" className="w-full p-2.5 border rounded-xl bg-gray-50 text-sm outline-none font-mono" value={formKontak.noHp} onChange={(e) => setFormKontak({...formKontak, noHp: e.target.value})} placeholder="Contoh: 62812345678" />
                  </div>
                  
                  {/* INPUT UPLOAD FOTO MUKA KONTAK */}
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Foto Muka / Profil (Opsional)</label>
                    <div className="flex flex-col sm:flex-row items-start gap-3">
                      <div className="w-12 h-12 rounded-full bg-indigo-50 border overflow-hidden flex-shrink-0 flex items-center justify-center">
                        {formKontak.foto ? (
                          <img src={formKontak.foto} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-[10px] text-gray-400">Foto</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="w-full p-1.5 border rounded-xl bg-gray-50 text-xs cursor-pointer file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" 
                          onChange={handleFotoUpload} 
                        />
                        {uploadingFoto && <p className="text-indigo-600 font-semibold mt-1 animate-pulse">Memproses foto...</p>}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Nama Dokumen / Berkas Surat</label>
                    <input required type="text" className="w-full p-2.5 border rounded-xl bg-gray-50 text-sm outline-none" value={formDokumen.title} onChange={(e) => setFormDokumen({...formDokumen, title: e.target.value})} placeholder="Contoh: Surat Pengantar SKCK" />
                  </div>
                  
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Upload Dokumen Fisik (Opsional jika isi link manual)</label>
                    <input 
                      type="file" 
                      accept=".pdf,.doc,.docx,.xls,.xlsx" 
                      className="w-full p-2 border rounded-xl bg-gray-50 text-xs cursor-pointer file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" 
                      onChange={handleFileUpload} 
                    />
                    {uploading && <p className="text-indigo-600 font-semibold mt-1 animate-pulse">Sedang mengunggah berkas...</p>}
                  </div>

                  <div>
                    <label className="block text-gray-600 font-bold mb-1">URL Unduhan File Berkas (Terisi Otomatis / Manual Link)</label>
                    <input 
                      required={!formDokumen.fileUrl} 
                      type="text" 
                      className="w-full p-2.5 border rounded-xl bg-gray-100 text-xs outline-none text-gray-600" 
                      value={formDokumen.fileUrl} 
                      onChange={(e) => setFormDokumen({...formDokumen, fileUrl: e.target.value})} 
                      placeholder="Tautan file otomatis setelah diunggah atau isi manual" 
                    />
                  </div>
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Kategori Dokumen</label>
                    <select className="w-full p-2.5 border rounded-xl bg-gray-50 text-sm outline-none font-bold" value={formDokumen.category} onChange={(e) => setFormDokumen({...formDokumen, category: e.target.value})}>
                      <option value="SURAT">SURAT</option>
                      <option value="TEMPLATE">TEMPLATE</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-4 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200">Batal</button>
                <button 
                  type="submit" 
                  disabled={uploading || uploadingFoto} 
                  className={`px-4 py-2 text-white font-bold rounded-xl ${
                    (uploading || uploadingFoto) 
                      ? "bg-indigo-400 cursor-not-allowed" 
                      : "bg-indigo-600 hover:bg-indigo-700"
                  }`}
                >
                  {uploadingFoto ? "Memproses Foto..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}