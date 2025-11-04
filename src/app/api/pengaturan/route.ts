import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    // In a real implementation, you would fetch from a settings table
    // For now, return default settings
    const defaultSettings = {
      umum: {
        namaInstansi: 'OPD BAKUDA Provinsi Kepulauan Bangka Belitung',
        alamatInstansi: 'Jl. Jenderal Sudirman No. 1, Pangkalpinang',
        teleponInstansi: '(0717) 421123',
        emailInstansi: 'info@bakuda.babelprov.go.id',
        websiteInstansi: 'https://bakuda.babelprov.go.id',
        logoInstansi: ''
      },
      notifikasi: {
        emailNotifikasi: true,
        smsNotifikasi: false,
        notifikasiOrder: true,
        notifikasiPembayaran: true,
        notifikasiDeadline: true
      },
      keamanan: {
        passwordMinLength: 8,
        sessionTimeout: 120,
        maxLoginAttempts: 5,
        twoFactorAuth: false,
        ipWhitelist: ''
      },
      sistem: {
        backupOtomatis: true,
        backupInterval: 'daily',
        maxFileSize: 10,
        dateFormat: 'DD/MM/YYYY',
        timeFormat: '24-hour',
        language: 'id'
      }
    }

    return NextResponse.json({
      success: true,
      data: defaultSettings
    })

  } catch (error) {
    console.error('Error fetching pengaturan:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Gagal mengambil data pengaturan',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { kategori, data } = body
    
    if (!kategori || !data) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Kategori dan data wajib diisi' 
        },
        { status: 400 }
      )
    }

    // In a real implementation, you would save to a settings table
    // For now, just return success
    console.log(`Saving ${kategori} settings:`, data)

    // Simulate saving to database
    // await db.settings.upsert({
    //   where: { kategori },
    //   update: { data: JSON.stringify(data) },
    //   create: { kategori, data: JSON.stringify(data) }
    // })

    return NextResponse.json({
      success: true,
      message: `Pengaturan ${kategori} berhasil disimpan`,
      data: {
        kategori,
        ...data
      }
    })

  } catch (error) {
    console.error('Error saving pengaturan:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Gagal menyimpan pengaturan',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}