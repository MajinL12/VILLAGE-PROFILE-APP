import React, { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import api from "../../services/api";
import * as XLSX from "xlsx";

export default function AdminDataPenduduk() {
  const [penduduk, setPenduduk] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [importing, setImporting] = useState(false);

  // STATE UNTUK CHECKBOX / SELECTION MASSAL
  const [selectedIds, setSelectedIds] = useState([]);
  const [isDeletingBulk, setIsDeletingBulk] = useState(false);

  // STATE MODAL / FORM
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  // STATE INPUT FIELD
  const [formData, setFormData] = useState({
    nama: "",
    nik: "",
    noKk: "",
    jk: "L",
    usia: "",
    pekerjaan: ""
  });

  // FETCH DATA UTAMA
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/penduduk");
      setPenduduk(res.data || []);
      setSelectedIds([]); // Reset pilihan saat data direfresh
    } catch (err) {
      console.error("Gagal mengambil data penduduk:", err);
      setPenduduk([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // HANDLER IMPORT EXCEL (OPTIMIZED: BATCH / BULK INSERT)
  const handleImportExcel = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImporting(true);
    const reader = new FileReader();

    reader.onload = async (evt) => {
      try {
        const data = evt.target.result;
        const workbook = XLSX.read(data, { type: "binary" });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet);

        if (rows.length === 0) {
          alert("File Excel kosong atau format tidak sesuai.");
          setImporting(false);
          return;
        }

        // Memetakan data dari excel secara instan ke struktur backend
        // Memetakan data dari excel secara instan ke struktur backend
const payloads = rows
  .map((row) => {
    const cleanRow = {};
    Object.keys(row).forEach((key) => {
      cleanRow[key.trim().toLowerCase()] = row[key];
    });

    // Mengambil angka saja dari string usia (misal: "44 Thn" -> 44)
    const rawUsia = cleanRow["usia"] || cleanRow["umur"] || cleanRow["age"] || 0;
    const parsedUsia = typeof rawUsia === "string" ? parseInt(rawUsia.replace(/\D/g, "")) : Number(rawUsia);

    return {
      nama: cleanRow["nama"] || cleanRow["nama lengkap"] || "",
      nik: String(cleanRow["nik"] || ""),
      noKk: String(cleanRow["no kk"] || cleanRow["nomor kk"] || cleanRow["nokk"] || ""),
      jk: cleanRow["jk"] || cleanRow["jenis kelamin"] || "L",
      usia: isNaN(parsedUsia) ? 0 : parsedUsia,
      pekerjaan: cleanRow["pekerjaan"] || ""
    };
  })
  .filter((p) => p.nama && p.nik);
        if (payloads.length === 0) {
          alert("Tidak ada data valid (Nama dan NIK wajib diisi) untuk diimpor.");
          setImporting(false);
          return;
        }

        await api.post("/api/penduduk/bulk", { data: payloads });

        alert(`Berhasil mengimpor ${payloads.length} data penduduk sekaligus.`);
        fetchData();
      } catch (err) {
        console.error("Gagal memproses file Excel:", err);
        alert("Terjadi kesalahan sistem saat membaca atau mengunggah data Excel.");
      } finally {
        setImporting(false);
        e.target.value = "";
      }
    };

    reader.readAsBinaryString(file);
  };

  // HANDLER CHECKBOX SATUAN & SELECT ALL
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const allFilteredIds = filteredData.map((item) => item.id);
      setSelectedIds(allFilteredIds);
    } else {
      setSelectedIds([]);
    }
  };

  const handleCheckboxChange = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // HANDLER HAPUS MASSAL (BULK DELETE)
  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;

    if (window.confirm(`Apakah Anda yakin ingin menghapus ${selectedIds.length} data warga yang dicentang secara permanen?`)) {
      setIsDeletingBulk(true);
      try {
        await api.post("/api/penduduk/bulk-delete", { ids: selectedIds });
        alert(`Berhasil menghapus ${selectedIds.length} data warga.`);
        setSelectedIds([]);
        fetchData();
      } catch (err) {
        console.error("Gagal menghapus data secara massal:", err);
        alert("Terjadi kesalahan saat menghapus data.");
      } finally {
        setIsDeletingBulk(false);
      }
    }
  };

  // HANDLER CRUD MODAL
  const openAddModal = () => {
    setIsEditMode(false);
    setFormData({ nama: "", nik: "", noKk: "", jk: "L", usia: "", pekerjaan: "" });
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setIsEditMode(true);
    setSelectedId(item.id);
    setFormData({
      nama: item.nama || "",
      nik: item.nik || "",
      noKk: item.noKk || "",
      jk: item.jk || "L",
      usia: item.usia || "",
      pekerjaan: item.pekerjaan || ""
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditMode) {
        await api.put(`/api/penduduk/${selectedId}`, formData);
      } else {
        await api.post("/api/penduduk", formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      console.error("Gagal menyimpan data penduduk:", err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus data warga ini secara permanen?")) {
      try {
        await api.delete(`/api/penduduk/${id}`);
        fetchData();
      } catch (err) {
        console.error("Gagal menghapus data penduduk:", err);
      }
    }
  };

  const filteredData = penduduk.filter((item) =>
    item.nama?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isAllSelected = filteredData.length > 0 && filteredData.every((item) => selectedIds.includes(item.id));

  if (loading) return <div className="text-center py-20 text-indigo-600 animate-pulse font-medium">Memuat Panel Administrasi...</div>;

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-16">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* TOP BAR MANAGEMENT */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Panel Kelola Penduduk</h1>
            <p className="text-gray-500 text-sm mt-1">Otoritas penuh manajemen basis data kependudukan desa.</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {/* TOMBOL HAPUS TERPILIH (Hanya muncul jika ada yang dicentang) */}
            {selectedIds.length > 0 && (
              <button
                onClick={handleBulkDelete}
                disabled={isDeletingBulk}
                className="px-4 py-2.5 bg-red-600 text-white text-sm font-bold rounded-xl shadow-sm hover:bg-red-700 transition-colors flex items-center gap-2 animate-fadeIn"
              >
                🗑️ {isDeletingBulk ? "Menghapus..." : `Hapus Terpilih (${selectedIds.length})`}
              </button>
            )}

            <label className={`w-full sm:w-auto px-4 py-2.5 bg-emerald-600 text-white text-sm font-bold rounded-xl shadow-sm hover:bg-emerald-700 transition-colors flex items-center gap-2 cursor-pointer ${importing ? "opacity-50 pointer-events-none" : ""}`}>
              📂 {importing ? "Memproses..." : "Import Excel / CSV"}
              <input 
                type="file" 
                accept=".xlsx, .xls, .csv" 
                className="hidden" 
                onChange={handleImportExcel} 
                disabled={importing}
              />
            </label>

            <button 
              onClick={openAddModal}
              className="w-full sm:w-auto px-4 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl shadow-sm hover:bg-indigo-700 transition-colors flex items-center gap-2"
            >
              ➕ Tambah Warga Baru
            </button>
          </div>
        </div>

        {/* SEARCH BAR & STATS */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
          <input
            type="text"
            placeholder="Cari berdasarkan nama asli..."
            className="w-full lg:w-80 px-4 py-2 text-sm rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-600 outline-none"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="w-full lg:w-auto text-center lg:text-right text-xs font-bold text-gray-500">
            Total Entri Terdaftar: <span className="text-indigo-600 text-sm font-black">{penduduk.length}</span>
            {selectedIds.length > 0 && (
              <span className="ml-3 text-red-600">({selectedIds.length} dipilih)</span>
            )}
          </div>
        </div>

        {/* TABEL DATA */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto rounded-2xl">
           <table className="min-w-[900px] w-full text-left border-collapse">
              <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-bold tracking-wider border-b border-gray-100">
                <tr>
                  <th className="px-4 py-4 w-12 text-center">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500 cursor-pointer"
                      checked={isAllSelected}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th className="px-6 py-4">Nama Lengkap</th>
                  <th className="px-6 py-4">NIK</th>
                  <th className="px-6 py-4">No. KK</th>
                  <th className="px-6 py-4">JK</th>
                  <th className="px-6 py-4">Usia</th>
                  <th className="px-6 py-4">Pekerjaan</th>
                  <th className="px-6 py-4 text-center">Aksi Kontrol</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredData.length > 0 ? (
                  filteredData.map((item) => {
                    const isChecked = selectedIds.includes(item.id);
                    return (
                      <tr key={item.id} className={`hover:bg-gray-50/50 transition-colors ${isChecked ? "bg-indigo-50/30" : ""}`}>
                        <td className="px-4 py-4 text-center">
                          <input 
                            type="checkbox" 
                            className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500 cursor-pointer"
                            checked={isChecked}
                            onChange={() => handleCheckboxChange(item.id)}
                          />
                        </td>
                        <td className="px-6 py-4 font-semibold text-gray-900">{item.nama}</td>
                        <td className="px-6 py-4 font-mono text-gray-700">{item.nik || "-"}</td>
                        <td className="px-6 py-4 font-mono text-gray-600">{item.noKk || "-"}</td>
                        <td className="px-6 py-4 text-gray-600 font-medium">{item.jk}</td>
                        <td className="px-6 py-4 text-gray-600">{item.usia} Thn</td>
                        <td className="px-6 py-4 text-gray-500">{item.pekerjaan || "-"}</td>
                        <td className="px-6 py-4 text-center">
                         <div className="flex flex-col sm:flex-row justify-center gap-2">
                            <button 
                              onClick={() => openEditModal(item)}
                              className="px-2.5 py-1.5 bg-amber-50 text-amber-700 text-xs font-bold rounded-lg hover:bg-amber-100 transition-colors"
                            >
                              ✏️ Edit
                            </button>
                            <button 
                              onClick={() => handleDelete(item.id)}
                              className="px-2.5 py-1.5 bg-red-50 text-red-600 text-xs font-bold rounded-lg hover:bg-red-100 transition-colors"
                            >
                              🗑️ Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center text-gray-400 italic">
                      {penduduk.length === 0 ? "Database kosong. Silakan tambahkan data warga baru." : "Warga tidak ditemukan."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* MODAL FORM CRUD */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border w-full max-w-lg p-4 sm:p-6 space-y-4 animate-fadeIn">
            <h3 className="text-xl font-bold text-gray-900 border-b pb-2">
              {isEditMode ? "Modifikasi Data Warga" : "Registrasi Penduduk Baru"}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-600 font-bold mb-1">Nama Lengkap</label>
                <input required type="text" className="w-full p-2.5 border rounded-xl bg-gray-50 outline-none text-sm" value={formData.nama} onChange={(e) => setFormData({...formData, nama: e.target.value})} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-600 font-bold mb-1">NIK (16 Digit)</label>
                  <input required type="text" maxLength="16" className="w-full p-2.5 border rounded-xl bg-gray-50 outline-none text-sm font-mono" value={formData.nik} onChange={(e) => setFormData({...formData, nik: e.target.value})} />
                </div>
                <div>
                  <label className="block text-gray-600 font-bold mb-1">Nomor Kartu Keluarga</label>
                  <input required type="text" maxLength="16" className="w-full p-2.5 border rounded-xl bg-gray-50 outline-none text-sm font-mono" value={formData.noKk} onChange={(e) => setFormData({...formData, noKk: e.target.value})} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div>
                  <label className="block text-gray-600 font-bold mb-1">Jenis Kelamin</label>
                  <select className="w-full p-2.5 border rounded-xl bg-gray-50 outline-none text-sm" value={formData.jk} onChange={(e) => setFormData({...formData, jk: e.target.value})}>
                    <option value="L">Laki-laki</option>
                    <option value="P">Perempuan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-600 font-bold mb-1">Usia (Tahun)</label>
                  <input required type="number" className="w-full p-2.5 border rounded-xl bg-gray-50 outline-none text-sm" value={formData.usia} onChange={(e) => setFormData({...formData, usia: e.target.value})} />
                </div>
                <div>
                  <label className="block text-gray-600 font-bold mb-1">Pekerjaan</label>
                  <input type="text" className="w-full p-2.5 border rounded-xl bg-gray-50 outline-none text-sm" value={formData.pekerjaan} onChange={(e) => setFormData({...formData, pekerjaan: e.target.value})} />
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-4 border-t mt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="w-full sm:w-auto px-4 py-2 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200">Batal</button>
                <button type="submit" className="w-full sm:w-auto px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700">Simpan Data</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}