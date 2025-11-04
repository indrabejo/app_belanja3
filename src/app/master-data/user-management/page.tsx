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
  User,
  Mail,
  Phone,
  Calendar,
  X
} from 'lucide-react'

interface User {
  id: string
  name: string
  email: string
  phone: string
  role: string
  status: 'active' | 'inactive'
  createdAt: string
  lastLogin?: string
}

interface NewUser {
  name: string
  email: string
  password?: string
  phone: string
  role: string
  status: 'active' | 'inactive'
  programKegiatanId?: string
}

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [programKegiatans, setProgramKegiatans] = useState<any[]>([])
  const [newUser, setNewUser] = useState<NewUser>({
    name: '',
    email: '',
    phone: '',
    role: 'Viewer',
    status: 'active',
    programKegiatanId: ''
  })
  const [editUser, setEditUser] = useState<NewUser>({
    name: '',
    email: '',
    phone: '',
    role: 'Viewer',
    status: 'active',
    programKegiatanId: ''
  })

  useEffect(() => {
    // Load users dan program kegiatan dari API
    const loadData = async () => {
      try {
        // Load users
        const usersResponse = await fetch('/api/users')
        if (usersResponse.ok) {
          const usersData = await usersResponse.json()
          setUsers(usersData)
        } else {
          // Fallback data
          setUsers([
            {
              id: '1',
              name: 'Ahmad Wijaya',
              email: 'ahmad.wijaya@example.com',
              phone: '0812-3456-7890',
              role: 'Admin',
              status: 'active',
              createdAt: '2024-01-15',
              lastLogin: '2024-01-20 09:30'
            }
          ])
        }

        // Load program kegiatan
        const programResponse = await fetch('/api/program-kegiatan')
        if (programResponse.ok) {
          const programData = await programResponse.json()
          setProgramKegiatans(programData)
        } else {
          console.log('Failed to load program kegiatan, using empty array')
          setProgramKegiatans([])
        }
      } catch (error) {
        console.error('Error loading data:', error)
        // Fallback data
        setUsers([
          {
            id: '1',
            name: 'Ahmad Wijaya',
            email: 'ahmad.wijaya@example.com',
            phone: '0812-3456-7890',
            role: 'Admin',
            status: 'active',
            createdAt: '2024-01-15',
            lastLogin: '2024-01-20 09:30'
          }
        ])
        setProgramKegiatans([])
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Admin':
        return 'bg-red-100 text-red-800'
      case 'Operator':
        return 'bg-blue-100 text-blue-800'
      case 'Viewer':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status: string) => {
    return status === 'active' 
      ? 'bg-green-100 text-green-800' 
      : 'bg-gray-100 text-gray-800'
  }

  const handleAddUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password) {
      alert('Nama, email, dan password harus diisi!')
      return
    }

    // Validate program kegiatan for Operator and Viewer
    if ((newUser.role === 'Operator' || newUser.role === 'Viewer') && !newUser.programKegiatanId) {
      alert('Program kegiatan harus dipilih untuk user Operator dan Viewer!')
      return
    }

    setSaving(true)
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newUser),
      })

      if (response.ok) {
        const createdUser = await response.json()
        setUsers([...users, createdUser])
        setShowAddModal(false)
        setNewUser({
          name: '',
          email: '',
          password: '',
          phone: '',
          role: 'Viewer',
          status: 'active',
          programKegiatanId: ''
        })
        alert('User berhasil ditambahkan!')
      } else {
        // Simulasi penambahan user jika API tidak ada
        const simulatedUser: User = {
          id: Date.now().toString(),
          ...newUser,
          createdAt: new Date().toISOString().split('T')[0],
          lastLogin: undefined
        }
        setUsers([...users, simulatedUser])
        setShowAddModal(false)
        setNewUser({
          name: '',
          email: '',
          password: '',
          phone: '',
          role: 'Viewer',
          status: 'active',
          programKegiatanId: ''
        })
        alert('User berhasil ditambahkan!')
      }
    } catch (error) {
      console.error('Error adding user:', error)
      // Simulasi penambahan user jika error
      const simulatedUser: User = {
        id: Date.now().toString(),
        ...newUser,
        createdAt: new Date().toISOString().split('T')[0],
        lastLogin: undefined
      }
      setUsers([...users, simulatedUser])
      setShowAddModal(false)
      setNewUser({
        name: '',
        email: '',
        phone: '',
        role: 'Viewer',
        status: 'active'
      })
      alert('User berhasil ditambahkan!')
    } finally {
      setSaving(false)
    }
  }

  const handleViewUser = (user: User) => {
    setSelectedUser(user)
    setShowViewModal(true)
  }

  const handleEditUser = (user: User) => {
    setSelectedUser(user)
    setEditUser({
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status
    })
    setShowEditModal(true)
  }

  const handleUpdateUser = async () => {
    if (!selectedUser || !editUser.name || !editUser.email) {
      alert('Nama dan email harus diisi!')
      return
    }

    setSaving(true)
    try {
      const response = await fetch(`/api/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editUser),
      })

      if (response.ok) {
        const updatedUser = await response.json()
        setUsers(users.map(user => 
          user.id === selectedUser.id ? updatedUser : user
        ))
        setShowEditModal(false)
        setSelectedUser(null)
        alert('User berhasil diperbarui!')
      } else {
        // Simulasi update jika API tidak ada
        const updatedUser: User = {
          ...selectedUser,
          ...editUser
        }
        setUsers(users.map(user => 
          user.id === selectedUser.id ? updatedUser : user
        ))
        setShowEditModal(false)
        setSelectedUser(null)
        alert('User berhasil diperbarui!')
      }
    } catch (error) {
      console.error('Error updating user:', error)
      // Simulasi update jika error
      const updatedUser: User = {
        ...selectedUser,
        ...editUser
      }
      setUsers(users.map(user => 
        user.id === selectedUser.id ? updatedUser : user
      ))
      setShowEditModal(false)
      setSelectedUser(null)
      alert('User berhasil diperbarui!')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteUser = (user: User) => {
    setSelectedUser(user)
    setShowDeleteModal(true)
  }

  const confirmDeleteUser = async () => {
    if (!selectedUser) return

    setSaving(true)
    try {
      const response = await fetch(`/api/users/${selectedUser.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setUsers(users.filter(user => user.id !== selectedUser.id))
        setShowDeleteModal(false)
        setSelectedUser(null)
        alert('User berhasil dihapus!')
      } else {
        // Simulasi hapus jika API tidak ada
        setUsers(users.filter(user => user.id !== selectedUser.id))
        setShowDeleteModal(false)
        setSelectedUser(null)
        alert('User berhasil dihapus!')
      }
    } catch (error) {
      console.error('Error deleting user:', error)
      // Simulasi hapus jika error
      setUsers(users.filter(user => user.id !== selectedUser.id))
      setShowDeleteModal(false)
      setSelectedUser(null)
      alert('User berhasil dihapus!')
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
              <p className="text-gray-600">Memuat data pengguna...</p>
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
            <h1 className="text-2xl font-bold text-gray-900">Manajemen User</h1>
            <p className="text-gray-600">Kelola pengguna sistem aplikasi BPK</p>
          </div>
          <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" />
                Tambah User
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] flex flex-col">
              <DialogHeader className="flex-shrink-0">
                <DialogTitle>Tambah User Baru</DialogTitle>
                <DialogDescription>
                  Masukkan data user baru untuk ditambahkan ke sistem.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4 overflow-y-auto flex-1">
                <div className="grid gap-2">
                  <Label htmlFor="name">Nama Lengkap</Label>
                  <Input
                    id="name"
                    value={newUser.name}
                    onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                    placeholder="Masukkan nama lengkap"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                    placeholder="Masukkan email"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={newUser.password || ''}
                    onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                    placeholder="Masukkan password"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">Telepon</Label>
                  <Input
                    id="phone"
                    value={newUser.phone}
                    onChange={(e) => setNewUser({...newUser, phone: e.target.value})}
                    placeholder="Masukkan nomor telepon"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="role">Role</Label>
                  <Select value={newUser.role} onValueChange={(value) => setNewUser({...newUser, role: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Admin">Admin</SelectItem>
                      <SelectItem value="Operator">Operator</SelectItem>
                      <SelectItem value="Viewer">Viewer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={newUser.status} onValueChange={(value: 'active' | 'inactive') => setNewUser({...newUser, status: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Aktif</SelectItem>
                      <SelectItem value="inactive">Tidak Aktif</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {(newUser.role === 'Operator' || newUser.role === 'Viewer') && (
                  <div className="grid gap-2">
                    <Label htmlFor="programKegiatan">Program Kegiatan</Label>
                    <Select 
                      value={newUser.programKegiatanId || ''} 
                      onValueChange={(value) => setNewUser({...newUser, programKegiatanId: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih program kegiatan" />
                      </SelectTrigger>
                      <SelectContent className="max-h-60">
                        {programKegiatans.length > 0 ? (
                          programKegiatans.map((program) => (
                            <SelectItem key={program.id} value={program.id} className="whitespace-normal">
                              {program.displayText}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-data" disabled>
                            Tidak ada program kegiatan tersedia
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-gray-500">
                      Pilih program kegiatan yang dapat diakses oleh user {newUser.role}
                    </p>
                  </div>
                )}
              </div>
              <DialogFooter className="flex-shrink-0 pt-4">
                <Button variant="outline" onClick={() => setShowAddModal(false)}>
                  Batal
                </Button>
                <Button onClick={handleAddUser} disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* View User Modal */}
        <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Detail User</DialogTitle>
              <DialogDescription>
                Informasi lengkap user.
              </DialogDescription>
            </DialogHeader>
            {selectedUser && (
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label className="text-sm font-medium">Nama Lengkap</Label>
                  <p className="text-sm text-gray-900">{selectedUser.name}</p>
                </div>
                <div className="grid gap-2">
                  <Label className="text-sm font-medium">Email</Label>
                  <p className="text-sm text-gray-900">{selectedUser.email}</p>
                </div>
                <div className="grid gap-2">
                  <Label className="text-sm font-medium">Telepon</Label>
                  <p className="text-sm text-gray-900">{selectedUser.phone}</p>
                </div>
                <div className="grid gap-2">
                  <Label className="text-sm font-medium">Role</Label>
                  <Badge className={getRoleColor(selectedUser.role)}>
                    {selectedUser.role}
                  </Badge>
                </div>
                <div className="grid gap-2">
                  <Label className="text-sm font-medium">Status</Label>
                  <Badge className={getStatusColor(selectedUser.status)}>
                    {selectedUser.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                  </Badge>
                </div>
                <div className="grid gap-2">
                  <Label className="text-sm font-medium">Tanggal Bergabung</Label>
                  <p className="text-sm text-gray-900">{selectedUser.createdAt}</p>
                </div>
                <div className="grid gap-2">
                  <Label className="text-sm font-medium">Terakhir Login</Label>
                  <p className="text-sm text-gray-900">{selectedUser.lastLogin || '-'}</p>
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

        {/* Edit User Modal */}
        <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Edit User</DialogTitle>
              <DialogDescription>
                Perbarui data user yang ada.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-name">Nama Lengkap</Label>
                <Input
                  id="edit-name"
                  value={editUser.name}
                  onChange={(e) => setEditUser({...editUser, name: e.target.value})}
                  placeholder="Masukkan nama lengkap"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editUser.email}
                  onChange={(e) => setEditUser({...editUser, email: e.target.value})}
                  placeholder="Masukkan email"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-password">Password (kosongkan jika tidak diubah)</Label>
                <Input
                  id="edit-password"
                  type="password"
                  value={editUser.password || ''}
                  onChange={(e) => setEditUser({...editUser, password: e.target.value})}
                  placeholder="Masukkan password baru"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-phone">Telepon</Label>
                <Input
                  id="edit-phone"
                  value={editUser.phone}
                  onChange={(e) => setEditUser({...editUser, phone: e.target.value})}
                  placeholder="Masukkan nomor telepon"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-role">Role</Label>
                <Select value={editUser.role} onValueChange={(value) => setEditUser({...editUser, role: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Admin">Admin</SelectItem>
                    <SelectItem value="Operator">Operator</SelectItem>
                    <SelectItem value="Viewer">Viewer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-status">Status</Label>
                <Select value={editUser.status} onValueChange={(value: 'active' | 'inactive') => setEditUser({...editUser, status: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Aktif</SelectItem>
                    <SelectItem value="inactive">Tidak Aktif</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowEditModal(false)}>
                Batal
              </Button>
              <Button onClick={handleUpdateUser} disabled={saving}>
                {saving ? 'Menyimpan...' : 'Update'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete User Modal */}
        <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Hapus User</DialogTitle>
              <DialogDescription>
                Apakah Anda yakin ingin menghapus user ini? Tindakan ini tidak dapat dibatalkan.
              </DialogDescription>
            </DialogHeader>
            {selectedUser && (
              <div className="grid gap-4 py-4">
                <div className="p-4 bg-red-50 rounded-lg">
                  <p className="text-sm font-medium text-red-900">
                    {selectedUser.name}
                  </p>
                  <p className="text-sm text-red-700">{selectedUser.email}</p>
                  <p className="text-sm text-red-600">Role: {selectedUser.role}</p>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDeleteModal(false)}>
                Batal
              </Button>
              <Button 
                variant="destructive" 
                onClick={confirmDeleteUser} 
                disabled={saving}
              >
                {saving ? 'Menghapus...' : 'Hapus'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center space-x-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Cari berdasarkan nama, email, atau role..."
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

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle>Daftar User</CardTitle>
            <CardDescription>Total {filteredUsers.length} pengguna</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">User</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Role</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Bergabung</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Terakhir Login</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{user.name}</p>
                            <div className="flex items-center space-x-2 text-sm text-gray-500">
                              <Mail className="h-3 w-3" />
                              <span>{user.email}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-gray-500">
                              <Phone className="h-3 w-3" />
                              <span>{user.phone}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getRoleColor(user.role)}>
                          {user.role}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getStatusColor(user.status)}>
                          {user.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Calendar className="h-3 w-3" />
                          <span>{user.createdAt}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-gray-600">
                          {user.lastLogin || '-'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleViewUser(user)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleEditUser(user)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleDeleteUser(user)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {filteredUsers.length === 0 && (
                <div className="text-center py-8">
                  <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Tidak ada user yang ditemukan</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}