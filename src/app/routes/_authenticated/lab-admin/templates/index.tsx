import { createFileRoute } from '@tanstack/react-router'
import TemplatesManagementPage from '@/features/system-templates/components/TemplatesManagementPage'

export const Route = createFileRoute('/_authenticated/lab-admin/templates/')({
    component: TemplatesManagementPage,
})

