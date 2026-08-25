import React, { useState, useEffect, useContext } from "react";
import Navbar from "../../components/Navbar";
import { AuthContext } from "../../context/AuthContext";
import api from "../../services/api";

export default function ProfilAdmin() {
  const { admin } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);

  // STATE UTAMA DATA PROFIL
  const [profil, setProfil] = useState(null);

  // STATE KONTROL EDIT PER SEKSI
  const [editSections, setEditSections] = useState({
    sejarah: false,
    visiMisi: false,
    struktur: false,
    geografis: false,
    demografi: false,
  });

  // STATE TEMPORER UNTUK FORM EDIT
  const [tempSejarah, setTempSejarah] = useState({ asalUsul: "", timeline: [], pemimpin: [] });
  const [tempVisiMisi, setTempVisiMisi] = useState({ visi: "", misi: { pemerintahan: "", pelayanan: "", ekonomi: "", sosial: "" } });
  const [tempStruktur, setTempStruktur] = useState([]);
  const [tempGeografis, setTempGeografis] = useState({ batas: { utara: "", selatan: "", barat: "", timur: "" }, luas: "", mdpl: "", hujan: "", tani: "", mukim: "", petaUrl: "" });
  const [tempDemografi, setTempDemografi] = useState({ pria: "", wanita: "", anak: "", produktif: "", lansia: "" });

  // FETCH DATA DARI BACKEND
  useEffect(() => {
    fetchProfilData();
  }, []);

  const fetchProfilData = () => {
    setLoading(true);
    api.get("/api/profil")
      .then((res) => {
        if (res.data) {
          setProfil(res.data);
          syncTempState(res.data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Gagal mengambil data profil:", err);
        setLoading(false);
      });
  };

  // Helper Sinkronisasi ke State Temporer
  const syncTempState = (data) => {
    if (!data) return;
    setTempSejarah({
      asalUsul: data.asalUsul || "",
      timeline: data.timeline ? JSON.parse(JSON.stringify(data.timeline)) : [],
      pemimpin: data.pemimpin ? JSON.parse(JSON.stringify(data.pemimpin)) : []
    });
    setTempVisiMisi({
      visi: data.visi || "",
      misi: data.misi ? { ...data.misi } : { pemerintahan: "", pelayanan: "", ekonomi: "", sosial: "" }
    });
    setTempStruktur(data.perangkat ? JSON.parse(JSON.stringify(data.perangkat)) : []);
    setTempGeografis({
      batas: data.geografis?.batas ? { ...data.geografis.batas } : { utara: "", selatan: "", barat: "", timur: "" },
      luas: data.geografis?.luas || "",
      mdpl: data.geografis?.mdpl || "",
      hujan: data.geografis?.hujan || "",
      tani: data.geografis?.tani || "",
      mukim: data.geografis?.mukim || "",
      petaUrl: data.geografis?.petaUrl || ""
    });
    setTempDemografi(data.demografi ? { ...data.demografi } : { pria: "", wanita: "", anak: "", produktif: "", lansia: "" });
  };

  const handleToggleEdit = (section) => {
    if (editSections[section]) {
      syncTempState(profil);
    }
    setEditSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const saveSection = async (section) => {
    try {
      let res;
      
      if (section === 'sejarah') {
        const payload = {
          asalUsul: String(tempSejarah.asalUsul || ""),
          timeline: tempSejarah.timeline || [],
          pemimpin: tempSejarah.pemimpin || []
        };
        res = await api.put("/api/profil", payload);

      } else if (section === 'visiMisi') {
        const payload = {
          visi: String(tempVisiMisi.visi || ""),
          misi: {
            pemerintahan: String(tempVisiMisi.misi?.pemerintahan || ""),
            pelayanan: String(tempVisiMisi.misi?.pelayanan || ""),
            ekonomi: String(tempVisiMisi.misi?.ekonomi || ""),
            sosial: String(tempVisiMisi.misi?.sosial || "")
          }
        };
        res = await api.put("/api/profil", payload);

      } else if (section === 'struktur') {
        // Menggunakan FormData karena perangkat desa melibatkan file foto dari device
        const formData = new FormData();
        
        // Pisahkan data teks dan file gambar agar backend mudah memprosesnya
        const perangkatMetadata = tempStruktur.map((item, idx) => {
          return {
            nama: item.nama,
            jabatan: item.jabatan,
            jobdesk: item.jobdesk,
            foto: item.foto // Bisa berupa URL lama jika tidak diganti
          };
        });

        formData.append("perangkatMetadata", JSON.stringify(perangkatMetadata));
        
        tempStruktur.forEach((item, idx) => {
          if (item.fileFoto) {
            formData.append(`fotoPerangkat_${idx}`, item.fileFoto);
          }
        });

        res = await api.put("/api/profil", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      } else if (section === 'geografis') {
        const payload = { geografis: tempGeografis };
        res = await api.put("/api/profil", payload);
      } else if (section === 'demografi') {
        const payload = { demografi: tempDemografi };
        res = await api.put("/api/profil", payload);
      }

      if (res && res.data) {
        setProfil(res.data);
        syncTempState(res.data);
      }

      setEditSections(prev => ({ ...prev, [section]: false }));
      alert(`Seksi ${section} berhasil disimpan!`);
    } catch (err) {
      console.error(`Gagal menyimpan seksi ${section}:`, err.response?.data || err.message);
      alert(`Gagal menyimpan perubahan pada seksi ${section}: ${err.response?.data?.message || err.message}`);
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-500 font-medium">Memuat data profil desa...</div>;
  
  return (
  <div className="min-h-screen bg-gray-50 text-gray-800 font-sans pb-20">
    <Navbar />

    <main className="max-w-6xl mx-auto px-4 mt-8">
      <div className="text-center my-8 sm:my-10 lg:my-12 px-2">
        <h1 className="text-2xl sm:text-3xl lg:text-5xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">Dashboard Admin Profil</h1>
        <p className="max-w-2xl mx-auto mt-3 text-sm sm:text-base lg:text-lg text-gray-500">Kelola data fundamental informasi sejarah publik, perangkat, peta geografis, hingga demografi.</p>
      </div>

      <div className="space-y-12">
        
        {/* 1. SEJARAH DESA SECTION */}
        <section className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex flex-col sm:flex-row
items-start sm:items-center
gap-3
justify-between mb-6 border-b pb-2">
            <h2 className="text-2xl font-bold text-gray-900">1. Sejarah Desa</h2>
            {admin && (
              <div className="flex gap-2">
                {editSections.sejarah ? (
                  <>
                    <button onClick={() => handleToggleEdit('sejarah')} className="px-3 py-1.5 bg-gray-200 text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-300">Batal</button>
                    <button onClick={() => saveSection('sejarah')} className="px-3 py-1.5 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700">Simpan</button>
                  </>
                ) : (
                  <button onClick={() => handleToggleEdit('sejarah')} className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700">✏️ Edit Sejarah</button>
                )}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-indigo-600 mb-2">Asal-Usul Penamaan</h3>
              {editSections.sejarah ? (
                <textarea className="w-full p-3 border rounded-xl text-sm bg-gray-50 focus:bg-white" rows="4" value={tempSejarah?.asalUsul || ''} onChange={(e) => setTempSejarah({ ...tempSejarah, asalUsul: e.target.value })} />
              ) : (
                <p className="leading-relaxed text-gray-600 whitespace-pre-line">{profil?.asalUsul || "-"}</p>
              )}
            </div>

            {/* Timeline */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-indigo-600">Garis Waktu (Timeline)</h3>
                {editSections.sejarah && (
                  <button 
                    type="button"
                    onClick={() => setTempSejarah({ ...tempSejarah, timeline: [...(tempSejarah?.timeline || []), { tahun: "", event: "" }] })}
                    className="px-2 py-1 bg-indigo-50 text-indigo-600 text-xs font-bold rounded hover:bg-indigo-100"
                  >
                    + Tambah Baris
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 grid-cols-1
sm:grid-cols-2
lg:grid-cols-3 gap-4">
                {(editSections.sejarah ? tempSejarah?.timeline : profil?.timeline || []).map((t, idx) => (
                  <div key={idx} className="bg-gray-50 p-3 sm:p-4 rounded-xl border border-gray-100 relative group">
                    {editSections.sejarah ? (
                      <div className="space-y-2">
                        <input 
                          className="w-full p-1.5 border rounded-lg text-xs font-bold text-indigo-600" 
                          value={t.tahun || t.year || ""} 
                          onChange={(e) => {
                            const updated = tempSejarah.timeline.map((item, i) => i === idx ? { ...item, tahun: e.target.value } : item);
                            setTempSejarah({ ...tempSejarah, timeline: updated });
                          }} 
                          placeholder="Tahun" 
                        />
                        <input 
                          className="w-full p-1.5 border rounded-lg text-xs" 
                          value={t.event || ""} 
                          onChange={(e) => {
                            const updated = tempSejarah.timeline.map((item, i) => i === idx ? { ...item, event: e.target.value } : item);
                            setTempSejarah({ ...tempSejarah, timeline: updated });
                          }} 
                          placeholder="Peristiwa" 
                        />
                        <button 
                          type="button"
                          onClick={() => setTempSejarah({ ...tempSejarah, timeline: tempSejarah.timeline.filter((_, i) => i !== idx) })}
                          className="text-[10px] text-red-600 hover:underline pt-1 block"
                        >
                          Hapus
                        </button>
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
            </div>

            {/* Pemimpin */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-semibold text-indigo-600">Daftar Kepala Desa</h3>
                {editSections.sejarah && (
                  <button 
                    type="button"
                    onClick={() => setTempSejarah({ ...tempSejarah, pemimpin: [...(tempSejarah?.pemimpin || []), { nama: "", periode: "" }] })}
                    className="px-2 py-1 bg-indigo-50 text-indigo-600 text-xs font-bold rounded hover:bg-indigo-100"
                  >
                    + Tambah Pemimpin
                  </button>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <tbody className="bg-white divide-y divide-gray-200 text-sm">
                    {(editSections.sejarah ? tempSejarah?.pemimpin : profil?.pemimpin || []).map((p, idx) => (
                      <tr key={idx}>
                        <td className="px-6 py-3 font-medium text-gray-900">
                          {editSections.sejarah ? (
                            <input className="p-1.5 border rounded-md w-full text-xs" value={p.nama || ""} onChange={(e) => {
                              const updated = tempSejarah.pemimpin.map((item, i) => i === idx ? { ...item, nama: e.target.value } : item);
                              setTempSejarah({ ...tempSejarah, pemimpin: updated });
                            }} placeholder="Nama Pemimpin" />
                          ) : p.nama}
                        </td>
                        <td className="px-6 py-3 text-gray-500">
                          {editSections.sejarah ? (
                            <div className="flex items-center gap-2">
                              <input className="p-1.5 border rounded-md w-full text-xs" value={p.periode || ""} onChange={(e) => {
                                const updated = tempSejarah.pemimpin.map((item, i) => i === idx ? { ...item, periode: e.target.value } : item);
                                setTempSejarah({ ...tempSejarah, pemimpin: updated });
                              }} placeholder="Masa Jabatan (Contoh: 2018 - 2024)" />
                              <button 
                                type="button"
                                onClick={() => setTempSejarah({ ...tempSejarah, pemimpin: tempSejarah.pemimpin.filter((_, i) => i !== idx) })}
                                className="text-xs text-red-600 hover:text-red-800 font-bold px-2"
                              >
                                ❌
                              </button>
                            </div>
                          ) : p.periode}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* 2. VISI & MISI SECTION */}
        <section className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex flex-col sm:flex-row
items-start sm:items-center
gap-3
justify-between mb-6 border-b pb-2">
            <h2 className="text-2xl font-bold text-gray-900">2. Visi & Misi</h2>
            {admin && (
              <div className="flex gap-2">
                {editSections.visiMisi ? (
                  <>
                    <button onClick={() => handleToggleEdit('visiMisi')} className="px-3 py-1.5 bg-gray-200 text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-300">Batal</button>
                    <button onClick={() => saveSection('visiMisi')} className="px-3 py-1.5 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700">Simpan</button>
                  </>
                ) : (
                  <button onClick={() => handleToggleEdit('visiMisi')} className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700">✏️ Edit Visi Misi</button>
                )}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="text-center py-6 px-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
              <span className="text-xs uppercase tracking-widest text-indigo-500 font-bold block mb-2">Visi Utama</span>
              {editSections.visiMisi ? (
                <textarea className="w-full p-3 border rounded-xl text-center font-bold text-indigo-900 bg-white" rows="2" value={tempVisiMisi?.visi || ''} onChange={(e) => setTempVisiMisi({ ...tempVisiMisi, visi: e.target.value })} />
              ) : (
                <h3 className="text-xl sm:text-2xl font-extrabold text-indigo-900 tracking-wide">"{profil?.visi || "-"}"</h3>
              )}
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Misi Sektoral</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.keys(tempVisiMisi?.misi || {}).map((key) => (
                  <div key={key} className="p-4 rounded-xl border border-gray-100 bg-white">
                    <span className="text-xs font-bold uppercase text-indigo-500 block mb-1">{key}</span>
                    {editSections.visiMisi ? (
                      <textarea className="w-full p-2 border rounded-lg text-sm bg-gray-50 focus:bg-white" rows="2" value={tempVisiMisi.misi[key] || ""} onChange={(e) => {
                        setTempVisiMisi({
                          ...tempVisiMisi,
                          misi: { ...tempVisiMisi.misi, [key]: e.target.value }
                        });
                      }} />
                    ) : (
                      <p className="text-sm text-gray-600">{profil?.misi?.[key] || "-"}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. STRUKTUR ORGANISASI SECTION (PERANGKAT DESA) */}
        <section className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 border-b pb-2">
            <h2 className="text-2xl font-bold text-gray-900">3. Perangkat Desa</h2>
            {admin && (
              <div className="flex gap-2">
                {editSections.struktur ? (
                  <>
                    <button onClick={() => handleToggleEdit('struktur')} className="px-3 py-1.5 bg-gray-200 text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-300">Batal</button>
                    <button onClick={() => saveSection('struktur')} className="px-3 py-1.5 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700">Simpan</button>
                  </>
                ) : (
                  <button onClick={() => handleToggleEdit('struktur')} className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700">✏️ Edit Perangkat</button>
                )}
              </div>
            )}
          </div>

          {editSections.struktur && (
            <div className="mb-4 text-right">
              <button 
                type="button" 
                onClick={() => setTempStruktur([...(tempStruktur || []), { nama: "", jabatan: "", jobdesk: "", foto: "", fileFoto: null }])}
                className="px-3 py-1.5 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-lg hover:bg-indigo-100"
              >
                + Tambah Perangkat Baru
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {(editSections.struktur ? tempStruktur : profil?.perangkat || []).map((p, idx) => (
              <div key={idx} className="flex gap-4 p-4 border border-gray-100 rounded-xl bg-gray-50/50 relative">
                <div className="space-y-2 flex flex-col items-center">
                  <img 
                    src={p.previewUrl || p.foto || "https://via.placeholder.com/150"} 
                    alt={p.nama || "Foto"} 
                    className="w-20 h-20 rounded-xl object-cover border bg-white" 
                  />
                  {editSections.struktur && (
                    <div className="w-full">
                      <label className="block text-xs
w-full text-gray-500 mb-1">Upload Foto dari Device:</label>
                      <input 
                        type="file" 
                        accept="image/*"
                        className="w-full text-xs
w-full file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" 
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            const updated = tempStruktur.map((item, i) => {
                              if (i === idx) {
                                return {
                                  ...item,
                                  fileFoto: file,
                                  previewUrl: URL.createObjectURL(file) // Untuk preview gambar lokal
                                };
                              }
                              return item;
                            });
                            setTempStruktur(updated);
                          }
                        }} 
                      />
                    </div>
                  )}
                </div>
                <div className="flex-1 space-y-1">
                  {editSections.struktur ? (
                    <>
                      <input className="w-full p-1 border rounded text-xs" placeholder="Nama Perangkat" value={p.nama || ""} onChange={(e) => {
                        const updated = tempStruktur.map((item, i) => i === idx ? { ...item, nama: e.target.value } : item);
                        setTempStruktur(updated);
                      }} />
                      <input className="w-full p-1 border rounded text-xs font-bold" placeholder="Jabatan" value={p.jabatan || ""} onChange={(e) => {
                        const updated = tempStruktur.map((item, i) => i === idx ? { ...item, jabatan: e.target.value } : item);
                        setTempStruktur(updated);
                      }} />
                      <textarea className="w-full p-1 border rounded text-xs text-gray-500" placeholder="Tugas Utama" rows="2" value={p.jobdesk || ""} onChange={(e) => {
                        const updated = tempStruktur.map((item, i) => i === idx ? { ...item, jobdesk: e.target.value } : item);
                        setTempStruktur(updated);
                      }} />
                      <button 
                        type="button" 
                        onClick={() => setTempStruktur(tempStruktur.filter((_, i) => i !== idx))}
                        className="text-[10px] text-red-600 hover:underline mt-1 block"
                      >
                        Hapus Anggota
                      </button>
                    </>
                  ) : (
                    <>
                      <h4 className="font-bold text-gray-900 text-base">{p.nama}</h4>
                      <p className="text-xs font-semibold text-indigo-600 uppercase">{p.jabatan}</p>
                      <p className="text-xs text-gray-500 leading-relaxed pt-1">{p.jobdesk}</p>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. GEOGRAFIS SECTION */}
        <section className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 border-b pb-2">
            <h2 className="text-2xl font-bold text-gray-900">4. Geografis & Peta</h2>
            {admin && (
              <div className="flex gap-2">
                {editSections.geografis ? (
                  <>
                    <button onClick={() => handleToggleEdit('geografis')} className="px-3 py-1.5 bg-gray-200 text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-300">Batal</button>
                    <button onClick={() => saveSection('geografis')} className="px-3 py-1.5 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700">Simpan</button>
                  </>
                ) : (
                  <button onClick={() => handleToggleEdit('geografis')} className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700">✏️ Edit Geografis</button>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1
lg:grid-cols-3 gap-8">
            <div className="space-y-2">
              <h3 className="font-semibold text-gray-900 mb-2">Batas Wilayah</h3>
              {['utara', 'selatan', 'barat', 'timur'].map((arah) => (
                <div key={arah} className="flex justify-between items-center text-sm border-b pb-1">
                  <span className="capitalize text-gray-400 text-xs font-medium">{arah}</span>
                  {editSections.geografis ? (
                    <input className="border p-1 rounded text-xs text-right w-1/2 bg-gray-50" value={tempGeografis?.batas?.[arah] || ""} onChange={(e) => {
                      setTempGeografis({
                        ...tempGeografis,
                        batas: { ...(tempGeografis?.batas || {}), [arah]: e.target.value }
                      });
                    }} />
                  ) : (
                    <span className="font-medium text-gray-700">{profil?.geografis?.batas?.[arah] || "-"}</span>
                  )}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex flex-col justify-center">
                <span className="text-xs text-gray-400 font-bold block">Luas Wilayah</span>
                {editSections.geografis ? (
                  <div className="flex items-center gap-1 mt-1 justify-center">
                    <input className="border p-1 rounded text-xs w-2/3 text-center bg-white" value={tempGeografis?.luas || ''} onChange={(e) => setTempGeografis({ ...tempGeografis, luas: e.target.value })} />
                    <span className="text-xs font-bold">km²</span>
                  </div>
                ) : (
                  <span className="text-lg font-bold text-gray-800">{profil?.geografis?.luas || "-"} km²</span>
                )}
              </div>

              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex flex-col justify-center">
                <span className="text-xs text-gray-400 font-bold block">Ketinggian</span>
                {editSections.geografis ? (
                  <div className="flex items-center gap-1 mt-1 justify-center">
                    <input className="border p-1 rounded text-xs w-2/3 text-center bg-white" value={tempGeografis?.mdpl || ''} onChange={(e) => setTempGeografis({ ...tempGeografis, mdpl: e.target.value })} />
                    <span className="text-xs font-bold">mdpl</span>
                  </div>
                ) : (
                  <span className="text-lg font-bold text-gray-800">{profil?.geografis?.mdpl || "-"} mdpl</span>
                )}
              </div>

              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 col-span-2 flex flex-col justify-center">
                <span className="text-xs text-gray-400 font-bold block">Curah Hujan</span>
                {editSections.geografis ? (
                  <div className="flex items-center gap-1 mt-1 justify-center">
                    <input className="border p-1 rounded text-xs w-1/2 text-center bg-white" placeholder="Contoh: 2000" value={tempGeografis?.hujan || ''} onChange={(e) => setTempGeografis({ ...tempGeografis, hujan: e.target.value })} />
                    <span className="text-xs font-bold">mm/tahun</span>
                  </div>
                ) : (
                  <span className="text-sm font-semibold text-gray-800">{profil?.geografis?.hujan || "-"} mm/tahun</span>
                )}
              </div>

              <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100 col-span-2 flex flex-col justify-center">
                <span className="text-xs text-indigo-500 font-bold block">Distribusi Lahan (%)</span>
                {editSections.geografis ? (
                  <div className="flex justify-center gap-4 mt-2">
                    <label className="text-[11px] flex items-center gap-1">Tani:
                      <input className="border p-1 rounded text-xs w-12 text-center bg-white" value={tempGeografis?.tani || ''} onChange={(e) => setTempGeografis({ ...tempGeografis, tani: e.target.value })} />%
                    </label>
                    <label className="text-[11px] flex items-center gap-1">Mukim:
                      <input className="border p-1 rounded text-xs w-12 text-center bg-white" value={tempGeografis?.mukim || ''} onChange={(e) => setTempGeografis({ ...tempGeografis, mukim: e.target.value })} />%
                    </label>
                  </div>
                ) : (
                  <span className="text-sm font-semibold text-indigo-900">
                    {profil?.geografis?.tani || "0"}% Pertanian | {profil?.geografis?.mukim || "0"}% Pemukiman
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-between">
              {editSections.geografis ? (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-gray-500 block">Link Iframe Peta Google Maps:</span>
                  <textarea 
                    className="w-full p-2 border rounded-lg text-xs bg-gray-50" 
                    rows="4" 
                    placeholder="Tempel seluruh kode iframe atau URL src di sini..." 
                    value={tempGeografis?.petaUrl || ''} 
                    onChange={(e) => {
                      let val = e.target.value;
                      if (val.includes("<iframe")) {
                        const match = val.match(/src="([^"]+)"/);
                        if (match && match[1]) val = match[1];
                      }
                      setTempGeografis({ ...tempGeografis, petaUrl: val });
                    }} 
                  />
                </div>
              ) : (
                <div className="w-full h-52 sm:h-60 bg-gray-100 rounded-xl overflow-hidden border relative group">
                  {profil?.geografis?.petaUrl ? (
                    <>
                      <iframe 
                        src={profil.geografis.petaUrl} 
                        className="w-full h-full pointer-events-none" 
                        title="Peta Desa" 
                        style={{ border: 0 }} 
                        allowFullScreen="" 
                        loading="lazy"
                      ></iframe>
                      <a 
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profil?.geografis?.petaUrl)}`} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="absolute inset-0 bg-transparent flex items-end justify-end p-2 cursor-pointer"
                      >
                        <span className="bg-white/90 hover:bg-white text-indigo-600 text-[10px] font-bold px-2 py-1 rounded-md shadow backdrop-blur-sm transition">
                          Buka Google Maps ↗
                        </span>
                      </a>
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">Peta belum di-input</div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 5. DEMOGRAFI SECTION */}
       {/* 5. DEMOGRAFI SECTION */}
        <section className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 border-b pb-2">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">5. Demografi</h2>
              <p className="text-xs text-gray-500 mt-1">Data jenis kelamin & kelompok usia dihitung otomatis dari Data Penduduk.</p>
            </div>
            {admin && (
              <div className="flex gap-2">
                {editSections.demografi ? (
                  <>
                    <button onClick={() => handleToggleEdit('demografi')} className="px-3 py-1.5 bg-gray-200 text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-300">Batal</button>
                    <button onClick={() => saveSection('demografi')} className="px-3 py-1.5 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700">Simpan</button>
                  </>
                ) : (
                  <button onClick={() => handleToggleEdit('demografi')} className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700">✏️ Edit KK</button>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 grid-cols-1
sm:grid-cols-2
lg:grid-cols-3 gap-6">
            {/* KK (Manual Input) */}
            <div className="p-4 bg-slate-50 border rounded-xl text-center flex flex-col justify-center items-center">
              <span className="text-xs font-bold text-slate-400 uppercase block">Total Kepala Keluarga</span>
              {editSections.demografi ? (
                <input className="border p-1.5 rounded text-sm text-center font-bold bg-white mt-2 w-28" value={tempDemografi?.kk || ''} onChange={(e) => setTempDemografi({ ...tempDemografi, kk: e.target.value })} />
              ) : (
                <span className="text-3xl font-black text-slate-800 mt-2 block">{profil?.demografi?.kk || "0"} KK</span>
              )}
            </div>

            {/* Jenis Kelamin (Otomatis dari Penduduk) */}
            <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl flex flex-col justify-center">
              <span className="text-xs font-bold text-indigo-500 uppercase block text-center mb-2">Rasio Kelamin (Otomatis)</span>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span>Laki-laki ♂️:</span>
                  <span className="font-bold">{profil?.demografi?.pria || "0"} Jiwa</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Perempuan ♀️:</span>
                  <span className="font-bold">{profil?.demografi?.wanita || "0"} Jiwa</span>
                </div>
              </div>
            </div>

            {/* Kelompok Usia (Otomatis dari Penduduk) */}
            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex flex-col justify-center">
              <span className="text-xs font-bold text-emerald-600 uppercase block text-center mb-2">Kelompok Usia (Otomatis)</span>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between items-center">
                  <span>Anak-anak (&lt;17 Thn):</span>
                  <span className="font-bold">{profil?.demografi?.anak || "0"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Produktif (17-59 Thn):</span>
                  <span className="font-bold">{profil?.demografi?.produktif || "0"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Lansia (&ge;60 Thn):</span>
                  <span className="font-bold">{profil?.demografi?.lansia || "0"}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

      </div>
    </main>
  </div>
  );
}