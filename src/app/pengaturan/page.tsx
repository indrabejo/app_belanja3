'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { 
  Settings, 
  User, 
  Bell, 
  Shield, 
  Database, 
  Palette,
  Globe,
  Save,
  RefreshCw,
  Download,
  Upload
} from 'lucide-react'
import Layout from '@/components/layout'
import { useAuth } from '@/contexts/AuthContext'

interface PengaturanUmum {
  namaInstansi: string
  alamatInstansi: string
  teleponInstansi: string
  emailInstansi: string
  websiteInstansi: string
  logoInstansi: string
}

interface PengaturanNotifikasi {
  emailNotifikasi: boolean
  smsNotifikasi: boolean
  notifikasiOrder: boolean
  notifikasiPembayaran: boolean
  notifikasiDeadline: boolean
}

interface PengaturanKeamanan {
  passwordMinLength: number
  sessionTimeout: number
  maxLoginAttempts: number
  twoFactorAuth: boolean
  ipWhitelist: string
}

interface PengaturanSistem {
  backupOtomatis: boolean
  backupInterval: string
  maxFileSize: number
  dateFormat: string
  timeFormat: string
  language: string
}

export default function Pengaturan() {
  const { user, isLoading } = useAuth()
  const [activeTab, setActiveTab] = useState('umum')
  const [saving, setSaving] = useState(false)

  // State untuk setiap kategori pengaturan
  const [pengaturanUmum, setPengaturanUmum] = useState<PengaturanUmum>({
    namaInstansi: 'OPD BAKUDA Provinsi Kepulauan Bangka Belitung',
    alamatInstansi: 'Jl. Jenderal Sudirman No. 1, Pangkalpinang',
    teleponInstansi: '(0717) 421123',
    emailInstansi: 'info@bakuda.babelprov.go.id',
    websiteInstansi: 'https://bakuda.babelprov.go.id',
    logoInstansi: ''
  })

  const [pengaturanNotifikasi, setPengaturanNotifikasi] = useState<PengaturanNotifikasi>({
    emailNotifikasi: true,
    smsNotifikasi: false,
    notifikasiOrder: true,
    notifikasiPembayaran: true,
    notifikasiDeadline: true
  })

  const [pengaturanKeamanan, setPengaturanKeamanan] = useState<PengaturanKeamanan>({
    passwordMinLength: 8,
    sessionTimeout: 120,
    maxLoginAttempts: 5,
    twoFactorAuth: false,
    ipWhitelist: ''
  })

  const [pengaturanSistem, setPengaturanSistem] = useState<PengaturanSistem>({
    backupOtomatis: true,
    backupInterval: 'daily',
    maxFileSize: 10,
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24-hour',
    language: 'id'
  })

  useEffect(() => {
    if (!isLoading && user) {
      loadPengaturan()
    }
  }, [isLoading, user])

  const loadPengaturan = async () => {
    try {
      const response = await fetch('/api/pengaturan')
      if (response.ok) {
        const data = await response.json()
        if (data.data) {
          setPengaturanUmum(data.data.umum || pengaturanUmum)
          setPengaturanNotifikasi(data.data.notifikasi || pengaturanNotifikasi)
          setPengaturanKeamanan(data.data.keamanan || pengaturanKeamanan)
          setPengaturanSistem(data.data.sistem || pengaturanSistem)
        }
      }
    } catch (error) {
      console.error('Error loading pengaturan:', error)
    }
  }

  const savePengaturan = async (kategori: string, data: any) => {
    try {
      setSaving(true)
      const response = await fetch('/api/pengaturan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          kategori,
          data
        })
      })

      if (response.ok) {
        // Show success message
        alert('Pengaturan berhasil disimpan!')
      } else {
        alert('Gagal menyimpan pengaturan')
      }
    } catch (error) {
      console.error('Error saving pengaturan:', error)
      alert('Terjadi kesalahan saat menyimpan pengaturan')
    } finally {
      setSaving(false)
    }
  }

  const handleBackup = async () => {
    try {
      const response = await fetch('/api/pengaturan/backup', {
        method: 'POST'
      })
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `backup-${new Date().toISOString().split('T')[0]}.zip`
        a.click()
        window.URL.revokeObjectURL(url)
      }
    } catch (error) {
      console.error('Error creating backup:', error)
      alert('Gagal membuat backup')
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
            <h1 className="text-2xl font-bold text-gray-900">Pengaturan</h1>
            <p className="text-gray-600">Kelola konfigurasi dan preferensi sistem</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleBackup}>
              <Download className="h-4 w-4 mr-2" />
              Backup Data
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="umum" className="flex items-center gap-2">
              <Globe className="h-4 w-4" />
              Umum
            </TabsTrigger>
            <TabsTrigger value="notifikasi" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Notifikasi
            </TabsTrigger>
            <TabsTrigger value="keamanan" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Keamanan
            </TabsTrigger>
            <TabsTrigger value="sistem" className="flex items-center gap-2">
              <Database className="h-4 w-4" />
              Sistem
            </TabsTrigger>
          </TabsList>

          {/* Tab Umum */}
          <TabsContent value="umum">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Pengaturan Umum
                </CardTitle>
                <CardDescription>
                  Konfigurasi informasi dasar instansi
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="nama-instansi">Nama Instansi</Label>
                    <Input
                      id="nama-instansi"
                      value={pengaturanUmum.namaInstansi}
                      onChange={(e) => setPengaturanUmum(prev => ({ ...prev, namaInstansi: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="telepon-instansi">Telepon</Label>
                    <Input
                      id="telepon-instansi"
                      value={pengaturanUmum.teleponInstansi}
                      onChange={(e) => setPengaturanUmum(prev => ({ ...prev, teleponInstansi: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="email-instansi">Email</Label>
                    <Input
                      id="email-instansi"
                      type="email"
                      value={pengaturanUmum.emailInstansi}
                      onChange={(e) => setPengaturanUmum(prev => ({ ...prev, emailInstansi: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="website-instansi">Website</Label>
                    <Input
                      id="website-instansi"
                      value={pengaturanUmum.websiteInstansi}
                      onChange={(e) => setPengaturanUmum(prev => ({ ...prev, websiteInstansi: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="alamat-instansi">Alamat</Label>
                  <Input
                    id="alamat-instansi"
                    value={pengaturanUmum.alamatInstansi}
                    onChange={(e) => setPengaturanUmum(prev => ({ ...prev, alamatInstansi: e.target.value }))}
                  />
                </div>
                <div className="flex justify-end">
                  <Button 
                    onClick={() => savePengaturan('umum', pengaturanUmum)}
                    disabled={saving}
                  >
                    {saving ? (
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    Simpan Pengaturan
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab Notifikasi */}
          <TabsContent value="notifikasi">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Pengaturan Notifikasi
                </CardTitle>
                <CardDescription>
                  Kelola preferensi notifikasi sistem
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Notifikasi Email</Label>
                      <p className="text-sm text-gray-600">Kirim notifikasi melalui email</p>
                    </div>
                    <Switch
                      checked={pengaturanNotifikasi.emailNotifikasi}
                      onCheckedChange={(checked) => setPengaturanNotifikasi(prev => ({ ...prev, emailNotifikasi: checked }))}
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Notifikasi SMS</Label>
                      <p className="text-sm text-gray-600">Kirim notifikasi melalui SMS</p>
                    </div>
                    <Switch
                      checked={pengaturanNotifikasi.smsNotifikasi}
                      onCheckedChange={(checked) => setPengaturanNotifikasi(prev => ({ ...prev, smsNotifikasi: checked }))}
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Notifikasi Order Baru</Label>
                      <p className="text-sm text-gray-600">Notifikasi saat order baru dibuat</p>
                    </div>
                    <Switch
                      checked={pengaturanNotifikasi.notifikasiOrder}
                      onCheckedChange={(checked) => setPengaturanNotifikasi(prev => ({ ...prev, notifikasiOrder: checked }))}
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Notifikasi Pembayaran</Label>
                      <p className="text-sm text-gray-600">Notifikasi saat pembayaran dilakukan</p>
                    </div>
                    <Switch
                      checked={pengaturanNotifikasi.notifikasiPembayaran}
                      onCheckedChange={(checked) => setPengaturanNotifikasi(prev => ({ ...prev, notifikasiPembayaran: checked }))}
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Notifikasi Deadline</Label>
                      <p className="text-sm text-gray-600">Notifikasi mendekati deadline</p>
                    </div>
                    <Switch
                      checked={pengaturanNotifikasi.notifikasiDeadline}
                      onCheckedChange={(checked) => setPengaturanNotifikasi(prev => ({ ...prev, notifikasiDeadline: checked }))}
                    />
                  </div>
                </div>
                
                <div className="flex justify-end">
                  <Button 
                    onClick={() => savePengaturan('notifikasi', pengaturanNotifikasi)}
                    disabled={saving}
                  >
                    {saving ? (
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    Simpan Pengaturan
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab Keamanan */}
          <TabsContent value="keamanan">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Pengaturan Keamanan
                </CardTitle>
                <CardDescription>
                  Konfigurasi keamanan dan akses sistem
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="password-length">Minimal Panjang Password</Label>
                    <Input
                      id="password-length"
                      type="number"
                      value={pengaturanKeamanan.passwordMinLength}
                      onChange={(e) => setPengaturanKeamanan(prev => ({ ...prev, passwordMinLength: parseInt(e.target.value) }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="session-timeout">Session Timeout (menit)</Label>
                    <Input
                      id="session-timeout"
                      type="number"
                      value={pengaturanKeamanan.sessionTimeout}
                      onChange={(e) => setPengaturanKeamanan(prev => ({ ...prev, sessionTimeout: parseInt(e.target.value) }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="max-login">Maksimal Login Gagal</Label>
                    <Input
                      id="max-login"
                      type="number"
                      value={pengaturanKeamanan.maxLoginAttempts}
                      onChange={(e) => setPengaturanKeamanan(prev => ({ ...prev, maxLoginAttempts: parseInt(e.target.value) }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="ip-whitelist">IP Whitelist</Label>
                    <Input
                      id="ip-whitelist"
                      placeholder="192.168.1.1,10.0.0.1"
                      value={pengaturanKeamanan.ipWhitelist}
                      onChange={(e) => setPengaturanKeamanan(prev => ({ ...prev, ipWhitelist: e.target.value }))}
                    />
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Two-Factor Authentication</Label>
                    <p className="text-sm text-gray-600">Aktifkan autentikasi dua faktor</p>
                  </div>
                  <Switch
                    checked={pengaturanKeamanan.twoFactorAuth}
                    onCheckedChange={(checked) => setPengaturanKeamanan(prev => ({ ...prev, twoFactorAuth: checked }))}
                  />
                </div>
                
                <div className="flex justify-end">
                  <Button 
                    onClick={() => savePengaturan('keamanan', pengaturanKeamanan)}
                    disabled={saving}
                  >
                    {saving ? (
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    Simpan Pengaturan
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab Sistem */}
          <TabsContent value="sistem">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Pengaturan Sistem
                </CardTitle>
                <CardDescription>
                  Konfigurasi sistem dan maintenance
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="backup-interval">Interval Backup</Label>
                    <Select value={pengaturanSistem.backupInterval} onValueChange={(value) => setPengaturanSistem(prev => ({ ...prev, backupInterval: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hourly">Setiap Jam</SelectItem>
                        <SelectItem value="daily">Setiap Hari</SelectItem>
                        <SelectItem value="weekly">Setiap Minggu</SelectItem>
                        <SelectItem value="monthly">Setiap Bulan</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="max-file-size">Maksimal Ukuran File (MB)</Label>
                    <Input
                      id="max-file-size"
                      type="number"
                      value={pengaturanSistem.maxFileSize}
                      onChange={(e) => setPengaturanSistem(prev => ({ ...prev, maxFileSize: parseInt(e.target.value) }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="date-format">Format Tanggal</Label>
                    <Select value={pengaturanSistem.dateFormat} onValueChange={(value) => setPengaturanSistem(prev => ({ ...prev, dateFormat: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                        <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                        <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="time-format">Format Waktu</Label>
                    <Select value={pengaturanSistem.timeFormat} onValueChange={(value) => setPengaturanSistem(prev => ({ ...prev, timeFormat: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="24-hour">24 Jam</SelectItem>
                        <SelectItem value="12-hour">12 Jam (AM/PM)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Backup Otomatis</Label>
                      <p className="text-sm text-gray-600">Aktifkan backup otomatis</p>
                    </div>
                    <Switch
                      checked={pengaturanSistem.backupOtomatis}
                      onCheckedChange={(checked) => setPengaturanSistem(prev => ({ ...prev, backupOtomatis: checked }))}
                    />
                  </div>
                </div>
                
                <div className="flex justify-end">
                  <Button 
                    onClick={() => savePengaturan('sistem', pengaturanSistem)}
                    disabled={saving}
                  >
                    {saving ? (
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    Simpan Pengaturan
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  )
}