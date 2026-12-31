import { useState } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { Main } from '@/shared/components/Main'
import { WithdrawalDialogs } from './WithdrawalDialogs'
import { WithdrawalProvider } from './WithdrawalProvider'
import { WithdrawalTable } from './WithdrawalTable'
import { useGetWithdrawalRequests } from '@/features/withdrawals/api/queries'
import { ErrorView } from '@/shared/components/ErrorView'
import { WITHDRAWAL_STATUS_LABEL } from '@/features/withdrawals/utils/withdrawalSchema'
import { DatePicker } from '@/shared/components/DatePicker'
import { Label } from '@/shared/components/ui/label'
import { WithdrawalStatus } from '@/features/withdrawals/api/enums'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import type { WithdrawalFilter } from '@/features/withdrawals/api/types'
import { formatDateToString } from '@/shared/lib/datetime'
import { Separator } from '@/shared/components/ui/separator'
import { Button } from '@/shared/components/ui/button'

const route = getRouteApi('/_authenticated/admin/withdrawal/')

export default function Withdrawal() {
    const search: Record<string, unknown> = route.useSearch()
    const navigate = route.useNavigate()

    const [statusFilter, setStatusFilter] = useState<string>(WithdrawalStatus.PENDING)
    // No date filter by default: a request waiting since an earlier day must still show (#177)
    const [fromDate, setFromDate] = useState<Date>()
    const [toDate, setToDate] = useState<Date>()
    // The page is 1-based, as in the URL and the API
    const page = typeof search.page === 'number' ? search.page : 1
    const size = typeof search.pageSize === 'number' ? search.pageSize : 10

    const showFirstPage = () =>
        navigate({ search: (prev) => ({ ...prev, page: undefined }) })

    const statusOptions = [
        { value: 'ALL', label: 'Tất cả' },
        ...Object.values(WithdrawalStatus).map(opt => ({
            value: opt,
            label: WITHDRAWAL_STATUS_LABEL[opt],
        })),
    ]

    const filterParams: WithdrawalFilter = {
        status: statusFilter === 'ALL' ? '' : statusFilter,
        fromDate: fromDate && formatDateToString(fromDate),
        toDate: toDate && formatDateToString(toDate),
        page: page,
        size: size,
    }

    const { data, isLoading, isError, error } = useGetWithdrawalRequests(filterParams)

    if (isError) {
        return (
            <ErrorView
                title="Lỗi Tải Dữ Liệu"
                description="Không thể kết nối đến server hoặc tải danh sách yêu cầu rút tiền."
                details={error?.message}
            />
        )
    }

    const withdrawalRequests = data?.data.data || []

    return (
        <WithdrawalProvider>
            <>
                <Main>
                    <div className='flex flex-col space-y-6'>
                        {/* Header Section */}
                        <div className='flex flex-col space-y-2'>
                            <h2 className='text-2xl font-bold tracking-tight'>Quản lý yêu cầu rút tiền</h2>
                            <p className='text-muted-foreground'>
                                Xem và xử lý các yêu cầu rút tiền từ người dùng.
                            </p>
                        </div>

                        <Separator />

                        {/* Filter Section */}
                        <div className='grid gap-6 md:grid-cols-3 lg:grid-cols-4'>
                            <div className='space-y-2'>
                                <Label htmlFor='status-filter' className='text-sm font-medium'>Trạng thái</Label>
                                <Select
                                    value={statusFilter}
                                    onValueChange={(value) => {
                                        setStatusFilter(value)
                                        void showFirstPage()
                                    }}
                                >
                                    <SelectTrigger className='w-full bg-background'>
                                        <SelectValue placeholder='Chọn trạng thái' />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {statusOptions.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className='space-y-2'>
                                <Label className='text-sm font-medium'>Từ ngày</Label>
                                <div className='[&>button]:w-full'>
                                    <DatePicker
                                        selected={fromDate}
                                        onSelect={(date) => {
                                            setFromDate(date)
                                            void showFirstPage()
                                        }}
                                        placeholder='Chọn ngày bắt đầu'
                                    />
                                </div>
                            </div>

                            <div className='space-y-2'>
                                <Label className='text-sm font-medium'>Đến ngày</Label>
                                <div className='[&>button]:w-full'>
                                    <DatePicker
                                        selected={toDate}
                                        onSelect={(date) => {
                                            setToDate(date)
                                            void showFirstPage()
                                        }}
                                        placeholder='Chọn ngày kết thúc'
                                        minDate={fromDate}
                                    />
                                </div>
                            </div>
                            {(fromDate || toDate) && (
                                <Button
                                    variant='ghost'
                                    className='self-end justify-self-start'
                                    onClick={() => {
                                        setFromDate(undefined)
                                        setToDate(undefined)
                                        void showFirstPage()
                                    }}
                                >
                                    Bỏ lọc ngày
                                </Button>
                            )}
                        </div>

                        {/* Table Section */}
                        <div className='flex-1'>
                            {isLoading ? (
                                <div className='flex h-64 items-center justify-center rounded-md border border-dashed bg-muted/20'>
                                    <div className='text-muted-foreground'>Đang tải dữ liệu...</div>
                                </div>
                            ) : (
                                <WithdrawalTable
                                    data={withdrawalRequests}
                                    pageCount={data?.data.totalPages ?? 0}
                                    search={search}
                                    navigate={navigate}
                                />
                            )}
                        </div>
                    </div>
                </Main>

                <WithdrawalDialogs />
            </>
        </WithdrawalProvider>
    )
}