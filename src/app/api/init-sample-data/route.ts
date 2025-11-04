import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    // Check if data already exists
    const existingPihakKetiga = await db.pihakKetiga.findFirst()
    const existingProgramKegiatan = await db.programKegiatan.findFirst()
    const existingOpd = await db.opd.findFirst()
    const existingPegawai = await db.pegawai.findFirst()

    const results = {
      pihakKetiga: null as any,
      programKegiatan: null as any,
      opd: null as any,
      pegawai: null as any
    }

    // Create sample Pihak Ketiga if none exists
    if (!existingPihakKetiga) {
      results.pihakKetiga = await db.pihakKetiga.create({
        data: {
          namaPerusahaan: 'CV Teknologi Digital',
          namaPimpinan: 'Ahmad Wijaya',
          jabatanPimpinan: 'Direktur',
          alamat: 'Jl. Sudirman No. 123, Pangkalpinang',
          npwp: '12.345.678.9-123.000'
        }
      })
    }

    // Create sample Program Kegiatan if none exists
    if (!existingProgramKegiatan) {
      results.programKegiatan = await db.programKegiatan.create({
        data: {
          namaKegiatan: 'Belanja Modal - Peralatan Kantor',
          namaRekening: 'Belanja Modal Peralatan',
          kodeRekening: '5.1.02.01.001',
          anggaranInduk: 500000000,
          anggaranPerubahan: 550000000
        }
      })
    }

    // Create sample OPD if none exists
    if (!existingOpd) {
      // First create a Pemda if needed
      const existingPemda = await db.pemda.findFirst()
      let pemda = existingPemda
      if (!existingPemda) {
        pemda = await db.pemda.create({
          data: {
            nama: 'Pemerintah Provinsi Kepulauan Bangka Belitung',
            alamat: 'Jl. Jenderal Sudirman No. 1, Pangkalpinang',
            provinsi: 'Kepulauan Bangka Belitung'
          }
        })
      }

      results.opd = await db.opd.create({
        data: {
          nama: 'Dinas Komunikasi dan Informatika',
          alamat: 'Jl. Jenderal Sudirman No. 45, Pangkalpinang',
          kepalaNama: 'Dr. Budi Santoso, S.T., M.T.',
          kepalaNip: '197601011998031001',
          pemdaId: pemda.id
        }
      })
    }

    // Create sample Pegawai if none exists
    if (!existingPegawai) {
      const opd = results.opd || existingOpd
      if (opd) {
        results.pegawai = await db.pegawai.createMany({
          data: [
            {
              nama: 'Andi Pratama',
              nip: '198501012005011001',
              jabatan: 'Pejabat Teknis',
              opdId: opd.id,
              telepon: '0812-3456-7890',
              email: 'andi.pratama@example.com',
              alamat: 'Jl. Merdeka No. 10, Pangkalpinang'
            },
            {
              nama: 'Siti Nurhaliza',
              nip: '199001012015022001',
              jabatan: 'Pengurus Barang',
              opdId: opd.id,
              telepon: '0813-4567-8901',
              email: 'siti.nurhaliza@example.com',
              alamat: 'Jl. Pahlawan No. 15, Pangkalpinang'
            },
            {
              nama: 'Dr. Budi Santoso, S.T., M.T.',
              nip: '197601011998031001',
              jabatan: 'Kepala OPD',
              opdId: opd.id,
              telepon: '0811-2345-6789',
              email: 'kepala.opd@example.com',
              alamat: 'Jl. Sudirman No. 45, Pangkalpinang'
            }
          ]
        })
      }
    }

    return NextResponse.json({
      message: 'Sample data initialized successfully',
      data: results
    })
  } catch (error) {
    console.error('Error initializing sample data:', error)
    return NextResponse.json(
      { error: 'Failed to initialize sample data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}