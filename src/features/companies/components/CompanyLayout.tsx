import React from 'react'
import { Outlet } from '@tanstack/react-router'
import { Footer } from '@/shared/components/Footer.tsx'
import { CompanyHeader } from './CompanyHeader'

type CompanyLayoutProps = {
    children?: React.ReactNode
}

export function CompanyLayout({ children }: CompanyLayoutProps) {
    return (
        <div>
            <CompanyHeader />
            {children ?? <Outlet />}
            <Footer />
        </div>
    )
}

