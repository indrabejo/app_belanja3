'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from '@/components/ui/table'
import { Calendar, Download, Filter, Search, FileText, Calculator, Printer } from 'lucide-react'
import Layout from '@/components/layout'
import { useAuth } from '@/contexts/AuthContext'

interface BukuPajakItem {
  id: string
  nomorDokumen: string
  tanggal: string
  jenisPajak: string
  dasarPengenaan: number
  tarifPajak: number
  jumlahPajak: number
  pihakKetiga: string
  status: string
  createdAt: string
}

export default function BukuPajak() {
  const { user, isLoading } = useAuth()
  const [data, setData] = useState<BukuPajakItem[]>([])
  const [filteredData, setFilteredData] = useState<BukuPajakItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterJenisPajak, setFilterJenisPajak] = useState('all')
  const [dateRange, setDateRange] = useState({ start: '', end: '' })

  useEffect(() => {
    if (!isLoading && user) {
      loadData()
    }
  }, [isLoading, user])

  useEffect(() => {
    filterData()
  }, [data, searchTerm, filterJenisPajak, dateRange])

  const loadData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/laporan/buku-pajak')
      if (response.ok) {
        const result = await response.json()
        setData(result.data || [])
      } else {
        // Mock data untuk development
        const mockData: BukuPajakItem[] = [
          {
            id: '1',
            nomorDokumen: 'ORD-2024-001',
            tanggal: '2024-01-15',
            jenisPajak: 'PPH 23',
            dasarPengenaan: 5000000,
            tarifPajak: 2,
            jumlahPajak: 100000,
            pihakKetiga: 'CV. Karya Mandiri',
            status: 'Dipotong',
            createdAt: '2024-01-15T10:00:00Z'
          }
        ]
        setData(mockData)
      }
    } catch (error) {
      console.error('Error loading buku pajak data:', error)
      setData([])
    } finally {
      setLoading(false)
    }
  }

  const filterData = () => {
    let filtered = [...data]

    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.nomorDokumen.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.pihakKetiga.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (filterJenisPajak !== 'all') {
      filtered = filtered.filter(item => item.jenisPajak === filterJenisPajak)
    }

    if (dateRange.start) {
      filtered = filtered.filter(item => item.tanggal >= dateRange.start)
    }
    if (dateRange.end) {
      filtered = filtered.filter(item => item.tanggal <= dateRange.end)
    }

    setFilteredData(filtered)
  }

  const totalDasarPengenaan = filteredData.reduce((sum, item) => sum + item.dasarPengenaan, 0)
  const totalJumlahPajak = filteredData.reduce((sum, item) => sum + item.jumlahPajak, 0)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const handlePrintBukuPajak = () => {
    const printUrl = '/laporan/buku-pajak/print'
    window.open(printUrl, '_blank')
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
            <h1 className="text-2xl font-bold text-gray-900">Buku Pajak</h1>
            <p className="text-gray-600">Pencatatan dan pelaporan pajak pengeluaran kas</p>
          </div>
          <Button onClick={handlePrintBukuPajak}>
            <Printer className="mr-2 h-4 w-4" />
            Print
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Total Dasar Pengenaan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {formatCurrency(totalDasarPengenaan)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Total Pajak Dipotong
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(totalJumlahPajak)}
              </div>
            </CardContent>
          </Card>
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
                <Label htmlFor="jenis-pajak">Jenis Pajak</Label>
                <Select value={filterJenisPajak} onValueChange={setFilterJenisPajak}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jenis pajak" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua</SelectItem>
                    <SelectItem value="PPH 23">PPH 23</SelectItem>
                    <SelectItem value="PPH 21">PPH 21</SelectItem>
                    <SelectItem value="PPN">PPN</SelectItem>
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
              Data Buku Pajak
            </CardTitle>
            <CardDescription>
              Menampilkan {filteredData.length} transaksi pajak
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
                      <TableHead>Jenis Pajak</TableHead>
                      <TableHead>Dasar Pengenaan</TableHead>
                      <TableHead>Tarif (%)</TableHead>
                      <TableHead>Jumlah Pajak</TableHead>
                      <TableHead>Pihak Ketiga</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredData.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                          Tidak ada data pajak
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredData.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.nomorDokumen}</TableCell>
                          <TableCell>{item.tanggal}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{item.jenisPajak}</Badge>
                          </TableCell>
                          <TableCell>{formatCurrency(item.dasarPengenaan)}</TableCell>
                          <TableCell>{item.tarifPajak}%</TableCell>
                          <TableCell className="font-semibold text-green-600">
                            {formatCurrency(item.jumlahPajak)}
                          </TableCell>
                          <TableCell>{item.pihakKetiga}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{item.status}</Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell colSpan={3} className="font-semibold">Total</TableCell>
                      <TableCell className="font-semibold">
                        {formatCurrency(totalDasarPengenaan)}
                      </TableCell>
                      <TableCell>-</TableCell>
                      <TableCell className="font-semibold text-green-600">
                        {formatCurrency(totalJumlahPajak)}
                      </TableCell>
                      <TableCell colSpan={2}></TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}