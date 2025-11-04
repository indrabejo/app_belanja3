import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const pihakKetigas = await db.pihakKetiga.findMany({
      include: {
        rekeningBanks: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(pihakKetigas)
  } catch (error) {
    console.error('Error fetching pihak ketigas:', error)
    return NextResponse.json(
      { error: 'Failed to fetch pihak ketigas' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, type, npwp, address, phone, email, contactPerson, jabatanPimpinan, bankName, bankAccount, status } = body

    // Map frontend fields to database fields
    const pihakKetiga = await db.pihakKetiga.create({
      data: {
        namaPerusahaan: name,
        namaPimpinan: contactPerson,
        jabatanPimpinan: jabatanPimpinan, // Tambah field jabatan
        alamat: address,
        npwp: npwp
      },
      include: {
        rekeningBanks: true
      }
    })

    // If bank info is provided, create bank record
    if (bankName && bankAccount) {
      await db.rekeningBank.create({
        data: {
          namaRekening: contactPerson || name,
          nomorRekening: bankAccount,
          bank: bankName,
          pihakKetigaId: pihakKetiga.id
        }
      })
    }

    return NextResponse.json(pihakKetiga, { status: 201 })
  } catch (error) {
    console.error('Error creating pihak ketiga:', error)
    return NextResponse.json(
      { error: 'Failed to create pihak ketiga' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, name, type, npwp, address, phone, email, contactPerson, jabatanPimpinan, bankName, bankAccount, status } = body

    // Map frontend fields to database fields
    const pihakKetiga = await db.pihakKetiga.update({
      where: { id },
      data: {
        namaPerusahaan: name,
        namaPimpinan: contactPerson,
        jabatanPimpinan: jabatanPimpinan, // Tambah field jabatan
        alamat: address,
        npwp: npwp
      },
      include: {
        rekeningBanks: true
      }
    })

    // Update or create bank record if provided
    if (bankName && bankAccount) {
      const existingBank = await db.rekeningBank.findFirst({
        where: { pihakKetigaId: id }
      })

      if (existingBank) {
        await db.rekeningBank.update({
          where: { id: existingBank.id },
          data: {
            namaRekening: contactPerson || name,
            nomorRekening: bankAccount,
            bank: bankName
          }
        })
      } else {
        await db.rekeningBank.create({
          data: {
            namaRekening: contactPerson || name,
            nomorRekening: bankAccount,
            bank: bankName,
            pihakKetigaId: id
          }
        })
      }
    }

    return NextResponse.json(pihakKetiga)
  } catch (error) {
    console.error('Error updating pihak ketiga:', error)
    return NextResponse.json(
      { error: 'Failed to update pihak ketiga' },
      { status: 500 }
    )
  }
}

