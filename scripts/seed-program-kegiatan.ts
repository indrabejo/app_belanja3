import { db } from '../src/lib/db'

async function seedProgramKegiatan() {
  try {
    // Cek apakah sudah ada Pemda
    let pemda = await db.pemda.findFirst()
    if (!pemda) {
      // Buat Pemda dummy jika belum ada
      pemda = await db.pemda.create({
        data: {
          nama: 'Pemerintah Provinsi Kepulauan Bangka Belitung',
          alamat: 'Jl. Jenderal Sudirman No. 1, Pangkalpinang',
          provinsi: 'Kepulauan Bangka Belitung'
        }
      })
    }

    // Cek apakah sudah ada OPD
    let opd = await db.opd.findFirst()
    if (!opd) {
      // Buat OPD dummy jika belum ada
      opd = await db.opd.create({
        data: {
          nama: 'OPD BAKUDA Provinsi Kepulauan Bangka Belitung',
          alamat: 'Jl. Jenderal Sudirman No. 1, Pangkalpinang',
          kepalaNama: 'Dr. Budi Santoso',
          kepalaNip: '197601011998031001',
          pemdaId: pemda.id
        }
      })
    }

    // Cek apakah sudah ada program kegiatan
    const existingProgram = await db.programKegiatan.findFirst()
    if (existingProgram) {
      console.log('Program kegiatan already exists, skipping seeding')
      return
    }

    // Buat program kegiatan contoh
    const programKegiatans = await db.programKegiatan.createMany({
      data: [
        {
          namaProgram: 'Program Penunjang Urusan Pemerintahan Bidang Penataan',
          namaKegiatan: 'Penyediaan Jasa Pelayanan Kantor',
          kodeRekening: '4.01.01.01.01',
          nomorKodeRekening: '4.1.1.01.01.001',
          nominalAnggaranAwal: 500000000,
          anggaranPerubahan: 0,
          nominalAnggaranKasTersedia: 500000000,
          opdId: opd.id
        },
        {
          namaProgram: 'Program Penunjang Urusan Pemerintahan Bidang Penataan',
          namaKegiatan: 'Pengadaan Barang Perlengkapan Kantor',
          kodeRekening: '4.01.01.01.02',
          nomorKodeRekening: '4.1.1.01.02.001',
          nominalAnggaranAwal: 300000000,
          anggaranPerubahan: 50000000,
          nominalAnggaranKasTersedia: 350000000,
          opdId: opd.id
        },
        {
          namaProgram: 'Program Penunjang Urusan Pemerintahan Bidang Penataan',
          namaKegiatan: 'Pemeliharaan Rutin Kendaraan Dinas',
          kodeRekening: '4.01.01.01.03',
          nomorKodeRekening: '4.1.1.01.03.001',
          nominalAnggaranAwal: 200000000,
          anggaranPerubahan: 0,
          nominalAnggaranKasTersedia: 200000000,
          opdId: opd.id
        }
      ]
    })

    console.log(`Created ${programKegiatans.count} program kegiatan`)
  } catch (error) {
    console.error('Error seeding program kegiatan:', error)
  } finally {
    await db.$disconnect()
  }
}

seedProgramKegiatan()