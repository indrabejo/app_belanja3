'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Search, Download, Eye } from 'lucide-react'

interface PajakRecord {
  id: string
  orderId: string
  jenisPajak: string
  persentase: number
  nilaiSebelumPajak: number
  nilaiPajak: number
  nilaiSetelahPajak: number
  tanggal: string
  keterangan?: string
  createdAt: string
  order: {
    id: string
    nomorOrder: string
    tanggal: string
    pihakKetiga?: {
      namaPerusahaan: string
    }
    programKegiatan?: {
      namaKegiatan: string
    }
    opd?: {
      nama: string
    }
  }
}

export default function PajakPage() {
  const [pajakRecords, setPajakRecords] = useState<PajakRecord[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadPajakRecords()
  }, [])

  const loadPajakRecords = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/pajak')
      if (response.ok) {
        const data = await response.json()
        setPajakRecords(data)
      } else {
        setError('Failed to load pajak records')
      }
    } catch (error) {
      console.error('Error loading pajak records:', error)
      setError('Error loading pajak records')
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const filteredRecords = pajakRecords.filter(record =>
    record.order.nomorOrder.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.jenisPajak.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.order.pihakKetiga?.namaPerusahaan.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.order.programKegiatan?.namaKegiatan.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getTotalPph = () => {
    return pajakRecords
      .filter(r => r.jenisPajak === 'PPH')
      .reduce((sum, record) => sum + record.nilaiPajak, 0)
  }

  const getTotalPpn = () => {
    return pajakRecords
      .filter(r => r.jenisPajak === 'PPN')
      .reduce((sum, record) => sum + record.nilaiPajak, 0)
  }

  const getTotalPajak = () => {
    return pajakRecords.reduce((sum, record) => sum + record.nilaiPajak, 0)
  }

  const exportToCSV = () => {
    const headers = [
      'Tanggal',
      'Nomor Order',
      'Pihak Ketiga',
      'Jenis Pajak',
      'Persentase',
      'Nilai Sebelum Pajak',
      'Nilai Pajak',
      'Nilai Setelah Pajak',
      'Keterangan'
    ]

    const csvData = filteredRecords.map(record => [
      formatDate(record.tanggal),
      record.order.nomorOrder,
      record.order.pihakKetiga?.namaPerusahaan || '',
      record.jenisPajak,
      `${record.persentase}%`,
      formatCurrency(record.nilaiSebelumPajak),
      formatCurrency(record.nilaiPajak),
      formatCurrency(record.nilaiSetelahPajak),
      record.keterangan || ''
    ])

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `buku_pajak_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">{error}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Buku Pajak</h1>
          <p className="text-muted-foreground">Kelola dan pantau semua catatan pajak</p>
        </div>
        <Button onClick={exportToCSV} className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total PPH</CardTitle>
            <Badge variant="secondary">PPH</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(getTotalPph())}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total PPN</CardTitle>
            <Badge variant="secondary">PPN</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(getTotalPpn())}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Semua Pajak</CardTitle>
            <Badge variant="default">TOTAL</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(getTotalPajak())}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Jumlah Transaksi</CardTitle>
            <Badge variant="outline">COUNT</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {filteredRecords.length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Pencarian</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari berdasarkan nomor order, pihak ketiga, atau jenis pajak..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Pajak Records Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Catatan Pajak</CardTitle>
          <CardDescription>
            Menampilkan {filteredRecords.length} dari {pajakRecords.length} catatan pajak
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal</TableHead>
                <TableHead>Nomor Order</TableHead>
                <TableHead>Pihak Ketiga</TableHead>
                <TableHead>Jenis Pajak</TableHead>
                <TableHead>Persentase</TableHead>
                <TableHead>Nilai Sebelum Pajak</TableHead>
                <TableHead>Nilai Pajak</TableHead>
                <TableHead>Nilai Setelah Pajak</TableHead>
                <TableHead>Keterangan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>{formatDate(record.tanggal)}</TableCell>
                  <TableCell className="font-medium">{record.order.nomorOrder}</TableCell>
                  <TableCell>{record.order.pihakKetiga?.namaPerusahaan || '-'}</TableCell>
                  <TableCell>
                    <Badge variant={record.jenisPajak === 'PPH' ? 'destructive' : 'default'}>
                      {record.jenisPajak}
                    </Badge>
                  </TableCell>
                  <TableCell>{record.persentase}%</TableCell>
                  <TableCell>{formatCurrency(record.nilaiSebelumPajak)}</TableCell>
                  <TableCell className="font-semibold">
                    {formatCurrency(record.nilaiPajak)}
                  </TableCell>
                  <TableCell>{formatCurrency(record.nilaiSetelahPajak)}</TableCell>
                  <TableCell className="max-w-xs truncate">
                    {record.keterangan || '-'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
          {filteredRecords.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              Tidak ada catatan pajak yang ditemukan
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}