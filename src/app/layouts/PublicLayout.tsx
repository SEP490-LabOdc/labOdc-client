import React from 'react'
import LandingHeader from './LandingHeader'
import { Outlet } from '@tanstack/react-router'
import { Footer } from '@/shared/components/Footer'
import { BreadcrumbNav } from './BreadcrumbNav'

type PublicLayoutProps = {
    children?: React.ReactNode
}

export function PublicLayout({ children }: PublicLayoutProps) {
    return (
        <div>
            <LandingHeader />
            <BreadcrumbNav />
            {children ?? <Outlet />}
            <Footer />
        </div>
    )
}
