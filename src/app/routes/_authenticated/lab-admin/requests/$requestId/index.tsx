import { createFileRoute } from '@tanstack/react-router'
import requestDetail from '@/features/requests/lab-admin/components/RequestDetailPage'

export const Route = createFileRoute('/_authenticated/lab-admin/requests/$requestId/')({
  component: requestDetail,
})
