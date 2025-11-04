'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  FileText, 
  Users, 
  Building, 
  DollarSign, 
  TrendingUp, 
  FilePlus,
  Upload,
  FileBarChart,
  Database,
  Clock,
  CheckCircle,
  AlertCircle,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal
} from 'lucide-react'
import Layout from '@/components/layout'
import { useAuth } from '@/contexts/AuthContext'

interface DashboardStats {
  totalOrders: number
  totalKuitansi: number
  totalAnggaran: number
  totalRealisasi: number
  pendingDocuments: number
}

interface RecentActivity {
  id: string
  type: 'order' | 'spby' | 'kuitansi' | 'bastb'
  title: string
  description: string
  amount?: number
  status: 'completed' | 'pending' | 'in_progress'
  timestamp: Date
}

interface PendingDocument {
  id: string
  type: 'order' | 'spby' | 'kuitansi'
  number: string
  description: string
  status: 'pending' | 'in_progress' | 'review'
  amount?: number
}

export default function Dashboard() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    totalKuitansi: 0,
    totalAnggaran: 0,
    totalRealisasi: 0,
    pendingDocuments: 0
  })
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([])
  const [pendingDocuments, setPendingDocuments] = useState<PendingDocument[]>([])
  const [isLoadingData, setIsLoadingData] = useState(true)

  useEffect(() => {
    // Initialize admin user if needed
    const initializeAdmin = async () => {
      try {
        console.log('Initializing admin user...')
        const response = await fetch('/api/init-admin', { 
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          }
        })
        const data = await response.json()
        console.log('Admin initialization response:', data)
      } catch (error) {
        console.log('Admin initialization failed or already exists:', error)
      }
    }

    // Initialize sample data if needed
    const initializeSampleData = async () => {
      try {
        console.log('Initializing sample data...')
        const response = await fetch('/api/init-sample-data', { 
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          }
        })
        const data = await response.json()
        console.log('Sample data initialization response:', data)
      } catch (error) {
        console.log('Sample data initialization failed or already exists:', error)
      }
    }

    console.log('Dashboard: useEffect triggered', { isLoading, user: !!user })
    
    if (!isLoading) {
      if (!user) {
        console.log('Dashboard: No user found, redirecting to login')
        router.push('/login')
        return
      }
      
      console.log('Dashboard: User found:', user)
      initializeAdmin()
      initializeSampleData()
      
      // Load dashboard data
      const loadDashboardData = async () => {
        try {
          setIsLoadingData(true)
          const [statsResponse, activitiesResponse, pendingResponse] = await Promise.all([
            fetch('/api/dashboard/stats'),
            fetch('/api/dashboard/activities'),
            fetch('/api/dashboard/pending')
          ])
          
          if (statsResponse.ok) {
            const data = await statsResponse.json()
            setStats(data)
          }
          
          if (activitiesResponse.ok) {
            const activities = await activitiesResponse.json()
            setRecentActivities(activities)
          }
          
          if (pendingResponse.ok) {
            const pending = await pendingResponse.json()
            setPendingDocuments(pending)
          }
        } catch (error) {
          console.error('Error loading dashboard data:', error)
          // Set default data
          setStats({
            totalOrders: 0,
            totalKuitansi: 0,
            totalAnggaran: 0,
            totalRealisasi: 0,
            pendingDocuments: 0
          })
        } finally {
          setIsLoadingData(false)
        }
      }

      loadDashboardData()
    }
  }, [user, isLoading, router])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const getProgressPercentage = () => {
    if (stats.totalAnggaran === 0) return 0
    return Math.min((stats.totalRealisasi / stats.totalAnggaran) * 100, 100)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />
      case 'in_progress':
        return <Activity className="h-4 w-4 text-blue-500" />
      case 'review':
        return <AlertCircle className="h-4 w-4 text-orange-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const formatRelativeTime = (date: Date) => {
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Baru saja'
    if (diffInHours < 24) return `${diffInHours} jam yang lalu`
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays} hari yang lalu`
  }

  if (isLoading || isLoadingData) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Memuat dashboard...</p>
          </div>
        </div>
      </Layout>
    )
  }

  if (!user) {
    return null // Will redirect to login
  }

  return (
    <Layout>
      <div className="p-6">
        {/* Welcome Banner */}
        <div className="mb-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Selamat Datang, {user?.name || 'Administrator'}!</h1>
              <p className="text-blue-100 text-lg mb-4">Sistem Informasi Bukti Pengeluaran Kas - BAKUDA Provinsi Kepulauan Bangka Belitung</p>
              <div className="flex flex-wrap gap-4">
                <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2">
                  <p className="text-sm text-blue-100">Hari Ini</p>
                  <p className="text-lg font-semibold">{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2">
                  <p className="text-sm text-blue-100">Status Sistem</p>
                  <p className="text-lg font-semibold flex items-center">
                    <span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>
                    Online
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-6 md:mt-0">
              <img src="/logo-babel.png" alt="Logo Babel" className="w-24 h-24 object-contain" />
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-6 lg:mb-8">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium opacity-90">Total Order</CardTitle>
              <div className="bg-white/20 p-2 rounded-lg">
                <FileText className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-2">{stats.totalOrders.toLocaleString('id-ID')}</div>
              <div className="flex items-center space-x-2">
                <p className="text-xs opacity-90">Dokumen order</p>
                {stats.totalOrders > 0 && <ArrowUpRight className="h-3 w-3" />}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium opacity-90">Total Kuitansi</CardTitle>
              <div className="bg-white/20 p-2 rounded-lg">
                <DollarSign className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-2">{stats.totalKuitansi.toLocaleString('id-ID')}</div>
              <div className="flex items-center space-x-2">
                <p className="text-xs opacity-90">Kuitansi selesai</p>
                {stats.totalKuitansi > 0 && <ArrowUpRight className="h-3 w-3" />}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium opacity-90">Total Anggaran</CardTitle>
              <div className="bg-white/20 p-2 rounded-lg">
                <TrendingUp className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold mb-2">{formatCurrency(stats.totalAnggaran)}</div>
              <p className="text-xs opacity-90">Alokasi total anggaran</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium opacity-90">Realisasi</CardTitle>
              <div className="bg-white/20 p-2 rounded-lg">
                <Users className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold mb-2">{formatCurrency(stats.totalRealisasi)}</div>
              <div className="space-y-1">
                <p className="text-xs opacity-90">{getProgressPercentage().toFixed(1)}% dari anggaran</p>
                <Progress value={getProgressPercentage()} className="h-1 bg-white/30" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions & Recent Activity */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <Card className="shadow-sm border-0 bg-white">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold text-gray-800">Aksi Cepat</CardTitle>
              <CardDescription className="text-gray-600">Akses cepat ke fitur utama</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full justify-start h-12 px-4 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition-all duration-200" 
                variant="outline" 
                onClick={() => router.push('/order')}
              >
                <FilePlus className="mr-3 h-5 w-5" />
                <div className="text-left">
                  <div className="font-medium">Buat Order Baru</div>
                  <div className="text-xs opacity-75">Tambah dokumen order pembelian</div>
                </div>
              </Button>
              <Button 
                className="w-full justify-start h-12 px-4 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 transition-all duration-200" 
                variant="outline"
                onClick={() => router.push('/kuitansi')}
              >
                <Upload className="mr-3 h-5 w-5" />
                <div className="text-left">
                  <div className="font-medium">Upload Kuitansi</div>
                  <div className="text-xs opacity-75">Unggah dokumen kuitansi</div>
                </div>
              </Button>
              <Button 
                className="w-full justify-start h-12 px-4 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 transition-all duration-200" 
                variant="outline"
                onClick={() => router.push('/laporan/register-kuitansi')}
              >
                <FileBarChart className="mr-3 h-5 w-5" />
                <div className="text-left">
                  <div className="font-medium">Cetak Laporan</div>
                  <div className="text-xs opacity-75">Generate laporan keuangan</div>
                </div>
              </Button>
              <Button 
                className="w-full justify-start h-12 px-4 bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 transition-all duration-200" 
                variant="outline"
                onClick={() => router.push('/master-data')}
              >
                <Database className="mr-3 h-5 w-5" />
                <div className="text-left">
                  <div className="font-medium">Master Data</div>
                  <div className="text-xs opacity-75">Kelola data referensi</div>
                </div>
              </Button>
            </CardContent>
          </Card>

          {/* Pending Documents */}
          <Card className="shadow-sm border-0 bg-white">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-semibold text-gray-800">Dokumen Pending</CardTitle>
                  <CardDescription className="text-gray-600">Dokumen yang perlu diproses</CardDescription>
                </div>
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                  {pendingDocuments.length} items
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-80">
                <div className="space-y-3">
                  {pendingDocuments.length > 0 ? pendingDocuments.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 cursor-pointer">
                      <div className="flex items-center space-x-3">
                        {getStatusIcon(doc.status)}
                        <div>
                          <p className="font-medium text-sm text-gray-900">{doc.number}</p>
                          <p className="text-xs text-gray-600">{doc.description}</p>
                          {doc.amount && (
                            <p className="text-xs font-medium text-gray-700 mt-1">{formatCurrency(doc.amount)}</p>
                          )}
                        </div>
                      </div>
                      <Badge 
                        variant={doc.status === 'pending' ? 'secondary' : doc.status === 'review' ? 'default' : 'outline'}
                        className={doc.status === 'review' ? 'bg-green-100 text-green-800' : ''}
                      >
                        {doc.status === 'pending' ? 'Pending' : doc.status === 'in_progress' ? 'Proses' : 'Review'}
                      </Badge>
                    </div>
                  )) : (
                    <div className="text-center py-8">
                      <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
                      <p className="text-sm text-gray-600">Tidak ada dokumen pending</p>
                      <p className="text-xs text-gray-500 mt-1">Semua dokumen telah diproses</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="shadow-sm border-0 bg-white">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-semibold text-gray-800">Aktivitas Terbaru</CardTitle>
                  <CardDescription className="text-gray-600">Aktivitas terkini dalam sistem</CardDescription>
                </div>
                <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-80">
                <div className="space-y-4">
                  {recentActivities.length > 0 ? recentActivities.map((activity) => (
                    <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                      <div className="flex-shrink-0 mt-1">
                        {getStatusIcon(activity.status)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                        <p className="text-xs text-gray-600 mt-1">{activity.description}</p>
                        {activity.amount && (
                          <p className="text-xs font-medium text-gray-700 mt-1">{formatCurrency(activity.amount)}</p>
                        )}
                        <p className="text-xs text-gray-500 mt-2">{formatRelativeTime(activity.timestamp)}</p>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center py-8">
                      <Activity className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-sm text-gray-600">Belum ada aktivitas</p>
                      <p className="text-xs text-gray-500 mt-1">Aktivitas akan ditampilkan di sini</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Budget Overview Chart */}
        <div className="mt-8">
          <Card className="shadow-sm border-0 bg-white">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold text-gray-800">Ringkasan Anggaran</CardTitle>
              <CardDescription className="text-gray-600">Perbandingan alokasi anggaran dengan realisasi</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">Total Anggaran</span>
                    <span className="text-sm font-bold text-gray-900">{formatCurrency(stats.totalAnggaran)}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">Total Realisasi</span>
                    <span className="text-sm font-bold text-green-600">{formatCurrency(stats.totalRealisasi)}</span>
                  </div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm font-medium text-gray-700">Sisa Anggaran</span>
                    <span className="text-sm font-bold text-orange-600">{formatCurrency(stats.totalAnggaran - stats.totalRealisasi)}</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-600">Progress Realisasi</span>
                      <span className="text-xs font-medium text-gray-900">{getProgressPercentage().toFixed(1)}%</span>
                    </div>
                    <Progress value={getProgressPercentage()} className="h-3" />
                  </div>
                </div>
                
                <Separator />
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">{stats.totalOrders}</p>
                    <p className="text-sm text-blue-800">Total Order</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">{stats.totalKuitansi}</p>
                    <p className="text-sm text-green-800">Kuitansi Selesai</p>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <p className="text-2xl font-bold text-orange-600">{pendingDocuments.length}</p>
                    <p className="text-sm text-orange-800">Dokumen Pending</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  )
}