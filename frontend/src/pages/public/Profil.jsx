import React, { useState, useEffect, useContext } from "react";
import Navbar from "../../components/Navbar";
import { AuthContext } from "../../context/AuthContext";

export default function Profil() {
  const { admin } = useContext(AuthContext);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  // Initial State Data Profil
  const initialProfilState = {
    asalUsul: "",
    timeline: [],
    pemimpin: [],
    visi: "",
    misi: { pemerintahan: "", pelayanan: "", ekonomi: "", sosial: "" },
    perangkat: [],
    geografis: {
      batas: { utara: "", selatan: "", barat: "", timur: "" },
      luas: "0",
      mdpl: "0",
      tani: "0",
      mukim: "0",
      mapUrl: ""
    },
    demografi: {
      kk: "0",
      pria: "0",
      wanita: "0",
      anak: "0",
      produktif: "0",
      lansia: "0"
    }
  };

  const [profil, setProfil] = useState(initialProfilState);
  const [tempData, setTempData] = useState(initialProfilState);
  
  // State untuk menampung file foto perangkat desa baru saat mode edit admin
  const [perangkatFiles, setPerangkatFiles] = useState({});

  const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  // 1. FETCH DATA DARI BACKEND SAAT MOUNT
  useEffect(() => {
    fetchProfilData();
  }, []);

  const fetchProfilData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${baseURL}/api/profil`);
      if (res.ok) {
        const data = await res.json();
        if (data && Object.keys(data).length > 0) {
          // Merge dengan initial state agar tidak ada field/nested object yang undefined
          const mergedData = {
            ...initialProfilState,
            ...data,
            misi: { ...initialProfilState.misi, ...(data.misi || {}) },
            geografis: {
              ...initialProfilState.geografis,
              ...(data.geografis || {}),
              batas: { ...initialProfilState.geografis.batas, ...(data.geografis?.batas || {}) }
            },
            demografi: { ...initialProfilState.demografi, ...(data.demografi || {}) }
          };
          setProfil(mergedData);
          setTempData(mergedData);
        }
      }
    } catch (err) {
      console.error("Gagal mengambil data profil:", err);
    } finally {
      setLoading(false);
    }
  };

  // 2. TOGGLE EDIT MODE & HANDLERS
  const handleStartEdit = () => {
    setTempData(JSON.parse(JSON.stringify(profil))); // Deep copy
    setPerangkatFiles({});
    setIsEditing(true);
  };

  const handleCancel = () => {
    setTempData(profil);
    setPerangkatFiles({});
    setIsEditing(false);
  };

  const handleSave = async () => {
    try {
      setLoading(true);

      // Gunakan FormData agar pengiriman data teks dan file foto perangkat desa aman
      const formData = new FormData();
      formData.append("asalUsul", tempData.asalUsul || "");
      formData.append("visi", tempData.visi || "");
      formData.append("timeline", JSON.stringify(tempData.timeline || []));
      formData.append("pemimpin", JSON.stringify(tempData.pemimpin || []));
      formData.append("misi", JSON.stringify(tempData.misi || {}));
      formData.append("geografis", JSON.stringify(tempData.geografis || {}));
      formData.append("demografi", JSON.stringify(tempData.demografi || {}));
      formData.append("perangkatMetadata", JSON.stringify(tempData.perangkat || []));

      // Masukkan file foto perangkat berdasarkan indeksnya jika ada
      Object.keys(perangkatFiles).forEach((idx) => {
        if (perangkatFiles[idx]) {
          formData.append(`fotoPerangkat_${idx}`, perangkatFiles[idx]);
        }
      });

      const res = await fetch(`${baseURL}/api/profil`, {
        method: "PUT",
        body: formData,
      });

     if (res.ok) {
        const jsonRes = await res.json();
        const responseData = jsonRes.data || jsonRes; 
        
        const freshData = responseData && Object.keys(responseData).length > 0 
          ? {
              ...initialProfilState,
              ...responseData,
              misi: { ...initialProfilState.misi, ...(responseData.misi || {}) },
              geografis: {
                ...initialProfilState.geografis,
                ...(responseData.geografis || {}),
                batas: { ...initialProfilState.geografis.batas, ...(responseData.geografis?.batas || {}) }
              },
              demografi: { ...initialProfilState.demografi, ...(responseData.demografi || {}) }
            }
          : JSON.parse(JSON.stringify(tempData));

        setProfil(freshData);
        setTempData(freshData);
        setPerangkatFiles({});
        setIsEditing(false);
        alert("Data profil berhasil diperbarui!");
      
      } else {
        alert("Gagal menyimpan perubahan ke server.");
      }
    } catch (err) {
      console.error("Error saving profile:", err);
      alert("Terjadi kesalahan koneksi ke server.");
    } finally {
      setLoading(false);
    }
  };

  // Handler tambahan untuk dynamic array
  const addTimelineItem = () => {
    setTempData({
      ...tempData,
      timeline: [...tempData.timeline, { tahun: "", event: "" }]
    });
  };

  const addPemimpinItem = () => {
    setTempData({
      ...tempData,
      pemimpin: [...tempData.pemimpin, { nama: "", periode: "" }]
    });
  };

  const addPerangkatItem = () => {
    setTempData({
      ...tempData,
      perangkat: [...(tempData.perangkat || []), { nama: "", jabatan: "", jobdesk: "", foto: "" }]
    });
  };

  if (loading && !isEditing) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="text-center pt-20 text-gray-500 font-semibold">Memuat Data Profil...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans pb-20">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 mt-8">
        
        {/* ACTION PANEL UNTUK ADMIN */}
        {admin && (
          <div className="sticky top-4 z-50 bg-white p-4 rounded-xl shadow-md border border-gray-200 flex justify-between items-center mb-8">
            <span className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              {isEditing ? (
                <span className="text-amber-600 font-bold">⚠️ Mode Edit Aktif</span>
              ) : (
                <span className="text-indigo-600 font-bold">⚡ Anda Login Sebagai Admin</span>
              )}
            </span>
            <div className="flex gap-3">
              {isEditing ? (
                <>
                  <button 
                    onClick={handleCancel} 
                    className="px-4 py-2 bg-gray-200 text-gray-700 font-bold rounded-lg text-sm hover:bg-gray-300 transition"
                  >
                    Batal
                  </button>
                  <button 
                    onClick={handleSave} 
                    disabled={loading}
                    className="px-4 py-2 bg-green-600 text-white font-bold rounded-lg text-sm hover:bg-green-700 transition disabled:opacity-50"
                  >
                    {loading ? "Menyimpan..." : "Simpan Perubahan"}
                  </button>
                </>
              ) : (
                <button 
                  onClick={handleStartEdit} 
                  className="px-5 py-2 bg-indigo-600 text-white font-bold rounded-lg text-sm hover:bg-indigo-700 transition"
                >
                  Aktifkan Mode Edit
                </button>
              )}
            </div>
          </div>
        )}

        {/* HERO HEADER */}
        <div className="text-center my-12">
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">Profil Desa Wakea-Kea</h1>
          <p className="max-w-2xl mx-auto mt-3 text-xl text-gray-500 sm:mt-4">
            Informasi lengkap mengenai sejarah, struktur, wilayah, serta statistik kependudukan desa.
          </p>
        </div>

        <div className="space-y-12">
          
          {/* 1. SEJARAH DESA SECTION */}
          <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 border-b pb-2">1. Sejarah Desa</h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-indigo-600 mb-2">Asal-Usul Penamaan</h3>
                {isEditing ? (
                  <textarea 
                    className="w-full p-3 border rounded-xl text-sm focus:ring-2 focus:ring-indigo-500" 
                    rows="4" 
                    value={tempData.asalUsul || ""} 
                    onChange={(e) => setTempData({...tempData, asalUsul: e.target.value})} 
                  />
                ) : (
                  <p className="leading-relaxed text-gray-600">{profil.asalUsul || "Data asal-usul belum diisi."}</p>
                )}
              </div>

              {/* TIMELINE GRID */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-indigo-600">Garis Waktu (Timeline)</h3>
                  {isEditing && (
                    <button onClick={addTimelineItem} className="text-xs bg-indigo-50 text-indigo-600 font-bold px-3 py-1.5 rounded-lg border border-indigo-200">
                      + Tambah Timeline
                    </button>
                  )}
                </div>
                {(isEditing ? tempData.timeline : profil.timeline)?.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">Belum ada data timeline.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {(isEditing ? tempData.timeline : profil.timeline)?.map((t, idx) => (
                      <div key={idx} className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                        {isEditing ? (
                          <div className="space-y-2">
                            <input 
                              placeholder="Tahun (e.g. 1945)"
                              className="w-full p-1.5 border rounded-lg text-xs font-bold text-indigo-600"
                              value={t.tahun || t.year || ""}
                              onChange={(e) => {
                                const updated = [...tempData.timeline];
                                updated[idx].tahun = e.target.value;
                                setTempData({...tempData, timeline: updated});
                              }}
                            />
                            <input 
                              placeholder="Peristiwa"
                              className="w-full p-2 border rounded-lg text-xs" 
                              value={t.event || ""} 
                              onChange={(e) => {
                                const updated = [...tempData.timeline];
                                updated[idx].event = e.target.value;
                                setTempData({...tempData, timeline: updated});
                              }} 
                            />
                          </div>
                        ) : (
                          <>
                            <span className="text-xl font-extrabold text-indigo-500 block mb-1">{t.tahun || t.year}</span>
                            <p className="text-sm text-gray-600">{t.event}</p>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* DAFTAR PEMIMPIN TABLE */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-lg font-semibold text-indigo-600">Daftar Kepala Desa dari Masa ke Masa</h3>
                  {isEditing && (
                    <button onClick={addPemimpinItem} className="text-xs bg-indigo-50 text-indigo-600 font-bold px-3 py-1.5 rounded-lg border border-indigo-200">
                      + Tambah Pemimpin
                    </button>
                  )}
                </div>
                {(isEditing ? tempData.pemimpin : profil.pemimpin)?.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">Belum ada data kepala desa.</p>
                ) : (
                  <div className="overflow-hidden border border-gray-100 rounded-xl">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama Kepala Desa</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Periode Menjabat</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200 text-sm">
                        {(isEditing ? tempData.pemimpin : profil.pemimpin)?.map((p, idx) => (
                          <tr key={idx}>
                            <td className="px-6 py-4 font-medium text-gray-900">
                              {isEditing ? (
                                <input 
                                  className="p-1.5 border rounded-md w-full text-xs" 
                                  value={p.nama || ""} 
                                  onChange={(e) => {
                                    const updated = [...tempData.pemimpin];
                                    updated[idx].nama = e.target.value;
                                    setTempData({...tempData, pemimpin: updated});
                                  }} 
                                />
                              ) : p.nama}
                            </td>
                            <td className="px-6 py-4 text-gray-500">
                              {isEditing ? (
                                <input 
                                  className="p-1.5 border rounded-md w-full text-xs" 
                                  value={p.periode || ""} 
                                  onChange={(e) => {
                                    const updated = [...tempData.pemimpin];
                                    updated[idx].periode = e.target.value;
                                    setTempData({...tempData, pemimpin: updated});
                                  }} 
                                />
                              ) : p.periode}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 2. VISI & MISI SECTION */}
          <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 border-b pb-2">2. Visi & Misi</h2>
            <div className="space-y-6">
              <div className="text-center py-6 px-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
                <span className="text-xs uppercase tracking-widest text-indigo-500 font-bold block mb-2">Visi Utama</span>
                {isEditing ? (
                  <textarea 
                    className="w-full p-3 border rounded-xl text-center font-bold text-indigo-900" 
                    rows="2" 
                    value={tempData.visi || ""} 
                    onChange={(e) => setTempData({...tempData, visi: e.target.value})} 
                  />
                ) : (
                  <h3 className="text-xl sm:text-2xl font-extrabold text-indigo-900 tracking-wide">
                    {profil.visi ? `"${profil.visi}"` : "- Visi Belum Diatur -"}
                  </h3>
                )}
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Misi Sektoral</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.keys(tempData.misi || {}).map((key) => (
                    <div key={key} className="p-4 rounded-xl border border-gray-100 bg-white">
                      <span className="text-xs font-bold uppercase text-gray-400 block mb-1">{key}</span>
                      {isEditing ? (
                        <textarea 
                          className="w-full p-2 border rounded-lg text-sm" 
                          rows="2" 
                          value={tempData.misi[key] || ""} 
                          onChange={(e) => setTempData({
                            ...tempData, 
                            misi: {...tempData.misi, [key]: e.target.value}
                          })} 
                        />
                      ) : (
                        <p className="text-sm text-gray-600">{profil.misi?.[key] || "Belum diisi."}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 3. PERANGKAT DESA SECTION (Disesuaikan agar ada mode Admin vs Pengunjung Publik) */}
          <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6 border-b pb-2">
              <h2 className="text-2xl font-bold text-gray-900">3. Perangkat Desa</h2>
              {isEditing && (
                <button 
                  onClick={addPerangkatItem} 
                  className="text-xs bg-indigo-50 text-indigo-600 font-bold px-3 py-1.5 rounded-lg border border-indigo-200 hover:bg-indigo-100 transition"
                >
                  + Tambah Perangkat Desa
                </button>
              )}
            </div>

            {((isEditing ? tempData.perangkat : profil.perangkat) || []).length === 0 ? (
              <p className="text-sm text-gray-500 italic">Belum ada data perangkat desa yang ditambahkan.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {((isEditing ? tempData.perangkat : profil.perangkat) || []).map((p, idx) => (
                  <div key={idx} className="bg-gray-50 p-5 rounded-2xl border border-gray-100 flex flex-col items-center text-center relative shadow-sm">
                    
                    {/* Tombol Hapus hanya muncul saat mode edit admin aktif */}
                    {isEditing && (
                      <button 
                        onClick={() => {
                          const updated = [...tempData.perangkat];
                          updated.splice(idx, 1);
                          setTempData({ ...tempData, perangkat: updated });
                        }}
                        className="absolute top-3 right-3 bg-red-100 text-red-600 hover:bg-red-200 p-1.5 rounded-full text-xs font-bold"
                        title="Hapus Perangkat"
                      >
                        ✕
                      </button>
                    )}

                    <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-200 border-2 border-indigo-100 mb-4 flex items-center justify-center">
                      {p.foto ? (
                        <img src={p.foto} alt={p.nama} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-2xl text-gray-400">👤</span>
                      )}
                    </div>

                    {/* Form Input khusus Admin, tampilan teks bersih khusus Pengunjung */}
                    {isEditing ? (
                      <div className="w-full space-y-2 text-left">
                        <div>
                          <label className="text-[10px] font-bold text-gray-500">Foto Perangkat</label>
                          <input 
                            type="file" 
                            accept="image/*"
                            className="w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 mb-1"
                            onChange={(e) => {
                              const file = e.target.files[0];
                              if (file) {
                                setPerangkatFiles({ ...perangkatFiles, [idx]: file });
                                
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  const updated = [...tempData.perangkat];
                                  updated[idx].foto = reader.result;
                                  setTempData({ ...tempData, perangkat: updated });
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-gray-500">Nama & Gelar</label>
                          <input 
                            placeholder="Nama Lengkap" 
                            className="w-full p-1.5 border rounded-lg text-xs font-semibold" 
                            value={p.nama || ""} 
                            onChange={(e) => {
                              const updated = [...tempData.perangkat];
                              updated[idx].nama = e.target.value;
                              setTempData({ ...tempData, perangkat: updated });
                            }} 
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-gray-500">Jabatan</label>
                          <input 
                            placeholder="Contoh: Sekretaris Desa" 
                            className="w-full p-1.5 border rounded-lg text-xs" 
                            value={p.jabatan || ""} 
                            onChange={(e) => {
                              const updated = [...tempData.perangkat];
                              updated[idx].jabatan = e.target.value;
                              setTempData({ ...tempData, perangkat: updated });
                            }} 
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-gray-500">Jobdesk / Tugas</label>
                          <textarea 
                            rows="2"
                            placeholder="Deskripsi tugas..." 
                            className="w-full p-1.5 border rounded-lg text-xs" 
                            value={p.jobdesk || ""} 
                            onChange={(e) => {
                              const updated = [...tempData.perangkat];
                              updated[idx].jobdesk = e.target.value;
                              setTempData({ ...tempData, perangkat: updated });
                            }} 
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="w-full">
                        <h3 className="font-bold text-gray-900 text-base">{p.nama || "Nama Belum Diisi"}</h3>
                        <span className="text-xs font-semibold text-indigo-600 block mb-2">{p.jabatan || "Jabatan"}</span>
                        <p className="text-xs text-gray-500 bg-white p-2.5 rounded-xl border border-gray-100">{p.jobdesk || "Belum ada rincian jobdesk."}</p>
                      </div>
                    )}

                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 4. GEOGRAFIS & MONOGRAFI SECTION */}
          <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 border-b pb-2">4. Geografis & Monografi</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* BATAS WILAYAH */}
              <div className="md:col-span-1 space-y-2">
                <h3 className="font-semibold text-gray-900 mb-2">Batas Wilayah</h3>
                {['utara', 'selatan', 'barat', 'timur'].map((arah) => (
                  <div key={arah} className="flex justify-between items-center text-sm border-b pb-1">
                    <span className="capitalize text-gray-400 text-xs font-medium">{arah}</span>
                    {isEditing ? (
                      <input 
                        className="border p-1 rounded text-xs text-right w-1/2" 
                        value={tempData.geografis?.batas?.[arah] || ""} 
                        onChange={(e) => setTempData({
                          ...tempData, 
                          geografis: {
                            ...tempData.geografis, 
                            batas: {...tempData.geografis?.batas, [arah]: e.target.value}
                          }
                        })} 
                      />
                    ) : (
                      <span className="font-medium text-gray-700">{profil.geografis?.batas?.[arah] || "-"}</span>
                    )}
                  </div>
                ))}
              </div>

              {/* FISIK & LAHAN */}
              <div className="md:col-span-1 grid grid-cols-2 gap-4 text-center">
                <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                  <span className="text-xs text-gray-400 font-bold block">Luas Wilayah (km²)</span>
                  {isEditing ? (
                    <input 
                      type="number" 
                      className="w-full text-center border rounded p-1 font-bold text-gray-800 text-xs" 
                      value={tempData.geografis?.luas || "0"} 
                      onChange={(e) => setTempData({
                        ...tempData, 
                        geografis: {...tempData.geografis, luas: e.target.value}
                      })} 
                    />
                  ) : (
                    <span className="text-lg font-bold text-gray-800">{profil.geografis?.luas || 0} km²</span>
                  )}
                </div>

                <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                  <span className="text-xs text-gray-400 font-bold block">Ketinggian (mdpl)</span>
                  {isEditing ? (
                    <input 
                      type="number" 
                      className="w-full text-center border rounded p-1 font-bold text-gray-800 text-xs" 
                      value={tempData.geografis?.mdpl || "0"} 
                      onChange={(e) => setTempData({
                        ...tempData, 
                        geografis: {...tempData.geografis, mdpl: e.target.value}
                      })} 
                    />
                  ) : (
                    <span className="text-lg font-bold text-gray-800">{profil.geografis?.mdpl || 0} mdpl</span>
                  )}
                </div>

                <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100 col-span-2">
                  <span className="text-xs text-indigo-500 font-bold block">Distribusi Lahan (%)</span>
                  {isEditing ? (
                    <div className="flex gap-2 mt-1">
                      <input 
                        placeholder="Pertanian" 
                        className="w-1/2 p-1 text-xs border rounded text-center" 
                        value={tempData.geografis?.tani || ""} 
                        onChange={(e) => setTempData({
                          ...tempData, 
                          geografis: {...tempData.geografis, tani: e.target.value}
                        })} 
                      />
                      <input 
                        placeholder="Pemukiman" 
                        className="w-1/2 p-1 text-xs border rounded text-center" 
                        value={tempData.geografis?.mukim || ""} 
                        onChange={(e) => setTempData({
                          ...tempData, 
                          geografis: {...tempData.geografis, mukim: e.target.value}
                        })} 
                      />
                    </div>
                  ) : (
                    <span className="text-sm font-semibold text-indigo-900">
                      {profil.geografis?.tani || 0}% Pertanian | {profil.geografis?.mukim || 0}% Pemukiman
                    </span>
                  )}
                </div>
              </div>

              {/* MAPS PLACEHOLDER */}
              {/* MAPS PLACEHOLDER */}
<div className="md:col-span-1 flex flex-col justify-between">
  <h3 className="font-semibold text-gray-900 mb-2">Peta Lokasi Desa</h3>
  {isEditing ? (
    <div className="space-y-2">
      <textarea
        className="w-full p-2 border rounded-lg text-xs"
        rows="3"
        placeholder="Tempel link iframe Google Maps di sini (contoh: <iframe src=...>) atau URL src-nya"
        value={tempData.geografis?.mapUrl || tempData.geografis?.petaUrl || ""}
        onChange={(e) => setTempData({
          ...tempData,
          geografis: { ...tempData.geografis, mapUrl: e.target.value }
        })}
      />
      <p className="text-[10px] text-gray-500">Tips: Masukkan kode lengkap `&lt;iframe&gt;` dari Google Maps.</p>
    </div>
  ) : (
    <div className="w-full h-48 bg-gray-200 rounded-xl overflow-hidden border border-gray-200 shadow-inner relative flex items-center justify-center">
      {(() => {
        const activeMapUrl = profil.geografis?.mapUrl || profil.geografis?.petaUrl || profil.mapUrl || "";
        
        if (!activeMapUrl) {
          return (
            <span className="text-xs text-gray-400 font-medium">
              📍 Peta belum disetel oleh Admin
            </span>
          );
        }

        const rawMap = activeMapUrl.trim();
        if (rawMap.includes("<iframe")) {
          const cleanedIframe = rawMap
            .replace(/width="[^"]*"/g, 'width="100%"')
            .replace(/height="[^"]*"/g, 'height="100%"')
            .replace(/style="[^"]*"/g, 'style="border:0;width:100%;height:100%;"');

          return (
            <div 
              className="w-full h-full absolute inset-0 [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0"
              dangerouslySetInnerHTML={{ __html: cleanedIframe }} 
            />
          );
        } else {
          const srcUrl = rawMap.includes("src=") 
            ? rawMap.match(/src="([^"]+)"/)?.[1] || rawMap 
            : rawMap;

          return (
            <iframe 
              src={srcUrl} 
              className="w-full h-full border-0 absolute inset-0" 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              title="Peta Desa"
            />
          );
        }
      })()}
    </div>
  )}
</div>

            </div>
          </section>

          {/* 5. DEMOGRAFI SECTION */}
          <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 border-b pb-2">5. Demografi & Kependudukan</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              
              <div className="p-4 bg-slate-50 border rounded-xl text-center">
                <span className="text-xs font-bold text-slate-400 uppercase block">Total Kepala Keluarga</span>
                {isEditing ? (
                  <input 
                    type="number" 
                    className="p-1 border rounded text-center font-bold mt-2 text-slate-800 text-xs w-full" 
                    value={tempData.demografi?.kk || "0"} 
                    onChange={(e) => setTempData({
                      ...tempData, 
                      demografi: {...tempData.demografi, kk: e.target.value}
                    })} 
                  />
                ) : (
                  <span className="text-3xl font-black text-slate-800 mt-2 block">{profil.demografi?.kk || 0} KK</span>
                )}
              </div>

              <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
                <span className="text-xs font-bold text-indigo-500 uppercase block text-center mb-2">Rasio Jenis Kelamin</span>
                {isEditing ? (
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between items-center">
                      <span>Laki-laki:</span>
                      <input 
                        type="number" 
                        className="w-20 p-1 border rounded text-right" 
                        value={tempData.demografi?.pria || "0"} 
                        onChange={(e) => setTempData({
                          ...tempData, 
                          demografi: {...tempData.demografi, pria: e.target.value}
                        })} 
                      />
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Perempuan:</span>
                      <input 
                        type="number" 
                        className="w-20 p-1 border rounded text-right" 
                        value={tempData.demografi?.wanita || "0"} 
                        onChange={(e) => setTempData({
                          ...tempData, 
                          demografi: {...tempData.demografi, wanita: e.target.value}
                        })} 
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-center text-sm">
                    <div>👨‍💼 Laki-laki: <span className="font-bold">{profil.demografi?.pria || 0}</span></div>
                    <div>👩‍💼 Perempuan: <span className="font-bold">{profil.demografi?.wanita || 0}</span></div>
                  </div>
                )}
              </div>

              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-xs space-y-1">
                <span className="text-xs font-bold text-emerald-600 uppercase block text-center mb-1">Kelompok Usia</span>
                {isEditing ? (
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span>Anak:</span>
                      <input 
                        type="number" 
                        className="w-16 p-1 border rounded text-right" 
                        value={tempData.demografi?.anak || "0"} 
                        onChange={(e) => setTempData({
                          ...tempData, 
                          demografi: {...tempData.demografi, anak: e.target.value}
                        })} 
                      />
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Produktif:</span>
                      <input 
                        type="number" 
                        className="w-16 p-1 border rounded text-right" 
                        value={tempData.demografi?.produktif || "0"} 
                        onChange={(e) => setTempData({
                          ...tempData, 
                          demografi: {...tempData.demografi, produktif: e.target.value}
                        })} 
                      />
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Lansia:</span>
                      <input 
                        type="number" 
                        className="w-16 p-1 border rounded text-right" 
                        value={tempData.demografi?.lansia || "0"} 
                        onChange={(e) => setTempData({
                          ...tempData, 
                          demografi: {...tempData.demografi, lansia: e.target.value}
                        })} 
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between"><span> Anak (0-17 thn):</span><span className="font-bold">{profil.demografi?.anak || 0} jiwa</span></div>
                    <div className="flex justify-between"><span> Produktif (17-59 thn):</span><span className="font-bold">{profil.demografi?.produktif || 0} jiwa</span></div>
                    <div className="flex justify-between"><span> Lansia (60+ thn):</span><span className="font-bold">{profil.demografi?.lansia || 0} jiwa</span></div>
                  </>
                )}
              </div>

            </div>
          </section>

        </div>
      </main>
    </div>
  );
}