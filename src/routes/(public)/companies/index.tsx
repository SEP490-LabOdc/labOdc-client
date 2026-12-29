import { createFileRoute } from '@tanstack/react-router'
import CompanyListPage from '@/features/companies/components/CompanyListPage'

export const Route = createFileRoute('/(public)/companies/')({
    component: CompanyListPage,
})

