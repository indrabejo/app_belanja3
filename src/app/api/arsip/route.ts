import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      jenisDokumen,
      dokumenId,
      filePath,
      fileName
    } = body

    // Validate required fields
    if (!jenisDokumen || !dokumenId || !filePath || !fileName) {
      return NextResponse.json(
        { error: 'Semua field wajib diisi' },
        { status: 400 }
      )
    }

    // Check if document already exists in archive
    const existingArchive = await db.arsipDokumen.findFirst({
      where: {
        jenisDokumen: jenisDokumen,
        dokumenId: dokumenId
      }
    })

    if (existingArchive) {
      return NextResponse.json(
        { error: 'Dokumen sudah diarsipkan' },
        { status: 400 }
      )
    }

    // Get file size (this is a simplified approach)
    // In a real application, you might want to check the actual file size
    const fileSize = 0 // Placeholder

    // Create archive record
    const arsip = await db.arsipDokumen.create({
      data: {
        jenisDokumen,
        dokumenId,
        filePath,
        fileName,
        fileSize
      }
    })

    return NextResponse.json({
      message: 'Dokumen berhasil diarsipkan',
      arsip
    })

  } catch (error) {
    console.error('Error archiving document:', error)
    return NextResponse.json(
      { error: 'Gagal mengarsipkan dokumen' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const arsip = await db.arsipDokumen.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(arsip)

  } catch (error) {
    console.error('Error fetching archives:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data arsip' },
      { status: 500 }
    )
  }
}