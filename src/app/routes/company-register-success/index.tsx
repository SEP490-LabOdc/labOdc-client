import { createFileRoute } from '@tanstack/react-router'
import CompanyRegisterSuccessPage from '@/features/company-registration/components/CompanyRegisterSuccessPage'

export const Route = createFileRoute('/company-register-success/')({
  component: CompanyRegisterSuccessPage,
})
