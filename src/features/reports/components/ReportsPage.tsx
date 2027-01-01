import { PageHeader } from '@/shared/components/PageHeader'
import { ErrorView } from '@/shared/components/ErrorView'
import { useGetReportsForLabAdmin } from '../api/queries'
import { getRouteApi } from '@tanstack/react-router'
import { Main } from '@/shared/components/Main'
import { ReportsTable } from './ReportsTable'

const route = getRouteApi('/_authenticated/lab-admin/reports/')

export default function Reports() {
    const search = route.useSearch()
    const navigate = route.useNavigate()

    const { data: reports = [], isLoading, isError } = useGetReportsForLabAdmin()

    if (isError) {
        return (
            <ErrorView
                title="Lỗi Tải Dữ Liệu"
                description="Không thể kết nối đến server hoặc tải danh sách báo cáo."
            />
        )
    }

    return (
        <Main>
            <PageHeader
                title='Quản lý báo cáo'
                description='Duyệt và quản lý các báo cáo từ mentor/talent trước khi chuyển giao cho công ty.'
            />
            <div className="-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-y-0 lg:space-x-12">
                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="text-muted-foreground">Đang tải dữ liệu...</div>
                    </div>
                ) : (
                    <ReportsTable data={reports} search={search} navigate={navigate} />
                )}
            </div>
        </Main>
    )
}

