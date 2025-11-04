'use client'

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Upload, FileText, Download, Trash2, Eye, CheckCircle, AlertCircle, Plus, Calendar, DollarSign } from 'lucide-react'
import Layout from '@/components/layout'
import { toast } from '@/hooks/use-toast'

interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
  uploadedAt: Date
  status: 'uploading' | 'completed' | 'error'
  progress: number
  error?: string
  metadata?: {
    tanggal: string
    keterangan: string
    jumlah: number
    tipe: 'debit' | 'kredit'
    saldo?: number
  }
}

export default function UploadRekeningKoranPage() {
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null)
  const [isMetadataModalOpen, setIsMetadataModalOpen] = useState(false)
  const [currentFile, setCurrentFile] = useState<File | null>(null)
  const [formData, setFormData] = useState({
    tanggal: new Date().toISOString().split('T')[0],
    keterangan: '',
    jumlah: '',
    tipe: 'debit' as 'debit' | 'kredit',
    saldo: ''
  })

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const droppedFiles = e.dataTransfer.files
    if (droppedFiles.length > 0) {
      handleFileSelect(droppedFiles)
    }
  }, [])

  const handleFileSelect = (fileList: FileList) => {
    const allowedFiles = Array.from(fileList).filter(file => 
      file.type === 'application/pdf' || 
      file.type === 'image/jpeg' || 
      file.type === 'image/jpg' || 
      file.type === 'image/png'
    )

    if (allowedFiles.length === 0) {
      toast({
        title: 'Error',
        description: 'Hanya file PDF, JPG, JPEG, atau PNG yang diperbolehkan',
        variant: 'destructive'
      })
      return
    }

    setSelectedFiles(fileList)
    
    // Add files to upload list
    const newFiles: UploadedFile[] = allowedFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      type: file.type,
      uploadedAt: new Date(),
      status: 'uploading' as const,
      progress: 0
    }))

    setFiles(prev => [...prev, ...newFiles])
    
    // Simulate upload process
    newFiles.forEach((fileObj, index) => {
      simulateUpload(fileObj.id, allowedFiles[index])
    })
  }

  const simulateUpload = (fileId: string, file: File) => {
    let progress = 0
    const interval = setInterval(() => {
      progress += Math.random() * 30
      if (progress >= 100) {
        progress = 100
        clearInterval(interval)
        
        setFiles(prev => prev.map(f => 
          f.id === fileId 
            ? { ...f, status: 'completed', progress: 100 }
            : f
        ))

        toast({
          title: 'Berhasil',
          description: `File ${file.name} berhasil diunggah`
        })
      } else {
        setFiles(prev => prev.map(f => 
          f.id === fileId 
            ? { ...f, progress }
            : f
        ))
      }
    }, 500)
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileSelect(e.target.files)
    }
  }

  const openMetadataModal = (file: File) => {
    setCurrentFile(file)
    setIsMetadataModalOpen(true)
  }

  const handleMetadataSubmit = () => {
    if (!currentFile) return

    const newFile: UploadedFile = {
      id: Math.random().toString(36).substr(2, 9),
      name: currentFile.name,
      size: currentFile.size,
      type: currentFile.type,
      uploadedAt: new Date(),
      status: 'uploading' as const,
      progress: 0,
      metadata: {
        tanggal: formData.tanggal,
        keterangan: formData.keterangan,
        jumlah: parseFloat(formData.jumlah) || 0,
        tipe: formData.tipe,
        saldo: parseFloat(formData.saldo) || undefined
      }
    }

    setFiles(prev => [...prev, newFile])
    simulateUpload(newFile.id, currentFile)
    
    // Reset form
    setFormData({
      tanggal: new Date().toISOString().split('T')[0],
      keterangan: '',
      jumlah: '',
      tipe: 'debit',
      saldo: ''
    })
    setIsMetadataModalOpen(false)
    setCurrentFile(null)
  }

  const removeFile = (fileId: string) => {
    setFiles(prev => prev.filter(f => f.id !== fileId))
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR'
    }).format(amount)
  }

  const getStatusIcon = (status: UploadedFile['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      default:
        return <Upload className="h-4 w-4 text-blue-500" />
    }
  }

  const getStatusBadge = (status: UploadedFile['status']) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">Selesai</Badge>
      case 'error':
        return <Badge variant="destructive">Error</Badge>
      default:
        return <Badge className="bg-blue-100 text-blue-800">Mengunggah</Badge>
    }
  }

  return (
    <Layout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Upload Rekening Koran</h1>
          <p className="text-muted-foreground">
            Unggah dokumen rekening koran untuk keperluan monitoring dan laporan
          </p>
        </div>

        {/* Upload Area */}
        <Card>
          <CardHeader>
            <CardTitle>Unggah Dokumen Rekening Koran</CardTitle>
            <CardDescription>
              Seret dan lepas file ke area ini atau klik untuk memilih file
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                isDragging 
                  ? 'border-primary bg-primary/5' 
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <div className="space-y-2">
                <p className="text-lg font-medium">
                  {isDragging ? 'Lepkan file di sini' : 'Seret file ke sini'}
                </p>
                <p className="text-sm text-muted-foreground">
                  atau klik untuk memilih file dari komputer
                </p>
              </div>
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileInputChange}
                className="hidden"
                id="file-upload"
              />
              <div className="flex gap-2 mt-4 justify-center">
                <Button 
                  variant="outline" 
                  onClick={() => document.getElementById('file-upload')?.click()}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  Pilih File
                </Button>
                <Button 
                  onClick={() => document.getElementById('file-upload')?.click()}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Upload dengan Metadata
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Format yang didukung: PDF, JPG, JPEG, PNG (Maksimal 10MB per file)
              </p>
            </div>
          </CardContent>
        </Card>

        {/* File List */}
        {files.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>File yang Diunggah</CardTitle>
              <CardDescription>
                Daftar file rekening koran yang telah diunggah
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-4">
                  {files.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        {getStatusIcon(file.status)}
                        <div>
                          <p className="font-medium">{file.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatFileSize(file.size)} • {file.uploadedAt.toLocaleString('id-ID')}
                          </p>
                          {file.metadata && (
                            <div className="mt-1 text-xs text-muted-foreground">
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {new Date(file.metadata.tanggal).toLocaleDateString('id-ID')}
                              </span>
                              {file.metadata.jumlah > 0 && (
                                <span className="inline-flex items-center gap-1 ml-2">
                                  <DollarSign className="h-3 w-3" />
                                  {formatCurrency(file.metadata.jumlah)}
                                </span>
                              )}
                              <Badge 
                                variant={file.metadata.tipe === 'debit' ? 'default' : 'secondary'}
                                className="ml-2 text-xs"
                              >
                                {file.metadata.tipe === 'debit' ? 'Debit' : 'Kredit'}
                              </Badge>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {getStatusBadge(file.status)}
                        
                        {file.status === 'uploading' && (
                          <div className="w-24">
                            <Progress value={file.progress} className="h-2" />
                          </div>
                        )}
                        
                        <div className="flex space-x-1">
                          {file.status === 'completed' && (
                            <>
                              <Button variant="outline" size="sm">
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="outline" size="sm">
                                <Download className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => removeFile(file.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total File</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{files.length}</div>
              <p className="text-xs text-muted-foreground">
                File diunggah
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Debit</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(
                  files
                    .filter(f => f.metadata?.tipe === 'debit')
                    .reduce((acc, f) => acc + (f.metadata?.jumlah || 0), 0)
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Jumlah total debit
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Kredit</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(
                  files
                    .filter(f => f.metadata?.tipe === 'kredit')
                    .reduce((acc, f) => acc + (f.metadata?.jumlah || 0), 0)
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Jumlah total kredit
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Berhasil</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {files.filter(f => f.status === 'completed').length}
              </div>
              <p className="text-xs text-muted-foreground">
                Upload berhasil
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Metadata Modal */}
        <Dialog open={isMetadataModalOpen} onOpenChange={setIsMetadataModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Tambah Metadata Rekening Koran</DialogTitle>
              <DialogDescription>
                Tambahkan informasi tambahan untuk file rekening koran
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div>
                <Label htmlFor="tanggal">Tanggal</Label>
                <Input
                  id="tanggal"
                  type="date"
                  value={formData.tanggal}
                  onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="keterangan">Keterangan</Label>
                <Textarea
                  id="keterangan"
                  value={formData.keterangan}
                  onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
                  placeholder="Masukkan keterangan transaksi"
                  rows={2}
                />
              </div>
              <div>
                <Label htmlFor="jumlah">Jumlah</Label>
                <Input
                  id="jumlah"
                  type="number"
                  value={formData.jumlah}
                  onChange={(e) => setFormData({ ...formData, jumlah: e.target.value })}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="tipe">Tipe</Label>
                <Select value={formData.tipe} onValueChange={(value: 'debit' | 'kredit') => setFormData({ ...formData, tipe: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="debit">Debit</SelectItem>
                    <SelectItem value="kredit">Kredit</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="saldo">Saldo (Opsional)</Label>
                <Input
                  id="saldo"
                  type="number"
                  value={formData.saldo}
                  onChange={(e) => setFormData({ ...formData, saldo: e.target.value })}
                  placeholder="0"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsMetadataModalOpen(false)}>
                Batal
              </Button>
              <Button onClick={handleMetadataSubmit}>
                Upload
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  )
}