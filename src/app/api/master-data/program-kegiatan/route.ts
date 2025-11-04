import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const programKegiatans = await db.programKegiatan.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(programKegiatans)
  } catch (error) {
    console.error('Error fetching program kegiatans:', error)
    return NextResponse.json(
      { error: 'Failed to fetch program kegiatans' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      namaKegiatan, 
      namaRekening, 
      kodeRekening, 
      anggaranInduk, 
      anggaranPerubahan
    } = body

    const programKegiatan = await db.programKegiatan.create({
      data: {
        namaKegiatan,
        namaRekening,
        kodeRekening,
        anggaranInduk: anggaranInduk || 0,
        anggaranPerubahan: anggaranPerubahan || 0
      }
    })

    return NextResponse.json(programKegiatan, { status: 201 })
  } catch (error) {
    console.error('Error creating program kegiatan:', error)
    return NextResponse.json(
      { error: 'Failed to create program kegiatan' },
      { status: 500 }
    )
  }
}