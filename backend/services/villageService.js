const prisma = require('../lib/prisma');

const safeParse = (val, fallback) => {
  if (!val) return fallback;
  try {
    return typeof val === 'string' ? JSON.parse(val) : val;
  } catch (e) {
    return fallback;
  }
};

// Mengubah dari kolom Database (Inggris) ke format yang dibaca Frontend (Indonesia)
const formatProfileResponse = (profile) => ({
  asalUsul: profile?.history || "",
  timeline: safeParse(profile?.timeline, []),
  pemimpin: safeParse(profile?.pemimpin, []),
  visi: profile?.vision || "",
  misi: safeParse(profile?.mission, { pemerintahan: "", pelayanan: "", ekonomi: "", sosial: "" }),
  perangkat: safeParse(profile?.organization, []),
  geografis: safeParse(profile?.geography, {
    batas: { utara: "", selatan: "", barat: "", timur: "" },
    luas: "", mdpl: "", hujan: "", tani: "", mukim: "", petaUrl: ""
  }),
  demografi: safeParse(profile?.demography, { kk: "", pria: "", wanita: "", anak: "", produktif: "", lansia: "" })
});

exports.getProfileData = async () => {
  let profile = await prisma.villageProfile.findFirst();
  if (!profile) {
    profile = await prisma.villageProfile.create({
      data: { history: "", vision: "", mission: "", geography: "", organization: "" }
    });
  }
  return formatProfileResponse(profile);
};

exports.updateProfileData = async (reqOrBody) => {
  console.log("DEBUG REQ TYPE:", reqOrBody.body ? "Express Request Object" : "Raw Body Object");
  console.log("DEBUG REQ.BODY:", reqOrBody.body);
  console.log("DEBUG REQ.FILES:", reqOrBody.files);
  const body = reqOrBody.body ? reqOrBody.body : reqOrBody;
  const files = reqOrBody.files || [];

  let profile = await prisma.villageProfile.findFirst();
  const updateData = {};
  
  if (body.asalUsul !== undefined) updateData.history = body.asalUsul;
  if (body.timeline !== undefined) {
    updateData.timeline = typeof body.timeline === 'object' ? JSON.stringify(body.timeline) : body.timeline;
  }
  if (body.pemimpin !== undefined) {
    updateData.pemimpin = typeof body.pemimpin === 'object' ? JSON.stringify(body.pemimpin) : body.pemimpin;
  }
  if (body.visi !== undefined || body.vision !== undefined) {
    updateData.vision = body.visi || body.vision;
  }
  
  // Sinkronkan ke kolom database 'mission'
  if (body.misi !== undefined) {
    updateData.mission = typeof body.misi === 'object' ? JSON.stringify(body.misi) : body.misi;
  }

  if (body.geografis !== undefined) {
    updateData.geography = typeof body.geografis === 'object' ? JSON.stringify(body.geografis) : body.geografis;
  }
  if (body.demografi !== undefined) {
    updateData.demography = typeof body.demografi === 'object' ? JSON.stringify(body.demografi) : body.demografi;
  }

  // Tangkap payload perangkat desa
  let rawPerangkat = body.perangkatMetadata || body.perangkat;
  if (rawPerangkat !== undefined) {
    let parsedPerangkat = typeof rawPerangkat === 'string' ? JSON.parse(rawPerangkat) : rawPerangkat;

    if (Array.isArray(parsedPerangkat)) {
      parsedPerangkat = parsedPerangkat.map((item, idx) => {
        let fotoFinal = item.foto;
        const targetKey = `fotoPerangkat_${idx}`;
        
        const matchedFile = files.find(f => f.fieldname === targetKey) || (files[targetKey] ? files[targetKey][0] : null);
        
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

    updateData.organization = JSON.stringify(parsedPerangkat);
  }

  if (!profile) {
    profile = await prisma.villageProfile.create({
      data: {
        history: updateData.history || "",
        vision: updateData.vision || "",
        mission: updateData.mission || "", // Sinkron menggunakan updateData.mission
        geography: updateData.geography || "",
        organization: updateData.organization || "",
        timeline: updateData.timeline || null,
        pemimpin: updateData.pemimpin || null,
        demography: updateData.demography || null
      }
    });
  } else {
    profile = await prisma.villageProfile.update({
      where: { id: profile.id },
      data: updateData
    });
  }

  return formatProfileResponse(profile);
};