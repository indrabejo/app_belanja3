'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Calendar, Download, Filter, Search, FileText, Eye, Printer } from 'lucide-react'
import Layout from '@/components/layout'
import { useAuth } from '@/contexts/AuthContext'

interface KartuKendaliItem {
  id: string
  nomorDokumen: string
  tanggal: string
  jenisDokumen: string
  uraian: string
  jumlah: number
  pihakKetiga: string
  status: string
  createdAt: string
}

export default function KartuKendali() {
  const { user, isLoading } = useAuth()
  const [data, setData] = useState<KartuKendaliItem[]>([])
  const [filteredData, setFilteredData] = useState<KartuKendaliItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterJenis, setFilterJenis] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [dateRange, setDateRange] = useState({ start: '', end: '' })

  useEffect(() => {
    if (!isLoading && user) {
      loadData()
    }
  }, [isLoading, user])

  useEffect(() => {
    filterData()
  }, [data, searchTerm, filterJenis, filterStatus, dateRange])

  const loadData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/laporan/kartu-kendali')
      if (response.ok) {
        const result = await response.json()
        setData(result.data || [])
      } else {
        // Mock data untuk development
        const mockData: KartuKendaliItem[] = [
          {
            id: '1',
            nomorDokumen: 'ORD-2024-001',
            tanggal: '2024-01-15',
            jenisDokumen: 'Order',
            uraian: 'Pengadaan ATK Kantor',
            jumlah: 5000000,
            pihakKetiga: 'CV. Karya Mandiri',
            status: 'Selesai',
            createdAt: '2024-01-15T10:00:00Z'
          },
          {
            id: '2',
            nomorDokumen: 'BASTB-2024-002',
            tanggal: '2024-01-20',
            jenisDokumen: 'BASTB',
            uraian: 'Serah Terima Barang ATK',
            jumlah: 5000000,
            pihakKetiga: 'CV. Karya Mandiri',
            status: 'Selesai',
            createdAt: '2024-01-20T14:30:00Z'
          },
          {
            id: '3',
            nomorDokumen: 'SPBy-2024-003',
            tanggal: '2024-01-25',
            jenisDokumen: 'SPBy',
            uraian: 'Pembayaran ATK Kantor',
            jumlah: 5000000,
            pihakKetiga: 'CV. Karya Mandiri',
            status: 'Proses',
            createdAt: '2024-01-25T09:15:00Z'
          }
        ]
        setData(mockData)
      }
    } catch (error) {
      console.error('Error loading kartu kendali data:', error)
      // Mock data sebagai fallback
      const mockData: KartuKendaliItem[] = [
        {
          id: '1',
          nomorDokumen: 'ORD-2024-001',
          tanggal: '2024-01-15',
          jenisDokumen: 'Order',
          uraian: 'Pengadaan ATK Kantor',
          jumlah: 5000000,
          pihakKetiga: 'CV. Karya Mandiri',
          status: 'Selesai',
          createdAt: '2024-01-15T10:00:00Z'
        }
      ]
      setData(mockData)
    } finally {
      setLoading(false)
    }
  }

  const filterData = () => {
    let filtered = [...data]

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.nomorDokumen.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.uraian.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.pihakKetiga.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filter by jenis dokumen
    if (filterJenis !== 'all') {
      filtered = filtered.filter(item => item.jenisDokumen === filterJenis)
    }

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(item => item.status === filterStatus)
    }

    // Filter by date range
    if (dateRange.start) {
      filtered = filtered.filter(item => item.tanggal >= dateRange.start)
    }
    if (dateRange.end) {
      filtered = filtered.filter(item => item.tanggal <= dateRange.end)
    }

    setFilteredData(filtered)
  }

  const handleExport = () => {
    // Export functionality
    const csvContent = [
      ['Nomor Dokumen', 'Tanggal', 'Jenis Dokumen', 'Uraian', 'Jumlah', 'Pihak Ketiga', 'Status'],
      ...filteredData.map(item => [
        item.nomorDokumen,
        item.tanggal,
        item.jenisDokumen,
        item.uraian,
        item.jumlah.toString(),
        item.pihakKetiga,
        item.status
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kartu-kendali-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const handlePrintKartuKendali = () => {
    const printUrl = '/laporan/kartu-kendali/print'
    window.open(printUrl, '_blank')
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'selesai':
        return 'bg-green-100 text-green-800'
      case 'proses':
        return 'bg-yellow-100 text-yellow-800'
      case 'pending':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <Layout>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Kartu Kendali</h1>
            <p className="text-gray-600">Monitoring dan pelacakan semua dokumen pengeluaran kas</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handlePrintKartuKendali} className="flex items-center gap-2">
              <Printer className="h-4 w-4" />
              Print
            </Button>
            <Button onClick={handleExport} className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Filter Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filter Data
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <Label htmlFor="search">Pencarian</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="search"
                    placeholder="Cari dokumen..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="jenis">Jenis Dokumen</Label>
                <Select value={filterJenis} onValueChange={setFilterJenis}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jenis" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua</SelectItem>
                    <SelectItem value="Order">Order</SelectItem>
                    <SelectItem value="BASTB">BASTB</SelectItem>
                    <SelectItem value="SPBy">SPBy</SelectItem>
                    <SelectItem value="Kuitansi">Kuitansi</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua</SelectItem>
                    <SelectItem value="Selesai">Selesai</SelectItem>
                    <SelectItem value="Proses">Proses</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="start-date">Tanggal Mulai</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="end-date">Tanggal Selesai</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Data Kartu Kendali
            </CardTitle>
            <CardDescription>
              Menampilkan {filteredData.length} dari {data.length} dokumen
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nomor Dokumen</TableHead>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Jenis Dokumen</TableHead>
                      <TableHead>Uraian</TableHead>
                      <TableHead>Jumlah</TableHead>
                      <TableHead>Pihak Ketiga</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredData.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                          Tidak ada data yang ditemukan
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredData.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.nomorDokumen}</TableCell>
                          <TableCell>{item.tanggal}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{item.jenisDokumen}</Badge>
                          </TableCell>
                          <TableCell className="max-w-xs truncate">{item.uraian}</TableCell>
                          <TableCell>{formatCurrency(item.jumlah)}</TableCell>
                          <TableCell>{item.pihakKetiga}</TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(item.status)}>
                              {item.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}