import Request from '@/features/requests/lab-admin/components/RequestsPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/lab-admin/requests/')({
  component: Request,
})

