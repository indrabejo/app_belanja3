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

interface RegisterKuitansiItem {
  id: string
  nomorKuitansi: string
  tanggal: string
  spbyNomor: string
  uraian: string
  jumlah: number
  pihakKetiga: string
  status: string
  createdAt: string
}

export default function RegisterKuitansi() {
  const { user, isLoading } = useAuth()
  const [data, setData] = useState<RegisterKuitansiItem[]>([])
  const [filteredData, setFilteredData] = useState<RegisterKuitansiItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [dateRange, setDateRange] = useState({ start: '', end: '' })

  useEffect(() => {
    if (!isLoading && user) {
      loadData()
    }
  }, [isLoading, user])

  useEffect(() => {
    filterData()
  }, [data, searchTerm, filterStatus, dateRange])

  const loadData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/laporan/register-kuitansi')
      if (response.ok) {
        const result = await response.json()
        setData(result.data || [])
      } else {
        // Mock data untuk development
        const mockData: RegisterKuitansiItem[] = [
          {
            id: '1',
            nomorKuitansi: 'KWT-2024-001',
            tanggal: '2024-01-15',
            spbyNomor: 'SPBy-2024-001',
            uraian: 'Pembayaran ATK Kantor',
            jumlah: 5000000,
            pihakKetiga: 'CV. Karya Mandiri',
            status: 'Selesai',
            createdAt: '2024-01-15T10:00:00Z'
          }
        ]
        setData(mockData)
      }
    } catch (error) {
      console.error('Error loading register kuitansi data:', error)
      setData([])
    } finally {
      setLoading(false)
    }
  }

  const filterData = () => {
    let filtered = [...data]

    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.nomorKuitansi.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.uraian.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.pihakKetiga.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(item => item.status === filterStatus)
    }

    if (dateRange.start) {
      filtered = filtered.filter(item => item.tanggal >= dateRange.start)
    }
    if (dateRange.end) {
      filtered = filtered.filter(item => item.tanggal <= dateRange.end)
    }

    setFilteredData(filtered)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const handlePrintRegister = () => {
    const printUrl = '/laporan/register-kuitansi/print'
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
            <h1 className="text-2xl font-bold text-gray-900">Register Kuitansi</h1>
            <p className="text-gray-600">Daftar semua kuitansi yang telah dibuat</p>
          </div>
          <Button onClick={handlePrintRegister}>
            <Printer className="mr-2 h-4 w-4" />
            Print
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Data Register Kuitansi</CardTitle>
            <CardDescription>
              Menampilkan {filteredData.length} kuitansi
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
                      <TableHead>Nomor Kuitansi</TableHead>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>SPBy</TableHead>
                      <TableHead>Uraian</TableHead>
                      <TableHead>Jumlah</TableHead>
                      <TableHead>Pihak Ketiga</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredData.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                          Tidak ada data kuitansi
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredData.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.nomorKuitansi}</TableCell>
                          <TableCell>{item.tanggal}</TableCell>
                          <TableCell>{item.spbyNomor}</TableCell>
                          <TableCell>{item.uraian}</TableCell>
                          <TableCell>{formatCurrency(item.jumlah)}</TableCell>
                          <TableCell>{item.pihakKetiga}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{item.status}</Badge>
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