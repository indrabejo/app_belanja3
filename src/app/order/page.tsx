'use client'

import { useState, useEffect } from 'react'
import Layout from '@/components/layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye,
  FileText,
  Calendar,
  Building,
  DollarSign,
  AlertCircle,
  User,
  Printer,
  Minus
} from 'lucide-react'

interface OrderItem {
  id: string
  pekerjaan: string
  namaBarangJasa: string
  volume: string
  satuan: string
  hargaSatuan: number
  jumlah: number
  keterangan: string
}

interface Order {
  id: string
  nomorOrder: string
  tanggal: string
  pihakKetigaId: string | null
  alamatCv: string | null
  programKegiatanId: string | null
  items: OrderItem[]
  totalHarga: number
  persentasePph: number
  nilaiPph: number
  persentasePpn: number
  nilaiPpn: number
  jumlahHargaSetelahPajak: number
  opdId: string | null
  pejabatTeknisId: string | null
  pengurusBarangId: string | null
  kepalaOpdId: string | null
  statusRealisasi: string
  createdAt?: string
  updatedAt?: string
  // Include relations
  pihakKetiga?: {
    id: string
    namaPerusahaan: string
    alamat: string
    namaPimpinan: string
    jabatanPimpinan: string
    npwp: string
  }
  programKegiatan?: {
    id: string
    namaKegiatan: string
    kodeRekening: string
  }
  opd?: {
    id: string
    nama: string
  }
  pejabatTeknis?: {
    id: string
    name: string
  }
  pengurusBarang?: {
    id: string
    name: string
  }
  kepalaOpd?: {
    id: string
    name: string
  }
}

interface PihakKetiga {
  id: string
  namaPerusahaan: string
  alamat: string
  namaPimpinan: string
  jabatanPimpinan: string
  npwp: string
}

interface ProgramKegiatan {
  id: string
  namaKegiatan: string
  kodeRekening: string
}

interface Opd {
  id: string
  nama: string
}

interface Pegawai {
  id: string
  name: string
  position: string
  opdId: string
  opdName: string
  phone: string
  email: string
  address: string
  status: string
}

export default function OrderManagement() {
  const [orderList, setOrderList] = useState<Order[]>([])
  const [pihakKetigaList, setPihakKetigaList] = useState<PihakKetiga[]>([])
  const [programKegiatanList, setProgramKegiatanList] = useState<ProgramKegiatan[]>([])
  const [opdList, setOpdList] = useState<Opd[]>([])
  const [pegawaiList, setPegawaiList] = useState<Pegawai[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [formData, setFormData] = useState({
    nomorOrder: '',
    tanggal: '',
    pihakKetigaId: '',
    alamatCv: '',
    programKegiatanId: '',
    items: [] as OrderItem[],
    totalHarga: 0,
    persentasePph: 2, // Default PPH 2% (Pasal 21/23)
    nilaiPph: 0,
    persentasePpn: 11, // Default PPN 11%
    nilaiPpn: 0,
    jumlahHargaSetelahPajak: 0,
    opdId: '',
    pejabatTeknisId: '',
    pengurusBarangId: '',
    kepalaOpdId: '',
    statusRealisasi: 'pending'
  })

  // Remove forceUpdate to prevent screen flickering
  // const [forceUpdate, setForceUpdate] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)

  useEffect(() => {
    loadData()
    loadPihakKetiga()
    loadProgramKegiatan()
    loadOpd()
    loadPegawai()
  }, [])

  // Debug: Monitor formData changes
  useEffect(() => {
    console.log('=== useEffect TRIGGERED ===')
    console.log('formData changed - jumlahHargaSetelahPajak:', formData.jumlahHargaSetelahPajak)
    console.log('Full formData:', formData)
    console.log('=== useEffect END ===')
  }, [formData.jumlahHargaSetelahPajak])

  const loadData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/order')
      
      if (response.ok) {
        const data = await response.json()
        setOrderList(data)
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadPihakKetiga = async () => {
    try {
      const response = await fetch('/api/master-data/pihak-ketiga')
      if (response.ok) {
        const data = await response.json()
        setPihakKetigaList(data)
      }
    } catch (error) {
      console.error('Error loading pihak ketiga:', error)
    }
  }

  const loadProgramKegiatan = async () => {
    try {
      const response = await fetch('/api/master-data/program-kegiatan')
      if (response.ok) {
        const data = await response.json()
        setProgramKegiatanList(data)
      }
    } catch (error) {
      console.error('Error loading program kegiatan:', error)
    }
  }

  const loadOpd = async () => {
    try {
      const response = await fetch('/api/master-data/opd')
      if (response.ok) {
        const data = await response.json()
        setOpdList(data)
      }
    } catch (error) {
      console.error('Error loading OPD:', error)
    }
  }

  const loadPegawai = async () => {
    try {
      const response = await fetch('/api/pegawai')
      if (response.ok) {
        const data = await response.json()
        setPegawaiList(data)
      }
    } catch (error) {
      console.error('Error loading pegawai:', error)
    }
  }

  const filteredOrder = orderList.filter(order =>
    order.nomorOrder.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (order.pihakKetiga?.namaPerusahaan.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (order.programKegiatan?.namaKegiatan.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'realized':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const handleAddOrder = () => {
    setFormData({
      nomorOrder: '',
      tanggal: new Date().toISOString().split('T')[0],
      pihakKetigaId: '',
      alamatCv: '',
      programKegiatanId: '',
      items: [],
      totalHarga: 0,
      persentasePph: 2, // Default PPH 2% (Pasal 21/23)
      nilaiPph: 0,
      persentasePpn: 11, // Default PPN 11%
      nilaiPpn: 0,
      jumlahHargaSetelahPajak: 0,
      opdId: '',
      pejabatTeknisId: '',
      pengurusBarangId: '',
      kepalaOpdId: '',
      statusRealisasi: 'pending'
    })
    setError('')
    setShowAddModal(true)
  }

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order)
    setShowViewModal(true)
  }

  const handleEditOrder = (order: Order) => {
    setSelectedOrder(order)
    setFormData({
      nomorOrder: order.nomorOrder,
      tanggal: order.tanggal.split('T')[0],
      pihakKetigaId: order.pihakKetigaId,
      alamatCv: order.alamatCv || '',
      programKegiatanId: order.programKegiatanId || '',
      items: order.items || [],
      totalHarga: order.totalHarga,
      persentasePph: order.persentasePph,
      nilaiPph: order.nilaiPph,
      persentasePpn: order.persentasePpn,
      nilaiPpn: order.nilaiPpn,
      jumlahHargaSetelahPajak: order.jumlahHargaSetelahPajak,
      opdId: order.opdId || '',
      pejabatTeknisId: order.pejabatTeknisId || '',
      pengurusBarangId: order.pengurusBarangId || '',
      kepalaOpdId: order.kepalaOpdId || '',
      statusRealisasi: order.statusRealisasi
    })
    setError('')
    setShowEditModal(true)
  }

  const handleDeleteOrder = (order: Order) => {
    setSelectedOrder(order)
    setShowDeleteModal(true)
  }

  const handlePrintOrder = async (order: Order) => {
    setIsGeneratingPDF(true)
    setError('')
    
    try {
      // Open PDF in new tab
      const pdfUrl = `/api/order/pdf/${order.id}`
      window.open(pdfUrl, '_blank')
    } catch (error) {
      console.error('Error generating PDF:', error)
      setError('Gagal generate PDF. Silakan coba lagi.')
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  const handlePihakKetigaChange = (pihakKetigaId: string) => {
    setFormData(prev => ({ ...prev, pihakKetigaId }))
    
    // Auto-fill alamat dari data Pihak Ketiga
    const selectedPihakKetiga = pihakKetigaList.find(pk => pk.id === pihakKetigaId)
    if (selectedPihakKetiga) {
      setFormData(prev => ({ 
        ...prev, 
        alamatCv: selectedPihakKetiga.alamat 
      }))
    } else {
      // Clear alamat if no pihak ketiga selected
      setFormData(prev => ({ 
        ...prev, 
        alamatCv: '' 
      }))
    }
  }

  const addItem = () => {
    const newItem: OrderItem = {
      id: Date.now().toString(),
      pekerjaan: '',
      namaBarangJasa: '',
      volume: '1', // Default volume 1 agar calculation bisa langsung jalan
      satuan: '',
      hargaSatuan: 0, // Tetap 0 untuk internal, tapi tampilan kosong
      jumlah: 0,
      keterangan: ''
    }
    setFormData(prev => {
      const newItems = [...prev.items, newItem]
      // Recalculate total immediately with the new items
      recalculateTotalWithItems(newItems)
      return {
        ...prev,
        items: newItems
      }
    })
  }

  const removeItem = (id: string) => {
    setFormData(prev => {
      const newItems = prev.items.filter(item => item.id !== id)
      // Recalculate total immediately with the new items
      recalculateTotalWithItems(newItems)
      return {
        ...prev,
        items: newItems
      }
    })
  }

  const updateItem = (id: string, field: keyof OrderItem, value: any) => {
    console.log(`=== updateItem START ===`)
    console.log(`updateItem called: id=${id}, field=${field}, value=${value}, type=${typeof value}`)
    
    setFormData(prev => {
      const newItems = prev.items.map(item => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value }
          console.log(`Before calculation - item:`, updatedItem)
          
          // Hitung jumlah jika hargaSatuan atau volume berubah
          if (field === 'hargaSatuan' || field === 'volume') {
            console.log(`FIELD MATCH! field=${field}, triggering calculation...`)
            const volume = parseFloat(updatedItem.volume) || 0
            const harga = parseFloat(updatedItem.hargaSatuan) || 0 // Pastikan parsing ke number
            updatedItem.jumlah = volume * harga
            console.log(`Calculation - volume: ${volume}, harga: ${harga}, jumlah: ${updatedItem.jumlah}`)
          } else {
            console.log(`FIELD NO MATCH! field=${field}, skipping calculation`)
          }
          
          console.log(`After calculation - item:`, updatedItem)
          return updatedItem
        }
        return item
      })
      
      console.log(`All newItems:`, newItems)
      
      // If price or volume changed, calculate total immediately in the same state update
      if (field === 'hargaSatuan' || field === 'volume') {
        console.log(`CALCULATING TOTAL IMMEDIATELY because field=${field}`)
        
        // User input harga barang/jasa SUDAH TERMASUK PAJAK (dihitung manual di luar sistem)
        const totalTermasukPajak = newItems.reduce((sum, item) => {
          const volume = parseFloat(item.volume) || 0
          const harga = parseFloat(item.hargaSatuan) || 0
          const itemTotal = volume * harga
          console.log(`Item ${item.id}: ${volume} × ${harga} = ${itemTotal}`)
          return sum + itemTotal
        }, 0)
        
        console.log('New total calculated:', totalTermasukPajak)
        
        // Calculate tax values
        const defaultPph = 2
        const defaultPpn = 11
        const faktorPajak = 1 - (defaultPph / 100) + (defaultPpn / 100)
        const nilaiSebelumPajak = faktorPajak !== 0 ? totalTermasukPajak / faktorPajak : totalTermasukPajak
        const nilaiPph = (nilaiSebelumPajak * defaultPph) / 100
        const nilaiPpn = (nilaiSebelumPajak * defaultPpn) / 100
        
        console.log('Final form data with new total:', {
          ...prev,
          items: newItems,
          totalHarga: nilaiSebelumPajak,
          persentasePph: defaultPph,
          persentasePpn: defaultPpn,
          nilaiPph,
          nilaiPpn,
          jumlahHargaSetelahPajak: totalTermasukPajak
        })
        
        return {
          ...prev,
          items: newItems,
          totalHarga: nilaiSebelumPajak,
          persentasePph: defaultPph,
          persentasePpn: defaultPpn,
          nilaiPph,
          nilaiPpn,
          jumlahHargaSetelahPajak: totalTermasukPajak
        }
      } else {
        console.log(`NOT CALCULATING TOTAL because field=${field}`)
        return {
          ...prev,
          items: newItems
        }
      }
    })
    
    console.log(`=== updateItem END ===`)
  }

  const recalculateTotalWithItems = (items: OrderItem[]) => {
    console.log('=== RECALCULATE TOTAL WITH ITEMS START ===')
    console.log('Items parameter:', items)
    
    // User input harga barang/jasa SUDAH TERMASUK PAJAK (dihitung manual di luar sistem)
    // Total yang diinput user adalah harga final yang sudah termasuk pajak
    const totalTermasukPajak = items.reduce((sum, item) => {
      const volume = parseFloat(item.volume) || 0
      const harga = parseFloat(item.hargaSatuan) || 0 // Pastikan parsing ke number
      const itemTotal = volume * harga
      console.log(`Item Calculation:`)
      console.log(`  - ID: ${item.id}`)
      console.log(`  - Nama: ${item.namaBarangJasa || 'kosong'}`)
      console.log(`  - Volume (raw): ${item.volume} -> parsed: ${volume}`)
      console.log(`  - Harga Satuan (raw): ${item.hargaSatuan} -> parsed: ${harga}`)
      console.log(`  - Item Total: ${itemTotal}`)
      console.log(`  - Running Sum: ${sum} + ${itemTotal} = ${sum + itemTotal}`)
      return sum + itemTotal
    }, 0)
    
    console.log('Total dari semua items:', totalTermasukPajak)
    
    // Set default pajak values (auto calculate)
    const defaultPph = 2 // Default PPH 2% (Pasal 21/23)
    const defaultPpn = 11 // Default PPN 11%
    
    // Hitung nilai sebelum pajak dari total yang sudah termasuk pajak
    // CONTOH PERHITUNGAN:
    // Jika user input total = Rp 1.095.000 (sudah termasuk pajak)
    // Maka: 1.095.000 = nilaiSebelumPajak - (nilaiSebelumPajak × 2%) + (nilaiSebelumPajak × 11%)
    //      1.095.000 = nilaiSebelumPajak × (1 - 0.02 + 0.11)
    //      1.095.000 = nilaiSebelumPajak × 1.09
    //      nilaiSebelumPajak = 1.095.000 ÷ 1.09 = Rp 1.004.587,16
    //      PPH = 1.004.587,16 × 2% = Rp 20.091,74
    //      PPN = 1.004.587,16 × 11% = Rp 110.504,59
    //      Total = 1.004.587,16 - 20.091,74 + 110.504,59 = Rp 1.095.000 ✓
    
    const faktorPajak = 1 - (defaultPph / 100) + (defaultPpn / 100)
    const nilaiSebelumPajak = faktorPajak !== 0 ? totalTermasukPajak / faktorPajak : totalTermasukPajak
    
    const nilaiPph = (nilaiSebelumPajak * defaultPph) / 100
    const nilaiPpn = (nilaiSebelumPajak * defaultPpn) / 100
    
    console.log('Final Calculation:')
    console.log(`  - Faktor Pajak: ${faktorPajak}`)
    console.log(`  - Nilai Sebelum Pajak: ${nilaiSebelumPajak}`)
    console.log(`  - Nilai PPH: ${nilaiPph}`)
    console.log(`  - Nilai PPN: ${nilaiPpn}`)
    console.log(`  - Final Jumlah Harga Setelah Pajak: ${totalTermasukPajak}`)
    console.log('=== RECALCULATE TOTAL WITH ITEMS END ===')
    
    setFormData(prev => {
      console.log('setFormData callback - prev.jumlahHargaSetelahPajak:', prev.jumlahHargaSetelahPajak)
      const newData = {
        ...prev,
        totalHarga: nilaiSebelumPajak, // Ini adalah nilai sebelum pajak (untuk keperluan internal)
        persentasePph: defaultPph,
        persentasePpn: defaultPpn,
        nilaiPph,
        nilaiPpn,
        jumlahHargaSetelahPajak: totalTermasukPajak // Ini adalah total yang diinput user (sudah termasuk pajak)
      }
      console.log('setFormData callback - new.jumlahHargaSetelahPajak:', newData.jumlahHargaSetelahPajak)
      
      return newData
    })
  }

  const recalculateTotal = () => {
    console.log('=== RECALCULATE TOTAL START ===')
    console.log('Current formData.items:', formData.items)
    
    // User input harga barang/jasa SUDAH TERMASUK PAJAK (dihitung manual di luar sistem)
    // Total yang diinput user adalah harga final yang sudah termasuk pajak
    const totalTermasukPajak = formData.items.reduce((sum, item) => {
      const volume = parseFloat(item.volume) || 0
      const harga = parseFloat(item.hargaSatuan) || 0 // Pastikan parsing ke number
      const itemTotal = volume * harga
      console.log(`Item Calculation:`)
      console.log(`  - ID: ${item.id}`)
      console.log(`  - Nama: ${item.namaBarangJasa || 'kosong'}`)
      console.log(`  - Volume (raw): ${item.volume} -> parsed: ${volume}`)
      console.log(`  - Harga (raw): ${item.hargaSatuan} -> parsed: ${harga}`)
      console.log(`  - Item Total: ${itemTotal}`)
      console.log(`  - Running Sum: ${sum} + ${itemTotal} = ${sum + itemTotal}`)
      return sum + itemTotal
    }, 0)
    
    console.log('Total dari semua items:', totalTermasukPajak)
    
    // Set default pajak values (auto calculate)
    const defaultPph = 2 // Default PPH 2% (Pasal 21/23)
    const defaultPpn = 11 // Default PPN 11%
    
    // Hitung nilai sebelum pajak dari total yang sudah termasuk pajak
    // CONTOH PERHITUNGAN:
    // Jika user input total = Rp 1.095.000 (sudah termasuk pajak)
    // Maka: 1.095.000 = nilaiSebelumPajak - (nilaiSebelumPajak × 2%) + (nilaiSebelumPajak × 11%)
    //      1.095.000 = nilaiSebelumPajak × (1 - 0.02 + 0.11)
    //      1.095.000 = nilaiSebelumPajak × 1.09
    //      nilaiSebelumPajak = 1.095.000 ÷ 1.09 = Rp 1.004.587,16
    //      PPH = 1.004.587,16 × 2% = Rp 20.091,74
    //      PPN = 1.004.587,16 × 11% = Rp 110.504,59
    //      Total = 1.004.587,16 - 20.091,74 + 110.504,59 = Rp 1.095.000 ✓
    
    const faktorPajak = 1 - (defaultPph / 100) + (defaultPpn / 100)
    const nilaiSebelumPajak = faktorPajak !== 0 ? totalTermasukPajak / faktorPajak : totalTermasukPajak
    
    const nilaiPph = (nilaiSebelumPajak * defaultPph) / 100
    const nilaiPpn = (nilaiSebelumPajak * defaultPpn) / 100
    
    console.log('Final Calculation:')
    console.log(`  - Faktor Pajak: ${faktorPajak}`)
    console.log(`  - Nilai Sebelum Pajak: ${nilaiSebelumPajak}`)
    console.log(`  - Nilai PPH: ${nilaiPph}`)
    console.log(`  - Nilai PPN: ${nilaiPpn}`)
    console.log(`  - Final Jumlah Harga Setelah Pajak: ${totalTermasukPajak}`)
    console.log('=== RECALCULATE TOTAL END ===')
    
    setFormData(prev => ({
      ...prev,
      totalHarga: nilaiSebelumPajak, // Ini adalah nilai sebelum pajak (untuk keperluan internal)
      persentasePph: defaultPph,
      persentasePpn: defaultPpn,
      nilaiPph,
      nilaiPpn,
      jumlahHargaSetelahPajak: totalTermasukPajak // Ini adalah total yang diinput user (sudah termasuk pajak)
    }))
  }

  const calculatePajak = (totalTermasukPajak: number, persentasePph: number, persentasePpn: number) => {
    // Logika perhitungan pajak: totalTermasukPajak adalah nominal yang sudah termasuk pajak (input user)
    // Hitung nilai sebelum pajak dan nilai pajaknya
    
    // Rumus: totalTermasukPajak = nilaiSebelumPajak - nilaiPph + nilaiPpn
    // Dimana: nilaiPph = nilaiSebelumPajak * (pph/100)
    // Dan: nilaiPpn = nilaiSebelumPajak * (ppn/100)
    // Maka: totalTermasukPajak = nilaiSebelumPajak * (1 - pph/100 + ppn/100)
    
    const faktorPajak = 1 - (persentasePph / 100) + (persentasePpn / 100)
    const nilaiSebelumPajak = faktorPajak !== 0 ? totalTermasukPajak / faktorPajak : totalTermasukPajak
    
    const nilaiPph = (nilaiSebelumPajak * persentasePph) / 100
    const nilaiPpn = (nilaiSebelumPajak * persentasePpn) / 100
    
    return { 
      nilaiSebelumPajak, 
      nilaiPph, 
      nilaiPpn, 
      jumlahSetelahPajak: totalTermasukPajak 
    }
  }

  const generateKeterangan = (item: OrderItem) => {
    const program = programKegiatanList.find(p => p.id === formData.programKegiatanId)
    const opd = opdList.find(o => o.id === formData.opdId)
    
    return `Biaya ${item.namaBarangJasa} - kegiatan/subkegiatan ${program?.namaKegiatan || ''} - Pemda ${opd?.nama || ''} - OPD ${opd?.nama || ''} - Kode Rekening ${program?.kodeRekening || ''}`
  }

  const handleSubmitAdd = async () => {
    // Validasi yang lebih lengkap
    if (!formData.nomorOrder) {
      setError('Nomor order wajib diisi')
      return
    }
    if (!formData.tanggal) {
      setError('Tanggal wajib diisi')
      return
    }
    if (formData.items.length === 0) {
      setError('Minimal satu item belanja wajib diisi')
      return
    }
    
    // Validasi items
    const invalidItem = formData.items.find(item => 
      !item.namaBarangJasa || !item.volume || !item.hargaSatuan
    )
    if (invalidItem) {
      setError('Semua item harus memiliki nama barang/jasa, volume, dan harga satuan')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const submitData = {
        ...formData,
        uraianBelanja: formData.items.map(item => item.namaBarangJasa).join(', ')
      }

      const response = await fetch('/api/order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      })

      if (response.ok) {
        await loadData()
        setShowAddModal(false)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Gagal menambah order')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat menambah order')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmitEdit = async () => {
    if (!selectedOrder) {
      setError('Order tidak ditemukan')
      return
    }
    
    // Validasi yang lebih lengkap
    if (!formData.nomorOrder) {
      setError('Nomor order wajib diisi')
      return
    }
    if (!formData.tanggal) {
      setError('Tanggal wajib diisi')
      return
    }
    if (formData.items.length === 0) {
      setError('Minimal satu item belanja wajib diisi')
      return
    }
    
    // Validasi items
    const invalidItem = formData.items.find(item => 
      !item.namaBarangJasa || !item.volume || !item.hargaSatuan
    )
    if (invalidItem) {
      setError('Semua item harus memiliki nama barang/jasa, volume, dan harga satuan')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const submitData = {
        ...formData,
        uraianBelanja: formData.items.map(item => item.namaBarangJasa).join(', ')
      }

      const response = await fetch(`/api/order/${selectedOrder.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      })

      if (response.ok) {
        await loadData()
        setShowEditModal(false)
      } else {
        const errorData = await response.json()
        console.error('Update order error:', errorData)
        setError(errorData.error || errorData.details || 'Gagal mengupdate order')
      }
    } catch (error) {
      console.error('Update order catch error:', error)
      setError('Terjadi kesalahan saat mengupdate order. Silakan coba lagi.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!selectedOrder) return

    setIsSubmitting(true)

    try {
      const response = await fetch(`/api/order/${selectedOrder.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await loadData()
        setShowDeleteModal(false)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Gagal menghapus order')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat menghapus order')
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
              <p className="text-gray-600">Memuat data order...</p>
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
            <h1 className="text-2xl font-bold text-gray-900">Manajemen Order</h1>
            <p className="text-gray-600">Kelola data order pembelian</p>
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAddOrder}>
            <Plus className="mr-2 h-4 w-4" />
            Buat Order Baru
          </Button>
        </div>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center space-x-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Cari berdasarkan nomor, pihak ketiga, atau kegiatan..."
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

        {/* Order Table */}
        <Card>
          <CardHeader>
            <CardTitle>Daftar Order</CardTitle>
            <CardDescription>Total {filteredOrder.length} order</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Informasi Order</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Pihak Ketiga</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Total</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrder.map((order) => (
                    <tr key={order.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <FileText className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <p className="font-medium text-gray-900">{order.nomorOrder}</p>
                              <Badge variant="outline">{order.tanggal.split('T')[0]}</Badge>
                            </div>
                            <p className="text-sm text-gray-500 mt-1">{order.items?.length || 0} item</p>
                            {order.programKegiatan && (
                              <p className="text-sm text-gray-400">{order.programKegiatan.namaKegiatan}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <span className="text-sm text-gray-900">{order.pihakKetiga?.namaPerusahaan || '-'}</span>
                          {order.alamatCv && (
                            <p className="text-xs text-gray-500">{order.alamatCv}</p>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="space-y-1">
                          <div className="text-sm font-medium">{formatCurrency(order.jumlahHargaSetelahPajak)}</div>
                          {order.totalHarga !== order.jumlahHargaSetelahPajak && (
                            <div className="text-xs text-gray-500">
                              Sebelum pajak: {formatCurrency(order.totalHarga)}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getStatusColor(order.statusRealisasi)}>
                          {order.statusRealisasi === 'pending' ? 'Pending' : 'Realisasi'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm" onClick={() => handleViewOrder(order)} title="View">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleEditOrder(order)} title="Edit">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handlePrintOrder(order)}
                            disabled={isGeneratingPDF}
                            title="Print"
                          >
                            {isGeneratingPDF ? (
                              <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600"></div>
                            ) : (
                              <Printer className="h-4 w-4" />
                            )}
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDeleteOrder(order)} title="Delete" className="text-red-600 hover:text-red-700">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Add Order Modal */}
        <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
          <DialogContent key="add-modal-fixed" className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Buat Order Baru</DialogTitle>
              <DialogDescription>
                Isi data order pembelian dengan lengkap
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Informasi Umum */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="nomorOrder">Nomor Order</Label>
                  <Input
                    id="nomorOrder"
                    value={formData.nomorOrder}
                    onChange={(e) => setFormData(prev => ({ ...prev, nomorOrder: e.target.value }))}
                    placeholder="Contoh: ORD-2024-001"
                  />
                </div>
                <div>
                  <Label htmlFor="tanggal">Tanggal</Label>
                  <Input
                    id="tanggal"
                    type="date"
                    value={formData.tanggal}
                    onChange={(e) => setFormData(prev => ({ ...prev, tanggal: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="pihakKetiga">Pihak Ketiga</Label>
                  <Select value={formData.pihakKetigaId} onValueChange={handlePihakKetigaChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih pihak ketiga" />
                    </SelectTrigger>
                    <SelectContent>
                      {pihakKetigaList.map((pihakKetiga) => (
                        <SelectItem key={pihakKetiga.id} value={pihakKetiga.id}>
                          {pihakKetiga.namaPerusahaan}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="alamatCv">Alamat Perusahaan</Label>
                  <Textarea
                    id="alamatCv"
                    value={formData.alamatCv}
                    onChange={(e) => setFormData(prev => ({ ...prev, alamatCv: e.target.value }))}
                    placeholder="Alamat akan terisi otomatis dari data pihak ketiga"
                    rows={2}
                  />
                </div>
                <div>
                  <Label htmlFor="programKegiatan">Program Kegiatan</Label>
                  <Select value={formData.programKegiatanId} onValueChange={(value) => setFormData(prev => ({ ...prev, programKegiatanId: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih program kegiatan" />
                    </SelectTrigger>
                    <SelectContent>
                      {programKegiatanList.map((program) => (
                        <SelectItem key={program.id} value={program.id}>
                          {program.namaKegiatan}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="opd">OPD</Label>
                  <Select value={formData.opdId} onValueChange={(value) => setFormData(prev => ({ ...prev, opdId: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih OPD" />
                    </SelectTrigger>
                    <SelectContent>
                      {opdList.map((opd) => (
                        <SelectItem key={opd.id} value={opd.id}>
                          {opd.nama}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Items Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Label className="text-base font-semibold">Detail Barang/Jasa</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addItem}>
                    <Plus className="h-4 w-4 mr-2" />
                    Tambah Item
                  </Button>
                </div>
                
                {formData.items.length === 0 ? (
                  <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                    <p className="text-gray-500">Belum ada item barang/jasa</p>
                    <Button type="button" variant="outline" size="sm" className="mt-2" onClick={addItem}>
                      <Plus className="h-4 w-4 mr-2" />
                      Tambah Item Pertama
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {formData.items.map((item, index) => (
                      <Card key={item.id} className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <Label className="font-medium">Item {index + 1}</Label>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem(item.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          <div>
                            <Label htmlFor={`pekerjaan-${item.id}`}>Pekerjaan</Label>
                            <Input
                              id={`pekerjaan-${item.id}`}
                              value={item.pekerjaan}
                              onChange={(e) => updateItem(item.id, 'pekerjaan', e.target.value)}
                              placeholder="Jenis pekerjaan"
                            />
                          </div>
                          <div className="md:col-span-2 lg:col-span-1">
                            <Label htmlFor={`namaBarang-${item.id}`}>Nama Barang/Jasa</Label>
                            <Input
                              id={`namaBarang-${item.id}`}
                              value={item.namaBarangJasa}
                              onChange={(e) => updateItem(item.id, 'namaBarangJasa', e.target.value)}
                              placeholder="Nama barang atau jasa"
                            />
                          </div>
                          <div>
                            <Label htmlFor={`volume-${item.id}`}>Volume</Label>
                            <Input
                              id={`volume-${item.id}`}
                              value={item.volume}
                              onChange={(e) => updateItem(item.id, 'volume', e.target.value)}
                              placeholder="Contoh: 1, 10, 100"
                            />
                          </div>
                          <div>
                            <Label htmlFor={`satuan-${item.id}`}>Satuan</Label>
                            <Input
                              id={`satuan-${item.id}`}
                              value={item.satuan}
                              onChange={(e) => updateItem(item.id, 'satuan', e.target.value)}
                              placeholder="Contoh: Unit, Pcs, Lusin"
                            />
                          </div>
                          <div>
                            <Label htmlFor={`harga-${item.id}`}>Harga Satuan</Label>
                            <Input
                              id={`harga-${item.id}`}
                              type="number"
                              value={item.hargaSatuan === 0 ? '' : item.hargaSatuan}
                              onChange={(e) => {
                                const rawValue = e.target.value;
                                console.log(`Input change - raw value: ${rawValue}`);
                                const parsedValue = rawValue === '' ? 0 : parseInt(rawValue, 10) || 0;
                                console.log(`Input change - parsed value: ${parsedValue}`);
                                updateItem(item.id, 'hargaSatuan', parsedValue);
                              }}
                              placeholder=""
                            />
                          </div>
                          <div>
                            <Label htmlFor={`jumlah-${item.id}`}>Jumlah</Label>
                            <Input
                              id={`jumlah-${item.id}`}
                              value={formatCurrency((parseFloat(item.volume) || 0) * item.hargaSatuan)}
                              readOnly
                              className="bg-gray-50"
                            />
                          </div>
                          <div className="md:col-span-2 lg:col-span-3">
                            <Label htmlFor={`keterangan-${item.id}`}>Keterangan</Label>
                            <Textarea
                              id={`keterangan-${item.id}`}
                              value={item.keterangan}
                              onChange={(e) => updateItem(item.id, 'keterangan', e.target.value)}
                              placeholder={generateKeterangan(item)}
                              rows={2}
                            />
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              {/* Pajak Section - Hidden (Auto Calculate) */}
              <div className="hidden">
                <div>
                  <Label htmlFor="totalHarga">Total Harga Order</Label>
                  <Input
                    id="totalHarga"
                    value={formatCurrency(formData.jumlahHargaSetelahPajak)}
                    readOnly
                    className="bg-gray-50 font-semibold text-blue-600"
                  />
                </div>
                <div>
                  <Label htmlFor="persentasePph">PPH (%)</Label>
                  <Input
                    id="persentasePph"
                    type="number"
                    value={formData.persentasePph}
                    onChange={(e) => {
                      const value = parseFloat(e.target.value) || 0
                      setFormData(prev => ({ ...prev, persentasePph: value }))
                      const { nilaiSebelumPajak, nilaiPph, nilaiPpn, jumlahSetelahPajak } = calculatePajak(
                        formData.jumlahHargaSetelahPajak,
                        value,
                        formData.persentasePpn
                      )
                      setFormData(prev => ({
                        ...prev,
                        totalHarga: nilaiSebelumPajak,
                        nilaiPph,
                        nilaiPpn,
                        jumlahHargaSetelahPajak: jumlahSetelahPajak
                      }))
                    }}
                  />
                </div>
                <div>
                  <Label htmlFor="persentasePpn">PPN (%)</Label>
                  <Input
                    id="persentasePpn"
                    type="number"
                    value={formData.persentasePpn}
                    onChange={(e) => {
                      const value = parseFloat(e.target.value) || 0
                      setFormData(prev => ({ ...prev, persentasePpn: value }))
                      const { nilaiSebelumPajak, nilaiPph, nilaiPpn, jumlahSetelahPajak } = calculatePajak(
                        formData.jumlahHargaSetelahPajak,
                        formData.persentasePph,
                        value
                      )
                      setFormData(prev => ({
                        ...prev,
                        totalHarga: nilaiSebelumPajak,
                        nilaiPph,
                        nilaiPpn,
                        jumlahHargaSetelahPajak: jumlahSetelahPajak
                      }))
                    }}
                  />
                </div>
                <div>
                  <Label htmlFor="jumlahSetelahPajak">Jumlah Setelah Pajak</Label>
                  <Input
                    id="jumlahSetelahPajak"
                    value={formatCurrency(formData.jumlahHargaSetelahPajak)}
                    readOnly
                    className="bg-gray-50"
                  />
                </div>
                <div>
                  <Label>Nilai Sebelum Pajak</Label>
                  <Input
                    value={formatCurrency(formData.jumlahHargaSetelahPajak > 0 ? 
                      (formData.jumlahHargaSetelahPajak / (1 - (formData.persentasePph / 100) + (formData.persentasePpn / 100))) : 
                      0)}
                    readOnly
                    className="bg-gray-50"
                  />
                </div>
              </div>

              {/* Total Harga Display */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-center">
                  <Label className="text-lg font-semibold">Total Harga Order</Label>
                  <div className="text-2xl font-bold text-blue-600 mt-2">
                    {formatCurrency(formData.jumlahHargaSetelahPajak)}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    *Sudah termasuk PPH dan PPN
                  </p>
                  {/* Breakdown Harga */}
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <span className="text-gray-500">Sebelum Pajak:</span>
                        <div className="font-medium">{formatCurrency(formData.totalHarga)}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">PPH ({formData.persentasePph}%):</span>
                        <div className="font-medium text-red-600">{formatCurrency(formData.nilaiPph)}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">PPN ({formData.persentasePpn}%):</span>
                        <div className="font-medium text-green-600">{formatCurrency(formData.nilaiPpn)}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pejabat Section - Sesuai Format Cetak */}
              <div className="space-y-8">
                <div className="text-lg font-semibold text-center">Penanggung Jawab Order</div>
                
                {/* Semua field diatur vertikal dan tengah */}
                <div className="space-y-8">
                  {/* Pejabat Pelaksana Teknis Kegiatan - Tengah */}
                  <div className="flex justify-center">
                    <div className="w-full lg:w-1/2 space-y-2">
                      <Label htmlFor="pejabatTeknis" className="font-medium text-base text-center block">
                        Pejabat Pelaksana Teknis Kegiatan
                      </Label>
                      <Select value={formData.pejabatTeknisId} onValueChange={(value) => setFormData(prev => ({ ...prev, pejabatTeknisId: value }))}>
                        <SelectTrigger className="text-center" style={{ textAlign: 'center', justifyContent: 'center' }}>
                          <SelectValue placeholder="Pilih pejabat pelaksana teknis kegiatan" style={{ textAlign: 'center', textAlignLast: 'center' }} />
                        </SelectTrigger>
                        <SelectContent>
                          {pegawaiList
                            .filter(pegawai => pegawai.position.toLowerCase().includes('teknis') || pegawai.position.toLowerCase().includes('ppk') || pegawai.position.toLowerCase().includes('pelaksana'))
                            .map((pegawai) => (
                            <SelectItem key={pegawai.id} value={pegawai.id}>
                              <div className="flex flex-col">
                                <span className="font-medium">{pegawai.name}</span>
                                <span className="text-xs text-gray-500">{pegawai.position}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  {/* Kepala OPD - Tengah */}
                  <div className="flex justify-center">
                    <div className="w-full lg:w-1/2 space-y-2">
                      <Label htmlFor="kepalaOpd" className="font-medium text-base text-center block">
                        Kepala OPD
                      </Label>
                      <Select value={formData.kepalaOpdId} onValueChange={(value) => setFormData(prev => ({ ...prev, kepalaOpdId: value }))}>
                        <SelectTrigger className="text-center" style={{ textAlign: 'center', justifyContent: 'center' }}>
                          <SelectValue placeholder="Pilih kepala OPD" style={{ textAlign: 'center', textAlignLast: 'center' }} />
                        </SelectTrigger>
                        <SelectContent>
                          {pegawaiList
                            .filter(pegawai => pegawai.position.toLowerCase().includes('kepala') || pegawai.position.toLowerCase().includes('kadis') || pegawai.position.toLowerCase().includes('sekretaris'))
                            .map((pegawai) => (
                            <SelectItem key={pegawai.id} value={pegawai.id}>
                              <div className="flex flex-col">
                                <span className="font-medium">{pegawai.name}</span>
                                <span className="text-xs text-gray-500">{pegawai.position}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  {/* Pihak Ketiga - Opsional - Tengah */}
                  <div className="flex justify-center">
                    <div className="w-full lg:w-1/2 space-y-2">
                      <Label htmlFor="pihakKetigaPenanggungJawab" className="font-medium text-base text-center block">
                        Pihak Ketiga <span className="text-gray-400 font-normal">(Opsional)</span>
                      </Label>
                      <Select value={formData.pengurusBarangId} onValueChange={(value) => setFormData(prev => ({ ...prev, pengurusBarangId: value }))}>
                        <SelectTrigger className="text-center" style={{ textAlign: 'center', justifyContent: 'center' }}>
                          <SelectValue placeholder="Pilih pihak ketiga" style={{ textAlign: 'center', textAlignLast: 'center' }} />
                        </SelectTrigger>
                        <SelectContent>
                          {pihakKetigaList.map((pihakKetiga) => (
                            <SelectItem key={pihakKetiga.id} value={pihakKetiga.id}>
                              <div className="flex flex-col">
                                <span className="font-medium">{pihakKetiga.namaPerusahaan}</span>
                                <span className="text-xs text-gray-500">{pihakKetiga.namaPimpinan}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-3 rounded-lg">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddModal(false)}>
                Batal
              </Button>
              <Button onClick={handleSubmitAdd} disabled={isSubmitting}>
                {isSubmitting ? 'Menyimpan...' : 'Simpan Order'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* View Order Modal */}
        <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Detail Order</DialogTitle>
            </DialogHeader>
            
            {selectedOrder && (
              <div className="space-y-6">
                {/* Informasi Umum */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="font-medium">Nomor Order</Label>
                    <p className="text-sm text-gray-600">{selectedOrder.nomorOrder}</p>
                  </div>
                  <div>
                    <Label className="font-medium">Tanggal</Label>
                    <p className="text-sm text-gray-600">{selectedOrder.tanggal.split('T')[0]}</p>
                  </div>
                  <div>
                    <Label className="font-medium">Pihak Ketiga</Label>
                    <p className="text-sm text-gray-600">{selectedOrder.pihakKetiga?.namaPerusahaan}</p>
                    <p className="text-xs text-gray-500">{selectedOrder.alamatCv}</p>
                  </div>
                  <div>
                    <Label className="font-medium">Program Kegiatan</Label>
                    <p className="text-sm text-gray-600">{selectedOrder.programKegiatan?.namaKegiatan}</p>
                  </div>
                </div>

                {/* Items */}
                <div>
                  <Label className="font-medium text-base">Detail Barang/Jasa</Label>
                  <div className="mt-2 space-y-2">
                    {selectedOrder.items?.map((item, index) => (
                      <Card key={item.id} className="p-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 text-sm">
                          <div>
                            <span className="font-medium">Pekerjaan:</span>
                            <p className="text-gray-600">{item.pekerjaan}</p>
                          </div>
                          <div>
                            <span className="font-medium">Barang/Jasa:</span>
                            <p className="text-gray-600">{item.namaBarangJasa}</p>
                          </div>
                          <div>
                            <span className="font-medium">Volume:</span>
                            <p className="text-gray-600">{item.volume}</p>
                          </div>
                          <div>
                            <span className="font-medium">Satuan:</span>
                            <p className="text-gray-600">{item.satuan || '-'}</p>
                          </div>
                          <div>
                            <span className="font-medium">Harga:</span>
                            <p className="text-gray-600">{formatCurrency(item.hargaSatuan)}</p>
                          </div>
                          <div className="md:col-span-2 lg:col-span-5">
                            <span className="font-medium">Keterangan:</span>
                            <p className="text-gray-600">{item.keterangan}</p>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Total */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label className="font-medium">Total Harga</Label>
                    <p className="text-sm text-gray-600">{formatCurrency(selectedOrder.totalHarga)}</p>
                  </div>
                  <div>
                    <Label className="font-medium">PPH ({selectedOrder.persentasePph}%)</Label>
                    <p className="text-sm text-gray-600">{formatCurrency(selectedOrder.nilaiPph)}</p>
                  </div>
                  <div>
                    <Label className="font-medium">Total Setelah Pajak</Label>
                    <p className="text-sm font-semibold">{formatCurrency(selectedOrder.jumlahHargaSetelahPajak)}</p>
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

        {/* Edit Order Modal */}
        <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Order</DialogTitle>
              <DialogDescription>
                Perbarui data order pembelian
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Informasi Umum */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-nomorOrder">Nomor Order</Label>
                  <Input
                    id="edit-nomorOrder"
                    value={formData.nomorOrder}
                    onChange={(e) => setFormData(prev => ({ ...prev, nomorOrder: e.target.value }))}
                    placeholder="Contoh: ORD-2024-001"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-tanggal">Tanggal</Label>
                  <Input
                    id="edit-tanggal"
                    type="date"
                    value={formData.tanggal}
                    onChange={(e) => setFormData(prev => ({ ...prev, tanggal: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-pihakKetiga">Pihak Ketiga</Label>
                  <Select value={formData.pihakKetigaId} onValueChange={handlePihakKetigaChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih pihak ketiga" />
                    </SelectTrigger>
                    <SelectContent>
                      {pihakKetigaList.map((pihakKetiga) => (
                        <SelectItem key={pihakKetiga.id} value={pihakKetiga.id}>
                          {pihakKetiga.namaPerusahaan}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-alamatCv">Alamat</Label>
                  <Input
                    id="edit-alamatCv"
                    value={formData.alamatCv}
                    onChange={(e) => setFormData(prev => ({ ...prev, alamatCv: e.target.value }))}
                    placeholder="Alamat otomatis terisi"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-programKegiatan">Program Kegiatan</Label>
                  <Select value={formData.programKegiatanId} onValueChange={(value) => setFormData(prev => ({ ...prev, programKegiatanId: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih program kegiatan" />
                    </SelectTrigger>
                    <SelectContent>
                      {programKegiatanList.map((program) => (
                        <SelectItem key={program.id} value={program.id}>
                          {program.namaKegiatan}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-opd">OPD</Label>
                  <Select value={formData.opdId} onValueChange={(value) => setFormData(prev => ({ ...prev, opdId: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih OPD" />
                    </SelectTrigger>
                    <SelectContent>
                      {opdList.map((opd) => (
                        <SelectItem key={opd.id} value={opd.id}>
                          {opd.nama}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Items Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Label className="font-medium text-base">Detail Barang/Jasa</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addItem}>
                    <Plus className="h-4 w-4 mr-2" />
                    Tambah Item
                  </Button>
                </div>
                
                {formData.items.length === 0 ? (
                  <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                    <p className="text-gray-500">Belum ada item barang/jasa</p>
                    <Button type="button" variant="outline" size="sm" className="mt-2" onClick={addItem}>
                      <Plus className="h-4 w-4 mr-2" />
                      Tambah Item Pertama
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {formData.items.map((item, index) => (
                      <Card key={item.id} className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <Label className="font-medium">Item {index + 1}</Label>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem(item.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          <div>
                            <Label htmlFor={`edit-pekerjaan-${item.id}`}>Pekerjaan</Label>
                            <Input
                              id={`edit-pekerjaan-${item.id}`}
                              value={item.pekerjaan}
                              onChange={(e) => updateItem(item.id, 'pekerjaan', e.target.value)}
                              placeholder="Jenis pekerjaan"
                            />
                          </div>
                          <div className="md:col-span-2 lg:col-span-1">
                            <Label htmlFor={`edit-namaBarang-${item.id}`}>Nama Barang/Jasa</Label>
                            <Input
                              id={`edit-namaBarang-${item.id}`}
                              value={item.namaBarangJasa}
                              onChange={(e) => updateItem(item.id, 'namaBarangJasa', e.target.value)}
                              placeholder="Nama barang atau jasa"
                            />
                          </div>
                          <div>
                            <Label htmlFor={`edit-volume-${item.id}`}>Volume</Label>
                            <Input
                              id={`edit-volume-${item.id}`}
                              value={item.volume}
                              onChange={(e) => updateItem(item.id, 'volume', e.target.value)}
                              placeholder="Contoh: 1, 10, 100"
                            />
                          </div>
                          <div>
                            <Label htmlFor={`edit-satuan-${item.id}`}>Satuan</Label>
                            <Input
                              id={`edit-satuan-${item.id}`}
                              value={item.satuan}
                              onChange={(e) => updateItem(item.id, 'satuan', e.target.value)}
                              placeholder="Contoh: Unit, Pcs, Lusin"
                            />
                          </div>
                          <div>
                            <Label htmlFor={`edit-harga-${item.id}`}>Harga Satuan</Label>
                            <Input
                              id={`edit-harga-${item.id}`}
                              type="number"
                              value={item.hargaSatuan === 0 ? '' : item.hargaSatuan}
                              onChange={(e) => {
                                const rawValue = e.target.value;
                                console.log(`Edit Input change - raw value: ${rawValue}`);
                                const parsedValue = rawValue === '' ? 0 : parseInt(rawValue, 10) || 0;
                                console.log(`Edit Input change - parsed value: ${parsedValue}`);
                                updateItem(item.id, 'hargaSatuan', parsedValue);
                              }}
                              placeholder=""
                            />
                          </div>
                          <div>
                            <Label htmlFor={`edit-jumlah-${item.id}`}>Jumlah</Label>
                            <Input
                              id={`edit-jumlah-${item.id}`}
                              value={formatCurrency((parseFloat(item.volume) || 0) * item.hargaSatuan)}
                              readOnly
                              className="bg-gray-50"
                            />
                          </div>
                          <div className="md:col-span-2 lg:col-span-3">
                            <Label htmlFor={`edit-keterangan-${item.id}`}>Keterangan</Label>
                            <Textarea
                              id={`edit-keterangan-${item.id}`}
                              value={item.keterangan}
                              onChange={(e) => updateItem(item.id, 'keterangan', e.target.value)}
                              placeholder={generateKeterangan(item)}
                              rows={2}
                            />
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              {/* Pajak Section - Hidden (Auto Calculate) */}
              <div className="hidden">
                <div>
                  <Label htmlFor="edit-totalHarga">Total Harga Order</Label>
                  <Input
                    id="edit-totalHarga"
                    value={formatCurrency(formData.jumlahHargaSetelahPajak)}
                    readOnly
                    className="bg-gray-50 font-semibold text-blue-600"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-persentasePph">PPH (%)</Label>
                  <Input
                    id="edit-persentasePph"
                    type="number"
                    value={formData.persentasePph}
                    onChange={(e) => {
                      const value = parseFloat(e.target.value) || 0
                      setFormData(prev => ({ ...prev, persentasePph: value }))
                      const { nilaiSebelumPajak, nilaiPph, nilaiPpn, jumlahSetelahPajak } = calculatePajak(
                        formData.jumlahHargaSetelahPajak,
                        value,
                        formData.persentasePpn
                      )
                      setFormData(prev => ({
                        ...prev,
                        totalHarga: nilaiSebelumPajak,
                        nilaiPph,
                        nilaiPpn,
                        jumlahHargaSetelahPajak: jumlahSetelahPajak
                      }))
                    }}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-persentasePpn">PPN (%)</Label>
                  <Input
                    id="edit-persentasePpn"
                    type="number"
                    value={formData.persentasePpn}
                    onChange={(e) => {
                      const value = parseFloat(e.target.value) || 0
                      setFormData(prev => ({ ...prev, persentasePpn: value }))
                      const { nilaiSebelumPajak, nilaiPph, nilaiPpn, jumlahSetelahPajak } = calculatePajak(
                        formData.jumlahHargaSetelahPajak,
                        formData.persentasePph,
                        value
                      )
                      setFormData(prev => ({
                        ...prev,
                        totalHarga: nilaiSebelumPajak,
                        nilaiPph,
                        nilaiPpn,
                        jumlahHargaSetelahPajak: jumlahSetelahPajak
                      }))
                    }}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-jumlahSetelahPajak">Jumlah Setelah Pajak</Label>
                  <Input
                    id="edit-jumlahSetelahPajak"
                    value={formatCurrency(formData.jumlahHargaSetelahPajak)}
                    readOnly
                    className="bg-gray-50"
                  />
                </div>
                <div>
                  <Label>Nilai Sebelum Pajak</Label>
                  <Input
                    value={formatCurrency(formData.jumlahHargaSetelahPajak > 0 ? 
                      (formData.jumlahHargaSetelahPajak / (1 - (formData.persentasePph / 100) + (formData.persentasePpn / 100))) : 
                      0)}
                    readOnly
                    className="bg-gray-50"
                  />
                </div>
              </div>

              {/* Total Harga Display */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-center">
                  <Label className="text-lg font-semibold">Total Harga Order</Label>
                  <div className="text-2xl font-bold text-blue-600 mt-2">
                    {formatCurrency(formData.jumlahHargaSetelahPajak)}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    *Sudah termasuk PPH dan PPN
                  </p>
                  {/* Breakdown Harga */}
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <span className="text-gray-500">Sebelum Pajak:</span>
                        <div className="font-medium">{formatCurrency(formData.totalHarga)}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">PPH ({formData.persentasePph}%):</span>
                        <div className="font-medium text-red-600">{formatCurrency(formData.nilaiPph)}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">PPN ({formData.persentasePpn}%):</span>
                        <div className="font-medium text-green-600">{formatCurrency(formData.nilaiPpn)}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pejabat Section - Sesuai Format Cetak */}
              <div className="space-y-8">
                <div className="text-lg font-semibold text-center">Penanggung Jawab Order</div>
                
                {/* Semua field diatur vertikal dan tengah */}
                <div className="space-y-8">
                  {/* Pejabat Pelaksana Teknis Kegiatan - Tengah */}
                  <div className="flex justify-center">
                    <div className="w-full lg:w-1/2 space-y-2">
                      <Label htmlFor="edit-pejabatTeknis" className="font-medium text-base text-center block">
                        Pejabat Pelaksana Teknis Kegiatan
                      </Label>
                      <Select value={formData.pejabatTeknisId} onValueChange={(value) => setFormData(prev => ({ ...prev, pejabatTeknisId: value }))}>
                        <SelectTrigger className="text-center" style={{ textAlign: 'center', justifyContent: 'center' }}>
                          <SelectValue placeholder="Pilih pejabat pelaksana teknis kegiatan" style={{ textAlign: 'center', textAlignLast: 'center' }} />
                        </SelectTrigger>
                        <SelectContent>
                          {pegawaiList
                            .filter(pegawai => pegawai.position.toLowerCase().includes('teknis') || pegawai.position.toLowerCase().includes('ppk') || pegawai.position.toLowerCase().includes('pelaksana'))
                            .map((pegawai) => (
                            <SelectItem key={pegawai.id} value={pegawai.id}>
                              <div className="flex flex-col">
                                <span className="font-medium">{pegawai.name}</span>
                                <span className="text-xs text-gray-500">{pegawai.position}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  {/* Kepala OPD - Tengah */}
                  <div className="flex justify-center">
                    <div className="w-full lg:w-1/2 space-y-2">
                      <Label htmlFor="edit-kepalaOpd" className="font-medium text-base text-center block">
                        Kepala OPD
                      </Label>
                      <Select value={formData.kepalaOpdId} onValueChange={(value) => setFormData(prev => ({ ...prev, kepalaOpdId: value }))}>
                        <SelectTrigger className="text-center" style={{ textAlign: 'center', justifyContent: 'center' }}>
                          <SelectValue placeholder="Pilih kepala OPD" style={{ textAlign: 'center', textAlignLast: 'center' }} />
                        </SelectTrigger>
                        <SelectContent>
                          {pegawaiList
                            .filter(pegawai => pegawai.position.toLowerCase().includes('kepala') || pegawai.position.toLowerCase().includes('kadis') || pegawai.position.toLowerCase().includes('sekretaris'))
                            .map((pegawai) => (
                            <SelectItem key={pegawai.id} value={pegawai.id}>
                              <div className="flex flex-col">
                                <span className="font-medium">{pegawai.name}</span>
                                <span className="text-xs text-gray-500">{pegawai.position}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  {/* Pihak Ketiga - Opsional - Tengah */}
                  <div className="flex justify-center">
                    <div className="w-full lg:w-1/2 space-y-2">
                      <Label htmlFor="edit-pihakKetigaPenanggungJawab" className="font-medium text-base text-center block">
                        Pihak Ketiga <span className="text-gray-400 font-normal">(Opsional)</span>
                      </Label>
                      <Select value={formData.pengurusBarangId} onValueChange={(value) => setFormData(prev => ({ ...prev, pengurusBarangId: value }))}>
                        <SelectTrigger className="text-center" style={{ textAlign: 'center', justifyContent: 'center' }}>
                          <SelectValue placeholder="Pilih pihak ketiga" style={{ textAlign: 'center', textAlignLast: 'center' }} />
                        </SelectTrigger>
                        <SelectContent>
                          {pihakKetigaList.map((pihakKetiga) => (
                            <SelectItem key={pihakKetiga.id} value={pihakKetiga.id}>
                              <div className="flex flex-col">
                                <span className="font-medium">{pihakKetiga.namaPerusahaan}</span>
                                <span className="text-xs text-gray-500">{pihakKetiga.namaPimpinan}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-3 rounded-lg">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowEditModal(false)}>
                Batal
              </Button>
              <Button onClick={handleSubmitEdit} disabled={isSubmitting}>
                {isSubmitting ? 'Menyimpan...' : 'Update'}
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
                Apakah Anda yakin ingin menghapus order "{selectedOrder?.nomorOrder}"? Tindakan ini tidak dapat dibatalkan.
              </DialogDescription>
            </DialogHeader>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDeleteModal(false)}>
                Batal
              </Button>
              <Button variant="destructive" onClick={handleConfirmDelete} disabled={isSubmitting}>
                {isSubmitting ? 'Menghapus...' : 'Hapus'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  )
}