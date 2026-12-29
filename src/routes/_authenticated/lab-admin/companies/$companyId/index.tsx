import { createFileRoute } from '@tanstack/react-router'
import ViewCompany from '@/features/companies/components/ViewCompany'

export const Route = createFileRoute('/_authenticated/lab-admin/companies/$companyId/')({
    component: ViewCompany,
})