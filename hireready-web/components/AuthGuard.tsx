"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { isAuthenticated } from '@/lib/auth'

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [authorized, setAuthorized] = useState(false)

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/auth')
    } else {
      setAuthorized(true)
    }
  }, [router])

  if (!authorized) {
    return <div className="min-h-screen bg-[#050810] flex items-center justify-center text-white">Loading...</div>
  }

  return <>{children}</>
}
