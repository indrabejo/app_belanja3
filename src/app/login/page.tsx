'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Shield, AlertTriangle } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()

  // Auto-redirect to dashboard - BYPASS LOGIN
  useEffect(() => {
    // Create temporary admin user data
    const tempUserData = {
      id: 'temp-admin-id',
      name: 'Administrator',
      email: 'admin',
      role: 'Administrator',
      isActive: true
    }

    const tempToken = 'temp-bypass-token'

    // Store in localStorage and cookie
    localStorage.setItem('auth_token', tempToken)
    localStorage.setItem('user_data', JSON.stringify(tempUserData))
    document.cookie = `auth_token=${tempToken}; path=/; max-age=86400; sameSite=strict`

    // Redirect to dashboard immediately
    router.push('/')
  }, [router])

  // Show bypass message instead of login form
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Aplikasi Bukti Pengeluaran Kas
          </h1>
          <p className="text-gray-600 mt-2">
            OPD BAKUDA Provinsi Kepulauan Bangka Belitung
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl text-center flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 mr-2 text-yellow-500" />
              Login Dibypass Sementara
            </CardTitle>
            <CardDescription className="text-center">
              Anda akan dialihkan otomatis ke dashboard
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <div className="space-y-4">
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              </div>
              <p className="text-sm text-gray-600">
                Sedang mengalihkan ke dashboard...
              </p>
              <p className="text-xs text-gray-500">
                Jika tidak dialihkan secara otomatis,{' '}
                <button 
                  onClick={() => router.push('/')}
                  className="text-blue-600 hover:underline"
                >
                  klik di sini
                </button>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}