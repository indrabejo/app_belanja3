import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { join } from 'path'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const kuitansiId = params.id

    // Get kuitansi from database
    const kuitansi = await db.kuitansi.findUnique({
      where: { id: kuitansiId }
    })

    if (!kuitansi || !kuitansi.filePath) {
      return NextResponse.json(
        { error: 'File tidak ditemukan' },
        { status: 404 }
      )
    }

    // Construct file path
    const filePath = join(process.cwd(), kuitansi.filePath)

    try {
      // Read file
      const fileBuffer = await readFile(filePath)

      // Determine content type based on file extension
      const fileExtension = kuitansi.filePath.split('.').pop()?.toLowerCase()
      let contentType = 'application/octet-stream'
      
      switch (fileExtension) {
        case 'pdf':
          contentType = 'application/pdf'
          break
        case 'jpg':
        case 'jpeg':
          contentType = 'image/jpeg'
          break
        case 'png':
          contentType = 'image/png'
          break
      }

      // Return file as response
      return new NextResponse(fileBuffer, {
        headers: {
          'Content-Type': contentType,
          'Content-Disposition': `attachment; filename="Kuitansi_${kuitansi.nomorKuitansi}.${fileExtension}"`
        }
      })

    } catch (fileError) {
      console.error('Error reading file:', fileError)
      return NextResponse.json(
        { error: 'File tidak dapat dibaca' },
        { status: 500 }
      )
    }

  } catch (error) {
    console.error('Error downloading file:', error)
    return NextResponse.json(
      { error: 'Gagal mengunduh file' },
      { status: 500 }
    )
  }
}