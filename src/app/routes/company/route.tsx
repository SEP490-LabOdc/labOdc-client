import { createFileRoute } from '@tanstack/react-router'
import { CompanyLayout } from '@/features/companies/components/CompanyLayout'

export const Route = createFileRoute('/company')({
    component: CompanyLayout,
})