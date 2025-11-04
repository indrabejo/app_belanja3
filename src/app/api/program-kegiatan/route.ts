import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const programKegiatans = await db.programKegiatan.findMany({
      include: {
        opd: {
          select: {
            id: true,
            nama: true
          }
        }
      },
      orderBy: {
        namaKegiatan: 'asc'
      }
    })

    // Transform data for frontend
    const transformedProgramKegiatans = programKegiatans.map(pk => ({
      id: pk.id,
      namaProgram: pk.namaProgram,
      namaKegiatan: pk.namaKegiatan,
      kodeRekening: pk.kodeRekening,
      nomorKodeRekening: pk.nomorKodeRekening,
      nominalAnggaranKasTersedia: pk.nominalAnggaranKasTersedia,
      opdId: pk.opdId,
      opdNama: pk.opd.nama,
      displayText: `${pk.namaKegiatan} - ${pk.opd.nama} (${pk.kodeRekening})`
    }))

    return NextResponse.json(transformedProgramKegiatans)
  } catch (error) {
    console.error('Error fetching program kegiatans:', error)
    return NextResponse.json(
      { error: 'Failed to fetch program kegiatans' },
      { status: 500 }
    )
  }
}