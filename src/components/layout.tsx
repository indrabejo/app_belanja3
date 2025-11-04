'use client'

import { useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { 
  Menu,
  X,
  Home,
  Database,
  FilePlus,
  Upload,
  FileBarChart,
  Settings,
  LogOut,
  ChevronDown,
  Building,
  FileText,
  Receipt,
  Archive
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'

interface LayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['Pembuatan Dokumen'])
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuth()

  const menuItems = [
    { 
      icon: Home, 
      label: 'Dashboard', 
      href: '/', 
      active: pathname === '/' 
    },
    { 
      icon: Database, 
      label: 'Master Data', 
      href: '#', 
      active: pathname.startsWith('/master-data'),
      submenu: [
        { label: 'User Management', href: '/master-data/user-management' },
        { label: 'Pemda', href: '/master-data/pemda' },
        { label: 'OPD', href: '/master-data/opd' },
        { label: 'Pegawai', href: '/master-data/pegawai' },
        { label: 'Pihak Ketiga', href: '/master-data/pihak-ketiga' },
        { label: 'Program Kegiatan', href: '/master-data/program-kegiatan' }
      ] 
    },
    { 
      icon: FilePlus, 
      label: 'Pembuatan Dokumen', 
      href: '#',
      active: pathname.startsWith('/order') || pathname.startsWith('/bastb') || pathname.startsWith('/nota-pasar') || pathname.startsWith('/surat-tagihan') || pathname.startsWith('/spby') || pathname.startsWith('/kuitansi'),
      submenu: [
        { label: 'Order', href: '/order' }, 
        { label: 'BASTB', href: '/bastb' }, 
        { label: 'Nota Pasar', href: '/nota-pasar' }, 
        { label: 'Surat Tagihan', href: '/surat-tagihan' }, 
        { label: 'SPBy', href: '/spby' }, 
        { label: 'Kuitansi', href: '/kuitansi' }
      ] 
    },
    { 
      icon: Upload, 
      label: 'Upload & Arsip', 
      href: '#',
      active: pathname.startsWith('/upload-pdf-scan') || pathname.startsWith('/upload-rekening-koran'),
      submenu: [
        { label: 'Upload PDF Scan', href: '/upload-pdf-scan' }, 
        { label: 'Upload Rekening Koran', href: '/upload-rekening-koran' }
      ] 
    },
    { 
      icon: FileBarChart, 
      label: 'Laporan', 
      href: '#',
      active: pathname.startsWith('/laporan'),
      submenu: [
        { label: 'Kartu Kendali', href: '/laporan/kartu-kendali' }, 
        { label: 'Register Kuitansi', href: '/laporan/register-kuitansi' }, 
        { label: 'Buku Pajak', href: '/laporan/buku-pajak' }
      ] 
    },
    { 
      icon: Settings, 
      label: 'Pengaturan', 
      href: '/pengaturan',
      active: pathname === '/pengaturan'
    },
  ]

  useEffect(() => {
    // Close sidebar when route changes on mobile
    if (window.innerWidth < 1024) {
      setSidebarOpen(false)
    }
  }, [pathname])

  const toggleMenu = (label: string) => {
    setExpandedMenus(prev => 
      prev.includes(label) 
        ? prev.filter(item => item !== label)
        : [...prev, label]
    )
  }

  const handleNavigation = (href: string) => {
    router.push(href)
  }

  const handleLogout = () => {
    // Remove cookie
    document.cookie = 'auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT'
    logout()
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Building className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold">BAKUDA</h1>
              <p className="text-xs text-slate-400">Babel</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="lg:hidden text-white hover:bg-slate-800"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        <nav className="mt-6 px-3">
          {menuItems.map((item, index) => (
            <div key={index} className="mb-2">
              <Button
                variant={item.active ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-between text-left hover:bg-slate-800 transition-colors duration-200",
                  item.active && "bg-slate-800 text-white"
                )}
                onClick={() => {
                  if (item.submenu) {
                    toggleMenu(item.label)
                  } else if (item.href && item.href !== '#') {
                    handleNavigation(item.href)
                  }
                }}
              >
                <div className="flex items-center">
                  <item.icon className="mr-3 h-4 w-4" />
                  <span>{item.label}</span>
                </div>
                {item.submenu && (
                  <ChevronDown className={cn(
                    "h-4 w-4 transition-transform duration-200",
                    expandedMenus.includes(item.label) && "rotate-180"
                  )} />
                )}
              </Button>
              
              {item.submenu && expandedMenus.includes(item.label) && (
                <div className="ml-6 mt-1 space-y-1 animate-in slide-in-from-top-1">
                  {item.submenu.map((subitem, subIndex) => {
                    const isActive = typeof subitem === 'object' && pathname === subitem.href
                    return (
                      <Button
                        key={subIndex}
                        variant="ghost"
                        size="sm"
                        className={cn(
                          "w-full justify-start text-left text-slate-400 hover:text-white hover:bg-slate-800 transition-colors duration-200",
                          isActive && "bg-slate-800 text-white border-l-2 border-blue-500"
                        )}
                        onClick={() => typeof subitem === 'object' && handleNavigation(subitem.href)}
                      >
                        {typeof subitem === 'string' ? (
                          <span>{subitem}</span>
                        ) : (
                          <div className="flex items-center">
                            {subitem.label === 'Order' && <FileText className="mr-2 h-3 w-3" />}
                            {subitem.label === 'BASTB' && <Archive className="mr-2 h-3 w-3" />}
                            {subitem.label === 'Nota Pasar' && <Receipt className="mr-2 h-3 w-3" />}
                            {subitem.label === 'Surat Tagihan' && <FileText className="mr-2 h-3 w-3" />}
                            {subitem.label === 'SPBy' && <FileText className="mr-2 h-3 w-3" />}
                            {subitem.label === 'Kuitansi' && <Receipt className="mr-2 h-3 w-3" />}
                            <span>{subitem.label}</span>
                          </div>
                        )}
                      </Button>
                    )
                  })}
                </div>
              )}
            </div>
          ))}
          
          <div className="absolute bottom-6 left-3 right-3">
            <Button
              variant="ghost"
              className="w-full justify-start text-left text-slate-400 hover:text-white hover:bg-slate-800"
              onClick={handleLogout}
            >
              <LogOut className="mr-3 h-4 w-4" />
              Keluar
            </Button>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="flex items-center justify-between h-16 px-6">
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-4 w-4" />
            </Button>
            
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {pathname === '/' && 'Dashboard'}
                {pathname.startsWith('/master-data') && 'Master Data'}
                {pathname.startsWith('/order') && 'Manajemen Order'}
                {pathname.startsWith('/bastb') && 'Berita Acara Serah Terima Barang'}
                {pathname.startsWith('/nota-pasar') && 'Nota Pasar'}
                {pathname.startsWith('/surat-tagihan') && 'Surat Tagihan'}
                {pathname.startsWith('/spby') && 'SPBy'}
                {pathname.startsWith('/kuitansi') && 'Kuitansi'}
                {pathname.startsWith('/upload-pdf-scan') && 'Upload PDF Scan'}
                {pathname.startsWith('/upload-rekening-koran') && 'Upload Rekening Koran'}
                {pathname.startsWith('/laporan/kartu-kendali') && 'Kartu Kendali'}
                {pathname.startsWith('/laporan/register-kuitansi') && 'Register Kuitansi'}
                {pathname.startsWith('/laporan/buku-pajak') && 'Buku Pajak'}
                {pathname.startsWith('/laporan') && 'Laporan'}
                {pathname.startsWith('/pengaturan') && 'Pengaturan'}
              </h2>
              <p className="text-sm text-slate-600">Aplikasi Bukti Pengeluaran Kas - OPD BAKUDA Provinsi Kepulauan Bangka Belitung</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-slate-900">{user?.name || 'Administrator'}</p>
                <p className="text-xs text-slate-600">{user?.nip || 'NIP'}</p>
              </div>
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-blue-600 text-white">
                  {user?.name?.charAt(0) || 'A'}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}