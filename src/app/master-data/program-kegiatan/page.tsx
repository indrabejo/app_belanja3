'use client'

import { useState, useEffect } from 'react'
import Layout from '@/components/layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye,
  Target,
  DollarSign,
  AlertCircle
} from 'lucide-react'

interface ProgramKegiatan {
  id: string
  namaKegiatan: string
  namaRekening: string
  kodeRekening: string
  anggaranInduk: number
  anggaranPerubahan: number
  createdAt?: string
  updatedAt?: string
}



export default function ProgramKegiatanManagement() {
  const [programList, setProgramList] = useState<ProgramKegiatan[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedProgram, setSelectedProgram] = useState<ProgramKegiatan | null>(null)
  const [formData, setFormData] = useState({
    namaKegiatan: '',
    namaRekening: '',
    kodeRekening: '',
    anggaranInduk: 0,
    anggaranPerubahan: 0
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/master-data/program-kegiatan')
      
      if (response.ok) {
        const data = await response.json()
        setProgramList(data)
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  

  const filteredProgram = programList.filter(program =>
    program.namaKegiatan.toLowerCase().includes(searchTerm.toLowerCase()) ||
    program.namaRekening.toLowerCase().includes(searchTerm.toLowerCase()) ||
    program.kodeRekening.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'completed':
        return 'bg-blue-100 text-blue-800'
      case 'inactive':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-green-100 text-green-800'
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  

  const handleAddProgram = () => {
    setFormData({
      namaKegiatan: '',
      namaRekening: '',
      kodeRekening: '',
      anggaranInduk: 0,
      anggaranPerubahan: 0
    })
    setError('')
    setShowAddModal(true)
  }

  const handleViewProgram = (program: ProgramKegiatan) => {
    setSelectedProgram(program)
    setShowViewModal(true)
  }

  const handleEditProgram = (program: ProgramKegiatan) => {
    setSelectedProgram(program)
    setFormData({
      namaKegiatan: program.namaKegiatan,
      namaRekening: program.namaRekening,
      kodeRekening: program.kodeRekening,
      anggaranInduk: program.anggaranInduk,
      anggaranPerubahan: program.anggaranPerubahan
    })
    setError('')
    setShowEditModal(true)
  }

  const handleDeleteProgram = (program: ProgramKegiatan) => {
    setSelectedProgram(program)
    setShowDeleteModal(true)
  }

  const handleSubmitAdd = async () => {
    if (!formData.namaKegiatan || !formData.namaRekening || !formData.kodeRekening) {
      setError('Kegiatan, nama rekening, dan kode rekening wajib diisi')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const response = await fetch('/api/master-data/program-kegiatan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        await loadData()
        setShowAddModal(false)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Gagal menambah program kegiatan')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat menambah program kegiatan')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmitEdit = async () => {
    if (!selectedProgram || !formData.namaKegiatan || !formData.namaRekening || !formData.kodeRekening) {
      setError('Kegiatan, nama rekening, dan kode rekening wajib diisi')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const response = await fetch(`/api/master-data/program-kegiatan/${selectedProgram.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        await loadData()
        setShowEditModal(false)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Gagal mengubah program kegiatan')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat mengubah program kegiatan')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!selectedProgram) return

    setIsSubmitting(true)

    try {
      const response = await fetch(`/api/master-data/program-kegiatan/${selectedProgram.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await loadData()
        setShowDeleteModal(false)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Gagal menghapus program kegiatan')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat menghapus program kegiatan')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Memuat data program kegiatan...</p>
            </div>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Manajemen Program Kegiatan</h1>
            <p className="text-gray-600">Kelola data program dan kegiatan OPD</p>
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAddProgram}>
            <Plus className="mr-2 h-4 w-4" />
            Tambah Program
          </Button>
        </div>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center space-x-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Cari berdasarkan nama kegiatan, nama rekening, atau kode..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline">
                Filter
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Program Kegiatan Table */}
        <Card>
          <CardHeader>
            <CardTitle>Daftar Program Kegiatan</CardTitle>
            <CardDescription>Total {filteredProgram.length} program kegiatan</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Informasi Kegiatan</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Anggaran</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProgram.map((program) => (
                    <tr key={program.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <Target className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <p className="font-medium text-gray-900">{program.namaKegiatan}</p>
                              <Badge variant="outline">{program.kodeRekening}</Badge>
                            </div>
                            <p className="text-sm text-gray-500 mt-1">{program.namaRekening}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Induk:</span>
                            <span className="text-sm font-medium text-blue-600">{formatCurrency(program.anggaranInduk)}</span>
                          </div>
                          {program.anggaranPerubahan > 0 && (
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-600">Perubahan:</span>
                              <span className="text-sm font-medium text-orange-600">{formatCurrency(program.anggaranPerubahan)}</span>
                            </div>
                          )}
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Total:</span>
                            <span className="text-sm font-medium">{formatCurrency(program.anggaranInduk + program.anggaranPerubahan)}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getStatusColor('active')}>
                          Aktif
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm" onClick={() => handleViewProgram(program)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleEditProgram(program)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-red-600 hover:text-red-700" 
                            onClick={() => handleDeleteProgram(program)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {filteredProgram.length === 0 && (
                <div className="text-center py-8">
                  <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Tidak ada data program kegiatan yang ditemukan</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Add Program Modal */}
        <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Tambah Kegiatan Baru</DialogTitle>
              <DialogDescription>
                Masukkan data kegiatan yang akan ditambahkan
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <span className="text-sm text-red-600">{error}</span>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="namaKegiatan">Kegiatan *</Label>
                <Input
                  id="namaKegiatan"
                  value={formData.namaKegiatan}
                  onChange={(e) => setFormData({ ...formData, namaKegiatan: e.target.value })}
                  placeholder="Masukkan nama kegiatan"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="namaRekening">Nama Rekening *</Label>
                  <Input
                    id="namaRekening"
                    value={formData.namaRekening}
                    onChange={(e) => setFormData({ ...formData, namaRekening: e.target.value })}
                    placeholder="Masukkan nama rekening"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="kodeRekening">Kode Rekening *</Label>
                  <Input
                    id="kodeRekening"
                    value={formData.kodeRekening}
                    onChange={(e) => setFormData({ ...formData, kodeRekening: e.target.value })}
                    placeholder="Masukkan kode rekening"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="anggaranInduk">Anggaran Induk</Label>
                    <Input
                      id="anggaranInduk"
                      type="number"
                      value={formData.anggaranInduk}
                      onChange={(e) => setFormData({ ...formData, anggaranInduk: Number(e.target.value) })}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="anggaranPerubahan">Anggaran Perubahan</Label>
                    <div className="flex gap-2">
                      <Input
                        id="anggaranPerubahan"
                        type="number"
                        value={formData.anggaranPerubahan}
                        onChange={(e) => setFormData({ ...formData, anggaranPerubahan: Number(e.target.value) })}
                        placeholder="0"
                        className="flex-1"
                      />
                      <Button 
                        type="button"
                        variant="outline" 
                        onClick={() => setFormData({ ...formData, anggaranPerubahan: formData.anggaranPerubahan + 1000000 })}
                        className="px-3"
                      >
                        +
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddModal(false)}>
                Batal
              </Button>
              <Button onClick={handleSubmitAdd} disabled={isSubmitting}>
                {isSubmitting ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* View Program Modal */}
        <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Detail Kegiatan</DialogTitle>
              <DialogDescription>
                Informasi lengkap kegiatan
              </DialogDescription>
            </DialogHeader>
            {selectedProgram && (
              <div className="space-y-4 py-4">
                <div>
                  <Label className="text-sm font-medium text-gray-500">Kegiatan</Label>
                  <p className="mt-1 text-sm">{selectedProgram.namaKegiatan}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Nama Rekening</Label>
                    <p className="mt-1 text-sm">{selectedProgram.namaRekening}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Kode Rekening</Label>
                    <p className="mt-1 text-sm font-mono">{selectedProgram.kodeRekening}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Anggaran Induk</Label>
                    <p className="mt-1 text-sm">{formatCurrency(selectedProgram.anggaranInduk)}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Anggaran Perubahan</Label>
                    <p className="mt-1 text-sm">{formatCurrency(selectedProgram.anggaranPerubahan)}</p>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Total Anggaran</Label>
                  <p className="mt-1 text-sm font-medium">{formatCurrency(selectedProgram.anggaranInduk + selectedProgram.anggaranPerubahan)}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Status</Label>
                  <div className="mt-1">
                    <Badge className="bg-green-100 text-green-800">
                      Aktif
                    </Badge>
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button onClick={() => setShowViewModal(false)}>
                Tutup
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Program Modal */}
        <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Kegiatan</DialogTitle>
              <DialogDescription>
                Ubah data kegiatan
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <span className="text-sm text-red-600">{error}</span>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="editNamaKegiatan">Kegiatan *</Label>
                <Input
                  id="editNamaKegiatan"
                  value={formData.namaKegiatan}
                  onChange={(e) => setFormData({ ...formData, namaKegiatan: e.target.value })}
                  placeholder="Masukkan nama kegiatan"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="editNamaRekening">Nama Rekening *</Label>
                  <Input
                    id="editNamaRekening"
                    value={formData.namaRekening}
                    onChange={(e) => setFormData({ ...formData, namaRekening: e.target.value })}
                    placeholder="Masukkan nama rekening"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editKodeRekening">Kode Rekening *</Label>
                  <Input
                    id="editKodeRekening"
                    value={formData.kodeRekening}
                    onChange={(e) => setFormData({ ...formData, kodeRekening: e.target.value })}
                    placeholder="Masukkan kode rekening"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="editAnggaranInduk">Anggaran Induk</Label>
                    <Input
                      id="editAnggaranInduk"
                      type="number"
                      value={formData.anggaranInduk}
                      onChange={(e) => setFormData({ ...formData, anggaranInduk: Number(e.target.value) })}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="editAnggaranPerubahan">Anggaran Perubahan</Label>
                    <div className="flex gap-2">
                      <Input
                        id="editAnggaranPerubahan"
                        type="number"
                        value={formData.anggaranPerubahan}
                        onChange={(e) => setFormData({ ...formData, anggaranPerubahan: Number(e.target.value) })}
                        placeholder="0"
                        className="flex-1"
                      />
                      <Button 
                        type="button"
                        variant="outline" 
                        onClick={() => setFormData({ ...formData, anggaranPerubahan: formData.anggaranPerubahan + 1000000 })}
                        className="px-3"
                      >
                        +
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowEditModal(false)}>
                Batal
              </Button>
              <Button onClick={handleSubmitEdit} disabled={isSubmitting}>
                {isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Modal */}
        <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Konfirmasi Hapus</DialogTitle>
              <DialogDescription>
                Apakah Anda yakin ingin menghapus kegiatan "{selectedProgram?.namaKegiatan}"?
              </DialogDescription>
            </DialogHeader>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDeleteModal(false)}>
                Batal
              </Button>
              <Button 
                onClick={handleConfirmDelete} 
                disabled={isSubmitting}
                className="bg-red-600 hover:bg-red-700"
              >
                {isSubmitting ? 'Menghapus...' : 'Hapus'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  )
}