
"use client"

import React, { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { MainSidebar } from './main-sidebar'
import { Header } from './header'
import { SidebarProvider } from '../ui/sidebar'
import { BottomNav } from './bottom-nav'

const FullScreenLoader = () => (
  <div className="flex h-screen w-screen items-center justify-center bg-background">
    <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-primary"></div>
  </div>
)

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push('/')
    }
  }, [user, loading, router])

  if (loading || !user) {
    return <FullScreenLoader />
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen">
        <MainSidebar />
        <main className="transition-all duration-300 ease-in-out md:pl-64 pb-20 md:pb-0">
          <Header />
          <div className="p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
              {children}
            </div>
          </div>
        </main>
        <BottomNav />
      </div>
    </SidebarProvider>
  )
}
