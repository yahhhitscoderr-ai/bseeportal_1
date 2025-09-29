
"use client"

import React, { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { AppShell } from '@/components/layout/app-shell'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { ShieldAlert } from 'lucide-react'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  const isLoginPage = pathname === '/admin/login';
  const isAdminRegisterPage = pathname === '/admin/register';

  useEffect(() => {
    if (!loading && !isLoginPage && !isAdminRegisterPage && user && user.role !== 'admin' && user.role !== 'mayor') {
      router.push('/dashboard')
    }
  }, [user, loading, router, isLoginPage, isAdminRegisterPage])

  // Allow access to login and the special admin registration page without being an authenticated admin
  if (isLoginPage || isAdminRegisterPage) {
    return <>{children}</>;
  }

  // AppShell already handles the main loading/unauthenticated state
  if (!user || (user.role !== 'admin' && user.role !== 'mayor')) {
    return (
        <AppShell>
            <div className="flex items-center justify-center h-full">
                <Alert variant="destructive" className="max-w-md">
                    <ShieldAlert className="h-4 w-4" />
                    <AlertTitle>Access Denied</AlertTitle>
                    <AlertDescription>
                        You do not have permission to view this page.
                    </AlertDescription>
                </Alert>
            </div>
        </AppShell>
    )
  }

  return <AppShell>{children}</AppShell>
}
