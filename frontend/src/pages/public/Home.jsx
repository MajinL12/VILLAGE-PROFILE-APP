import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import axios from "axios";
// Import icon dari react-icons (Pastikan sudah install: npm install react-icons)
import { FaInstagram, FaTiktok, FaYoutube, FaChevronLeft, FaChevronRight } from "react-icons/fa";

export default function Home() {
  const [stats, setStats] = useState({
    totalPenduduk: 0,
    luasWilayah: "0",
    perangkatDesa: "0"
  });

  // STATE UNTUK KONTAK DARURAT
  const [kontakDarurat, setKontakDarurat] = useState(null);

  // Data UMKM
  const listUmkm = [
    {
      id: 1,
      category: "Hasil Bumi",
      title: "Jagung",
      desc: "Jagung pilihan hasil panen petani lokal dengan cita rasa khas pedesaan yang manis.",
      image: "https://res.cloudinary.com/ukqgqfnn/image/upload/v1785739325/christophe-maertens-v9r31Dxg0X0-unsplash_exurnv.jpg",
      available: true,
    },
    
     {
    id: 2,
    category: "Kerajinan Tangan",
    title: "Data Sedang Dicari",
    desc: "Data potensi kerajinan tangan desa masih dalam proses pendataan dan pencarian.",
    available: false,
  },
  {
    id: 3,
    category: "Kuliner Khas",
    title: "Data Sedang Dicari",
    desc: "Data potensi kuliner khas desa masih dalam proses pendataan dan pencarian.",
    available: false,
  },

  ];

  // Data Wisata (Hanya 2: Wisata Goa dan Wisata Pantai) dengan 3 Foto Masing-masing
  const listWisata = [
    {
      id: 1,
      category: "Wisata Goa",
      title: "Goa Kawiki",
      desc: "Formasi dinding goa yang megah dan atap pepohonan yang menyimpan keindahan alam bawah tanah di Desa Wakeakea.",
      images: [
        "https://res.cloudinary.com/ukqgqfnn/image/upload/v1785582799/WhatsApp_Image_2026-08-01_at_18.53.39_f2aahx.jpg",
        "https://res.cloudinary.com/ukqgqfnn/image/upload/v1785582865/WhatsApp_Image_2026-08-01_at_18.53.40_1_yd5t3m.jpg",
        "https://res.cloudinary.com/ukqgqfnn/image/upload/v1785582866/WhatsApp_Image_2026-08-01_at_18.53.40_juwf6o.jpg"
      ]
    },
    {
      id: 2,
      category: "Wisata Pantai",
      title: "Pantai Komba-komba",
      desc: "Bentangan garis pantai berpasir putih bersih dengan air laut biru jernih.",
      images: [
        "https://res.cloudinary.com/ukqgqfnn/image/upload/v1785582993/WhatsApp_Image_2026-08-01_at_18.53.41_1_nt97vk.jpg",
        "https://res.cloudinary.com/ukqgqfnn/image/upload/v1785582993/WhatsApp_Image_2026-08-01_at_18.53.41_2_vsfjlp.jpg",
        "https://res.cloudinary.com/ukqgqfnn/image/upload/v1785582995/WhatsApp_Image_2026-08-01_at_18.53.41_hsu3af.jpg"
      ]
    }
  ];

  useEffect(() => {
    const fetchHomeData = async () => {
      const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000";

      // 1. Ambil Data Profil (Statistik)
      try {
        const res = await axios.get(`${baseURL}/api/profil`);
        const pendudukCount = res.data?.demografi?.totalPenduduk || 0;

        let luas = "0";
        const geo = res.data?.geografis;
        if (geo) {
          if (typeof geo === 'object' && geo.luas !== undefined && geo.luas !== null) {
            luas = String(geo.luas);
          } else if (typeof geo === 'string') {
            luas = geo;
          }
        }

        const listPerangkat = res.data?.perangkat || res.data?.perangkatDesa || [];
        const jumlahPerangkat = Array.isArray(listPerangkat) ? listPerangkat.length : 0;

        setStats({
          totalPenduduk: pendudukCount,
          luasWilayah: luas,
          perangkatDesa: String(jumlahPerangkat)
        });
      } catch (err) {
        console.error("Gagal memuat statistik beranda:", err);
      }

      // 2. Ambil Data Layanan & Kontak Darurat
      try {
        const resLayanan = await axios.get(`${baseURL}/api/layanan`);
        let listKontak = [];
        const rawData = resLayanan.data;

        if (Array.isArray(rawData)) {
          listKontak = rawData;
        } else if (rawData?.kontak && Array.isArray(rawData.kontak)) {
          listKontak = rawData.kontak;
        } else if (rawData?.data?.kontak && Array.isArray(rawData.data.kontak)) {
          listKontak = rawData.data.kontak;
        } else if (typeof rawData === 'object' && rawData !== null) {
          listKontak = Object.values(rawData).flat().filter(item => typeof item === 'object' && item !== null);
        }
        
        let foundDarurat = listKontak.find(
          (k) => k.isDarurat === true || k.darurat === true || k.status === "darurat"
        );

        if (!foundDarurat && listKontak.length > 0) {
          foundDarurat = listKontak[0];
        }
        
        setKontakDarurat(foundDarurat || null);
      } catch (err) {
        console.error("Gagal memuat data kontak darurat:", err);
      }
    };

    fetchHomeData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 flex flex-col justify-between">
      <div>
        <Navbar />
        
        {/* 1. HERO SECTION */}
        <header className="relative bg-gray-900 min-h-[520px] sm:min-h-[650px] lg:h-[80vh] flex items-center justify-center text-center px-5">
          <div className="absolute inset-0 z-0">
            <img 
              src="https://res.cloudinary.com/ukqgqfnn/image/upload/f_auto,q_auto/WhatsApp_Image_2026-08-01_at_18.57.51_gahbe6" 
              alt="Lanskap Desa" 
              className="w-full h-full object-cover opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 via-gray-900/40 to-transparent"></div>
          </div>

          <div className="relative z-10 max-w-3xl mx-auto space-y-6">
            <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-semibold px-3.5 py-1.5 rounded-full uppercase tracking-widest backdrop-blur-md">
              Website Resmi Pemerintahan Desa
            </span>
            <h1 className="text-2xl sm:text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">
              Selamat Datang di Portal Desa <span className="text-blue-400">Wakea-Kea</span>
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-gray-200 max-w-2xl mx-auto leading-relaxed">
              Akses informasi publik, data kependudukan, berita kegiatan desa, dan layanan administrasi surat-menyurat secara mandiri dan cepat.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row justify-center gap-4">
              <Link
                to="/layanan"
                className="w-full sm:w-auto px-6 py-3 text-base font-bold rounded-xl text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/30 transition-all"
              >
                Ajukan Surat Mandiri &rarr;
              </Link>
              <Link
                to="/profil"
                className="px-7 py-3.5 text-base font-bold rounded-xl text-white bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md transition-all"
              >
                Pelajari Profil Desa
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-16 relative z-20 space-y-20 pb-20">
         
          {/* 2. STATISTIK CEPAT */}
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-5 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="space-y-1 md:border-r last:border-none border-gray-100">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Penduduk</span>
              <h3 className="text-2xl sm:text-3xl sm:text-4xl font-black text-blue-600 mt-1">
                {stats.totalPenduduk.toLocaleString("id-ID")}
              </h3>
              <p className="text-xs text-gray-500">Jiwa Terdaftar</p>
            </div>
            <div className="space-y-1 md:border-r last:border-none border-gray-100">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Luas Wilayah</span>
              <h3 className="text-4xl font-black text-gray-900 mt-1">
                {stats.luasWilayah}
              </h3>
              <p className="text-xs text-gray-500">Kilometer Persegi (km²)</p>
            </div>
            <div className="space-y-1">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Perangkat Desa</span>
              <h3 className="text-4xl font-black text-blue-600 mt-1">
                {stats.perangkatDesa}
              </h3>
              <p className="text-xs text-gray-500">Orang Aktif</p>
            </div>
          </div>

          {/* 3. POTENSI & UMKM UNGGULAN */}
          <section>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 gap-4">
              <div>
                <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block mb-1">Ekonomi Kerakyatan</span>
                <h2 className="text-2xl sm:text-2xl sm:text-3xl font-extrabold text-gray-900">Potensi Ekonomi Desa</h2>
              </div>
              <Link to="/layanan" className="text-sm font-bold text-blue-600 hover:text-blue-700">
                Lihat Layanan Lainnya →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-8">
              {listUmkm.map((item) => (
  <div
    key={item.id}
    className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition"
  >
    {item.available ? (
      <img
        src={item.image}
        alt={item.title}
        className="w-full h-56 sm:h-48 object-cover"
      />
    ) : (
      <div className="w-full h-56 sm:h-48 bg-gray-50 flex flex-col items-center justify-center">
        <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-3">
          <span className="text-3xl">🔍</span>
        </div>

        <p className="text-xs font-semibold text-blue-600">
          Dalam Proses Pendataan
        </p>

        <p className="text-[11px] text-gray-400 mt-1">
          Mohon bersabar...
        </p>
      </div>
    )}

    <div className="p-4 sm:p-6 space-y-2">
      <span className="text-[10px] font-bold bg-blue-50 text-blue-600 px-2.5 py-1 rounded-md uppercase">
        {item.category}
      </span>

      <h3 className="text-lg font-bold text-gray-900">
        {item.title}
      </h3>

      <p className="text-sm text-gray-500 line-clamp-2">
        {item.desc}
      </p>
    </div>
  </div>
))}
            </div>
          </section>

          {/* 4. DESTINASI WISATA (2 Kolom: Wisata Goa & Wisata Pantai) */}
          <section className="bg-blue-900 text-white rounded-3xl p-5 sm:p-8 lg:p-12 shadow-xl">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-bold text-blue-400 uppercase tracking-widest block mb-1">Pariwisata Desa</span>
              <h2 className="text-2xl sm:text-2xl sm:text-3xl font-extrabold tracking-tight">Destinasi Wisata & Spot Menarik</h2>
              <p className="text-gray-300 text-sm mt-2">Jelajahi keindahan goa eksotis dan pantai asri yang dikelola secara mandiri oleh masyarakat desa.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {listWisata.map((wisata) => (
                <WisataCardItem key={wisata.id} wisata={wisata} />
              ))}
            </div>
          </section>

          {/* 5. LAYANAN PINTASAN */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-5 sm:p-8 lg:p-12">
            <div className="max-w-3xl">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block mb-2">Akses Cepat</span>
              <h2 className="text-2xl sm:text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">Layanan Pintasan</h2>
              <p className="mt-2 text-gray-500">Akses cepat menu utama pelayanan warga tanpa harus mencari ke halaman lain.</p>
            </div>
           
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
              <Link to="/layanan" className="group p-4 sm:p-6 bg-gray-50 hover:bg-blue-50/60 rounded-2xl border border-gray-100 hover:border-blue-200 transition-all flex flex-col justify-between">
                <div>
                  <div className="text-blue-600 font-bold text-lg group-hover:translate-x-1 transition-transform flex items-center gap-2">
                    Pengajuan Surat Online &rarr;
                  </div>
                  <p className="mt-3 text-sm text-gray-500 leading-relaxed">Urus SKTM, Domisili, dan surat pengantar mandiri dari rumah.</p>
                </div>
              </Link>

              <Link to="/data-penduduk" className="group p-6 bg-gray-50 hover:bg-blue-50/60 rounded-2xl border border-gray-100 hover:border-blue-200 transition-all flex flex-col justify-between">
                <div>
                  <div className="text-blue-600 font-bold text-lg group-hover:translate-x-1 transition-transform flex items-center gap-2">
                    Cek Data Demografi &rarr;
                  </div>
                  <p className="mt-3 text-sm text-gray-500 leading-relaxed">Lihat transparansi data statistik kependudukan secara real-time.</p>
                </div>
              </Link>

              {/* KOTAK KONTAK DARURAT DINAMIS */}
              <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col justify-between">
                <div>
                  <div className="text-red-600 font-bold text-lg flex items-center gap-2">
                    🚨 Kontak Darurat Desa
                  </div>
                  {kontakDarurat ? (
                    <div className="mt-3 space-y-1">
                      <p className="text-xs font-bold text-gray-800">{kontakDarurat.nama || kontakDarurat.name}</p>
                      <p className="text-[10px] text-indigo-600 uppercase font-extrabold">{kontakDarurat.jabatan}</p>
                      <p className="text-sm text-gray-500 font-medium">
                        No. Telp/WA: <span className="text-gray-900 font-bold font-mono">{kontakDarurat.noHp || kontakDarurat.phone}</span>
                      </p>
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-gray-400 italic">Belum ada kontak darurat yang disetel oleh admin.</p>
                  )}
                </div>
              </div>
            </div>
          </div>

        </main>
      </div>

      {/* FOOTER / WATERMARK KKN */}
      <footer className="bg-gray-900 text-gray-400 py-8 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center space-y-4 text-center">
         
          <div className="flex space-x-4">
            <a href="https://www.instagram.com/kkn_desa_wakea_kea2026?igsh=eW5uM2MwdjAyb25m" target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-gray-800 hover:bg-blue-600 hover:text-white flex items-center justify-center transition">
              <FaInstagram className="text-sm" />
            </a>
           <a href="https://tiktok.com/@kkn_desawakeakea2026" target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-gray-800 hover:bg-blue-600 hover:text-white flex items-center justify-center transition">
              <FaTiktok className="text-sm" />
            </a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-gray-800 hover:bg-blue-600 hover:text-white flex items-center justify-center transition">
              <FaYoutube className="text-sm" />
            </a>
          </div>

          <p className="text-xs sm:text-sm text-gray-400 font-medium">
            This website created by <span className="text-white font-semibold">Mahasiswa KKN 69 Angkatan XIV Universitas Sembilanbelas November Kolaka</span>
          </p>

          <p className="text-[11px] text-gray-600">
            &copy; {new Date().getFullYear()} Pemerintah Desa Wakea-Kea. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

// Sub-Komponen Kotak Wisata dengan Slider Interaktif (Auto-slide, Tap, Panah, & Swipe HP)
function WisataCardItem({ wisata }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchPosition, setTouchPosition] = useState(null);

  // Auto-slide setiap 4 detik
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % wisata.images.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [wisata.images.length]);

  const handleNext = (e) => {
    if (e) e.stopPropagation();
    setCurrentIndex((prevIndex) => (prevIndex + 1) % wisata.images.length);
  };

  const handlePrev = (e) => {
    if (e) e.stopPropagation();
    setCurrentIndex((prevIndex) => (prevIndex === 0 ? wisata.images.length - 1 : prevIndex - 1));
  };

  // Fungsi Swipe di HP
  const handleTouchStart = (e) => {
    const touchDown = e.touches[0].clientX;
    setTouchPosition(touchDown);
  };

  const handleTouchMove = (e) => {
    if (touchPosition === null) return;
    const currentTouch = e.touches[0].clientX;
    const diff = touchPosition - currentTouch;

    if (diff > 5) {
      handleNext();
      setTouchPosition(null);
    } else if (diff < -5) {
      handlePrev();
      setTouchPosition(null);
    }
  };

  const handleTouchEnd = () => {
    setTouchPosition(null);
  };

  return (
    <div 
      className="relative rounded-2xl overflow-hidden h-64 sm:h-72 lg:h-64 sm:h-72 lg:h-80 group shadow-lg select-none bg-blue-950 flex flex-col justify-end"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Gambar Slider */}
      <div className="absolute inset-0 w-full h-full">
        {wisata.images.map((imgUrl, imgIdx) => (
          <img
            key={imgIdx}
            src={imgUrl}
            alt={`${wisata.title} - ${imgIdx + 1}`}
            className={`w-full h-full object-cover absolute inset-0 transition-opacity duration-700 ease-in-out ${
              imgIdx === currentIndex ? "opacity-100 scale-105" : "opacity-0 scale-100"
            }`}
          />
        ))}
      </div>

      {/* Gradient Overlay Gelap */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none"></div>

      {/* Tombol Navigasi Kiri / Kanan */}
      <button
        onClick={handlePrev}
        className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-sm opacity-100 md:opacity-0 group-hover:opacity-100 transition duration-300 z-20"
        aria-label="Foto Sebelumnya"
      >
        <FaChevronLeft className="text-sm" />
      </button>

      <button
        onClick={handleNext}
        className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-sm opacity-100 md:opacity-0 group-hover:opacity-100 transition duration-300 z-20"
        aria-label="Foto Selanjutnya"
      >
        <FaChevronRight className="text-sm" />
      </button>

      {/* Indikator Titik (Dots) */}
      <div className="absolute top-3 right-3 flex space-x-1.5 z-20">
        {wisata.images.map((_, dotIdx) => (
          <button
            key={dotIdx}
            onClick={(e) => {
              e.stopPropagation();
              setCurrentIndex(dotIdx);
            }}
            className={`h-2 rounded-full transition-all duration-300 ${
              dotIdx === currentIndex ? "w-6 bg-blue-400" : "w-2 bg-white/50 hover:bg-white"
            }`}
            aria-label={`Pilih foto ${dotIdx + 1}`}
          />
        ))}
      </div>

      {/* Teks Informasi */}
      <div className="relative z-10 p-6 flex flex-col justify-end pointer-events-none">
        <span className="text-xs font-semibold text-blue-400">{wisata.category}</span>
        <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">{wisata.title}</h3>
        <p className="text-xs text-gray-300 mt-1 line-clamp-2">{wisata.desc}</p>
      </div>
    </div>
  );
}