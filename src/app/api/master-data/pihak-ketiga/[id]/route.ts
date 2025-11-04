import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const pihakKetiga = await db.pihakKetiga.findUnique({
      where: { id },
      include: {
        rekeningBanks: true
      }
    })

    if (!pihakKetiga) {
      return NextResponse.json(
        { error: 'Pihak Ketiga not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(pihakKetiga)
  } catch (error) {
    console.error('Error fetching pihak ketiga:', error)
    return NextResponse.json(
      { error: 'Failed to fetch pihak ketiga' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, type, npwp, address, phone, email, contactPerson, jabatanPimpinan, bankName, bankAccount, status } = body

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

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    if (!id) {
      return NextResponse.json(
        { error: 'Pihak Ketiga ID is required' },
        { status: 400 }
      )
    }

    // Check if there are related records
    const [relatedOrders, relatedSuratTagihans, relatedSpbys, relatedKuitansis] = await Promise.all([
      db.order.findMany({ where: { pihakKetigaId: id } }),
      db.suratTagihan.findMany({ where: { pihakKetigaId: id } }),
      db.spby.findMany({ where: { pihakBayarId: id } }),
      db.kuitansi.findMany({ where: { pihakKetigaId: id } })
    ])

    if (relatedOrders.length > 0 || relatedSuratTagihans.length > 0 || relatedSpbys.length > 0 || relatedKuitansis.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete pihak ketiga with existing related records' },
        { status: 400 }
      )
    }

    await db.pihakKetiga.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Pihak Ketiga deleted successfully' })
  } catch (error) {
    console.error('Error deleting pihak ketiga:', error)
    return NextResponse.json(
      { error: 'Failed to delete pihak ketiga' },
      { status: 500 }
    )
  }
}