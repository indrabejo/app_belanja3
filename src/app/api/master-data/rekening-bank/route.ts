import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const pihakKetigaId = searchParams.get('pihakKetigaId')

    const rekeningBanks = await db.rekeningBank.findMany({
      where: pihakKetigaId ? { pihakKetigaId } : undefined,
      include: {
        pihakKetiga: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(rekeningBanks)
  } catch (error) {
    console.error('Error fetching rekening banks:', error)
    return NextResponse.json(
      { error: 'Failed to fetch rekening banks' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { namaRekening, nomorRekening, bank, pihakKetigaId } = body

    const rekeningBank = await db.rekeningBank.create({
      data: {
        namaRekening,
        nomorRekening,
        bank,
        pihakKetigaId
      },
      include: {
        pihakKetiga: true
      }
    })

    return NextResponse.json(rekeningBank, { status: 201 })
  } catch (error) {
    console.error('Error creating rekening bank:', error)
    return NextResponse.json(
      { error: 'Failed to create rekening bank' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, namaRekening, nomorRekening, bank } = body

    const rekeningBank = await db.rekeningBank.update({
      where: { id },
      data: {
        namaRekening,
        nomorRekening,
        bank
      },
      include: {
        pihakKetiga: true
      }
    })

    return NextResponse.json(rekeningBank)
  } catch (error) {
    console.error('Error updating rekening bank:', error)
    return NextResponse.json(
      { error: 'Failed to update rekening bank' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Rekening Bank ID is required' },
        { status: 400 }
      )
    }

    await db.rekeningBank.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Rekening Bank deleted successfully' })
  } catch (error) {
    console.error('Error deleting rekening bank:', error)
    return NextResponse.json(
      { error: 'Failed to delete rekening bank' },
      { status: 500 }
    )
  }
}