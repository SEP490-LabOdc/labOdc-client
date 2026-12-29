import { createFileRoute } from '@tanstack/react-router'
import CompanyLandingPage from '@/features/companies/components/CompanyLandingPage'

export const Route = createFileRoute('/company/')({
    component: CompanyLandingPage,
})

