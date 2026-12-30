import { createFileRoute } from '@tanstack/react-router'
import Company from '@/features/companies/components/CompaniesPage'

export const Route = createFileRoute('/_authenticated/lab-admin/companies/')({
  component: Company,
})
