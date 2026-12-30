import { createFileRoute } from '@tanstack/react-router'
import CompanySignUpPage from '@/features/company-registration/components/CompanySignUpPage'

export const Route = createFileRoute('/company-register/')({
    component: CompanySignUpPage,
})