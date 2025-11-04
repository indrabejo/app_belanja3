import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { join } from 'path'
import { stat } from 'fs/promises'

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    const path = params.path.join('/')
    
    // Security check - only allow specific directories
    if (!path.startsWith('kuitansi/')) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      )
    }

    const filePath = join(process.cwd(), 'uploads', path)
    
    try {
      // Check if file exists
      const fileStats = await stat(filePath)
      
      if (!fileStats.isFile()) {
        return NextResponse.json(
          { error: 'File not found' },
          { status: 404 }
        )
      }

      // Read file
      const fileBuffer = await readFile(filePath)

      // Determine content type based on file extension
      const fileExtension = path.split('.').pop()?.toLowerCase()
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
          'Cache-Control': 'public, max-age=31536000', // Cache for 1 year
        }
      })

    } catch (fileError) {
      console.error('Error reading file:', fileError)
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      )
    }

  } catch (error) {
    console.error('Error serving file:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}