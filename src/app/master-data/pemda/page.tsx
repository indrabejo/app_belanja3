'use client'

import { useState, useEffect } from 'react'
import Layout from '@/components/layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye,
  Building,
  X
} from 'lucide-react'

interface Pemda {
  id: string
  name: string
  code: string
  address: string
  phone: string
  email: string
  contactPerson: string
  status: 'active' | 'inactive'
  provinsi: string
  createdAt: string
}

interface NewPemda {
  name: string
  address: string
  provinsi: string
  phone: string
  email: string
  contactPerson: string
}

export default function PemdaManagement() {
  const [pemdaList, setPemdaList] = useState<Pemda[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [selectedPemda, setSelectedPemda] = useState<Pemda | null>(null)
  const [newPemda, setNewPemda] = useState<NewPemda>({
    name: '',
    address: '',
    provinsi: '',
    phone: '',
    email: '',
    contactPerson: ''
  })
  const [editPemda, setEditPemda] = useState<NewPemda>({
    name: '',
    address: '',
    provinsi: '',
    phone: '',
    email: '',
    contactPerson: ''
  })

  useEffect(() => {
    // Load PEMDA dari API
    const loadPemda = async () => {
      try {
        const response = await fetch('/api/pemda')
        if (response.ok) {
          const data = await response.json()
          setPemdaList(data)
        } else {
          // Fallback data
          setPemdaList([
            {
              id: '1',
              name: 'Pemerintah Provinsi Kepulauan Bangka Belitung',
              code: 'PEM-001',
              address: 'Jl. Jenderal Sudirman No. 1, Pangkalpinang',
              phone: '(0717) 421123',
              email: 'admin@babelprov.go.id',
              contactPerson: 'Budi Santoso, S.H.',
              status: 'active',
              provinsi: 'Kepulauan Bangka Belitung',
              createdAt: '2024-01-15'
            }
          ])
        }
      } catch (error) {
        console.error('Error loading pemda:', error)
        // Fallback data
        setPemdaList([
          {
            id: '1',
            name: 'Pemerintah Provinsi Kepulauan Bangka Belitung',
            code: 'PEM-001',
            address: 'Jl. Jenderal Sudirman No. 1, Pangkalpinang',
            phone: '(0717) 421123',
            email: 'admin@babelprov.go.id',
            contactPerson: 'Budi Santoso, S.H.',
            status: 'active',
            provinsi: 'Kepulauan Bangka Belitung',
            createdAt: '2024-01-15'
          }
        ])
      } finally {
        setLoading(false)
      }
    }

    loadPemda()
  }, [])

  const filteredPemda = pemdaList.filter(pemda =>
    pemda.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pemda.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pemda.contactPerson.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusColor = (status: string) => {
    return status === 'active' 
      ? 'bg-green-100 text-green-800' 
      : 'bg-gray-100 text-gray-800'
  }

  const handleAddPemda = async () => {
    if (!newPemda.name) {
      alert('Nama PEMDA harus diisi!')
      return
    }

    setSaving(true)
    try {
      const response = await fetch('/api/pemda', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newPemda),
      })

      if (response.ok) {
        const createdPemda = await response.json()
        setPemdaList([...pemdaList, createdPemda])
        setShowAddModal(false)
        setNewPemda({
          name: '',
          address: '',
          provinsi: '',
          phone: '',
          email: '',
          contactPerson: ''
        })
        alert('PEMDA berhasil ditambahkan!')
      } else {
        const errorData = await response.json()
        alert(errorData.error || 'Gagal menambahkan PEMDA')
      }
    } catch (error) {
      console.error('Error adding pemda:', error)
      alert('Terjadi kesalahan saat menambahkan PEMDA')
    } finally {
      setSaving(false)
    }
  }

  const handleViewPemda = (pemda: Pemda) => {
    setSelectedPemda(pemda)
    setShowViewModal(true)
  }

  const handleEditPemda = (pemda: Pemda) => {
    setSelectedPemda(pemda)
    setEditPemda({
      name: pemda.name,
      address: pemda.address,
      provinsi: pemda.provinsi,
      phone: pemda.phone,
      email: pemda.email,
      contactPerson: pemda.contactPerson
    })
    setShowEditModal(true)
  }

  const handleUpdatePemda = async () => {
    if (!selectedPemda || !editPemda.name) {
      alert('Nama PEMDA harus diisi!')
      return
    }

    setSaving(true)
    try {
      const response = await fetch(`/api/pemda/${selectedPemda.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editPemda),
      })

      if (response.ok) {
        const updatedPemda = await response.json()
        setPemdaList(pemdaList.map(pemda => 
          pemda.id === selectedPemda.id ? updatedPemda : pemda
        ))
        setShowEditModal(false)
        setSelectedPemda(null)
        alert('PEMDA berhasil diperbarui!')
      } else {
        const errorData = await response.json()
        alert(errorData.error || 'Gagal memperbarui PEMDA')
      }
    } catch (error) {
      console.error('Error updating pemda:', error)
      alert('Terjadi kesalahan saat memperbarui PEMDA')
    } finally {
      setSaving(false)
    }
  }

  const handleDeletePemda = (pemda: Pemda) => {
    setSelectedPemda(pemda)
    setShowDeleteModal(true)
  }

  const confirmDeletePemda = async () => {
    if (!selectedPemda) return

    setSaving(true)
    try {
      const response = await fetch(`/api/pemda/${selectedPemda.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setPemdaList(pemdaList.filter(pemda => pemda.id !== selectedPemda.id))
        setShowDeleteModal(false)
        setSelectedPemda(null)
        alert('PEMDA berhasil dihapus!')
      } else {
        const errorData = await response.json()
        alert(errorData.error || 'Gagal menghapus PEMDA')
      }
    } catch (error) {
      console.error('Error deleting pemda:', error)
      alert('Terjadi kesalahan saat menghapus PEMDA')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Memuat data PEMDA...</p>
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
            <h1 className="text-2xl font-bold text-gray-900">Manajemen PEMDA</h1>
            <p className="text-gray-600">Kelola data Pemerintah Daerah</p>
          </div>
          <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" />
                Tambah PEMDA
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] flex flex-col">
              <DialogHeader className="flex-shrink-0">
                <DialogTitle>Tambah PEMDA Baru</DialogTitle>
                <DialogDescription>
                  Masukkan data PEMDA baru untuk ditambahkan ke sistem.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4 overflow-y-auto flex-1">
                <div className="grid gap-2">
                  <Label htmlFor="name">Nama PEMDA</Label>
                  <Input
                    id="name"
                    value={newPemda.name}
                    onChange={(e) => setNewPemda({...newPemda, name: e.target.value})}
                    placeholder="Masukkan nama PEMDA"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="provinsi">Provinsi</Label>
                  <Input
                    id="provinsi"
                    value={newPemda.provinsi}
                    onChange={(e) => setNewPemda({...newPemda, provinsi: e.target.value})}
                    placeholder="Masukkan nama provinsi"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="address">Alamat</Label>
                  <Input
                    id="address"
                    value={newPemda.address}
                    onChange={(e) => setNewPemda({...newPemda, address: e.target.value})}
                    placeholder="Masukkan alamat lengkap"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">Telepon</Label>
                  <Input
                    id="phone"
                    value={newPemda.phone}
                    onChange={(e) => setNewPemda({...newPemda, phone: e.target.value})}
                    placeholder="Masukkan nomor telepon"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newPemda.email}
                    onChange={(e) => setNewPemda({...newPemda, email: e.target.value})}
                    placeholder="Masukkan alamat email"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="contactPerson">Contact Person</Label>
                  <Input
                    id="contactPerson"
                    value={newPemda.contactPerson}
                    onChange={(e) => setNewPemda({...newPemda, contactPerson: e.target.value})}
                    placeholder="Masukkan nama contact person"
                  />
                </div>
              </div>
              <DialogFooter className="flex-shrink-0 pt-4">
                <Button variant="outline" onClick={() => setShowAddModal(false)}>
                  Batal
                </Button>
                <Button onClick={handleAddPemda} disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center space-x-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Cari berdasarkan nama, kode, atau contact person..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* PEMDA Table */}
        <Card>
          <CardHeader>
            <CardTitle>Daftar PEMDA</CardTitle>
            <CardDescription>Total {filteredPemda.length} PEMDA</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Informasi PEMDA</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Kode</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Contact Person</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPemda.map((pemda) => (
                    <tr key={pemda.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <Building className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{pemda.name}</p>
                            <p className="text-sm text-gray-500">{pemda.address}</p>
                            <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                              <span>📞 {pemda.phone}</span>
                              <span>✉️ {pemda.email}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="outline">{pemda.code}</Badge>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-gray-900">{pemda.contactPerson}</span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getStatusColor(pemda.status)}>
                          {pemda.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm" onClick={() => handleViewPemda(pemda)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleEditPemda(pemda)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDeletePemda(pemda)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {filteredPemda.length === 0 && (
                <div className="text-center py-8">
                  <Building className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Tidak ada data PEMDA yang ditemukan</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* View Modal */}
        <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Detail PEMDA</DialogTitle>
              <DialogDescription>
                Informasi lengkap PEMDA.
              </DialogDescription>
            </DialogHeader>
            {selectedPemda && (
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label className="text-sm font-medium">Nama PEMDA</Label>
                  <p className="text-sm text-gray-900">{selectedPemda.name}</p>
                </div>
                <div className="grid gap-2">
                  <Label className="text-sm font-medium">Kode</Label>
                  <Badge variant="outline">{selectedPemda.code}</Badge>
                </div>
                <div className="grid gap-2">
                  <Label className="text-sm font-medium">Provinsi</Label>
                  <p className="text-sm text-gray-900">{selectedPemda.provinsi}</p>
                </div>
                <div className="grid gap-2">
                  <Label className="text-sm font-medium">Alamat</Label>
                  <p className="text-sm text-gray-900">{selectedPemda.address}</p>
                </div>
                <div className="grid gap-2">
                  <Label className="text-sm font-medium">Telepon</Label>
                  <p className="text-sm text-gray-900">{selectedPemda.phone}</p>
                </div>
                <div className="grid gap-2">
                  <Label className="text-sm font-medium">Email</Label>
                  <p className="text-sm text-gray-900">{selectedPemda.email}</p>
                </div>
                <div className="grid gap-2">
                  <Label className="text-sm font-medium">Contact Person</Label>
                  <p className="text-sm text-gray-900">{selectedPemda.contactPerson}</p>
                </div>
                <div className="grid gap-2">
                  <Label className="text-sm font-medium">Status</Label>
                  <Badge className={getStatusColor(selectedPemda.status)}>
                    {selectedPemda.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                  </Badge>
                </div>
                <div className="grid gap-2">
                  <Label className="text-sm font-medium">Tanggal Dibuat</Label>
                  <p className="text-sm text-gray-900">{selectedPemda.createdAt}</p>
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

        {/* Edit Modal */}
        <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
          <DialogContent className="sm:max-w-[500px] max-h-[90vh] flex flex-col">
            <DialogHeader className="flex-shrink-0">
              <DialogTitle>Edit PEMDA</DialogTitle>
              <DialogDescription>
                Perbarui data PEMDA.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4 overflow-y-auto flex-1">
              <div className="grid gap-2">
                <Label htmlFor="edit-name">Nama PEMDA</Label>
                <Input
                  id="edit-name"
                  value={editPemda.name}
                  onChange={(e) => setEditPemda({...editPemda, name: e.target.value})}
                  placeholder="Masukkan nama PEMDA"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-provinsi">Provinsi</Label>
                <Input
                  id="edit-provinsi"
                  value={editPemda.provinsi}
                  onChange={(e) => setEditPemda({...editPemda, provinsi: e.target.value})}
                  placeholder="Masukkan nama provinsi"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-address">Alamat</Label>
                <Input
                  id="edit-address"
                  value={editPemda.address}
                  onChange={(e) => setEditPemda({...editPemda, address: e.target.value})}
                  placeholder="Masukkan alamat lengkap"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-phone">Telepon</Label>
                <Input
                  id="edit-phone"
                  value={editPemda.phone}
                  onChange={(e) => setEditPemda({...editPemda, phone: e.target.value})}
                  placeholder="Masukkan nomor telepon"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editPemda.email}
                  onChange={(e) => setEditPemda({...editPemda, email: e.target.value})}
                  placeholder="Masukkan alamat email"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-contactPerson">Contact Person</Label>
                <Input
                  id="edit-contactPerson"
                  value={editPemda.contactPerson}
                  onChange={(e) => setEditPemda({...editPemda, contactPerson: e.target.value})}
                  placeholder="Masukkan nama contact person"
                />
              </div>
            </div>
            <DialogFooter className="flex-shrink-0 pt-4">
              <Button variant="outline" onClick={() => setShowEditModal(false)}>
                Batal
              </Button>
              <Button onClick={handleUpdatePemda} disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Modal */}
        <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Hapus PEMDA</DialogTitle>
              <DialogDescription>
                Apakah Anda yakin ingin menghapus PEMDA ini? Tindakan ini tidak dapat dibatalkan.
              </DialogDescription>
            </DialogHeader>
            {selectedPemda && (
              <div className="py-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="font-medium text-gray-900">{selectedPemda.name}</p>
                  <p className="text-sm text-gray-500">{selectedPemda.code}</p>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDeleteModal(false)}>
                Batal
              </Button>
              <Button variant="destructive" onClick={confirmDeletePemda} disabled={saving}>
                {saving ? 'Menghapus...' : 'Hapus'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  )
}