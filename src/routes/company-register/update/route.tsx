import { createFileRoute } from '@tanstack/react-router'
import {
  CompanyRegisterUpdatePage,
} from '@/features/company-registration/components/CompanyRegisterUpdatePage'
import z from 'zod'

const CompanyQueryParamsSchema = z.object({
  token: z.string().catch('')
});

export const Route = createFileRoute('/company-register/update')({
  component: CompanyRegisterUpdatePage,
  validateSearch: (search) => CompanyQueryParamsSchema.parse(search),
})

