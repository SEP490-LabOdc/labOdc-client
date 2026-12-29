import { getRouteApi, useNavigate } from '@tanstack/react-router'
import { Main } from '@/components/layout/main'
import { useGetUserById } from '@/features/users/api/queries'
import { ErrorView } from '@/shared/components/ErrorView'
import { getRoleBasePath } from '@/shared/lib/role'
import { Button } from '@/shared/components/ui/button'
import { ChevronLeft } from 'lucide-react'
import UserProfileView from '@/features/users/components/UserProfileView'

const route = getRouteApi('/_authenticated/lab-admin/users/$userId/')

export default function EditUser() {
    const navigate = useNavigate()
    const param = route.useParams();
    const userId = param.userId ?? null;
    // const navigate = route.useNavigate()

    const handleGoBack = () => {
        // Try to go back in history, if no history, navigate to projects list
        if (window.history.length > 1) {
            history.go(-1)
        } else {
            navigate({ to: `${getRoleBasePath(user?.role)}/users` })
        }
    }

    const {
        data: userData,
        isPending,
        isPaused,
        isError,
        error,
    } = useGetUserById(userId);

    if (isError) {
        return (
            <ErrorView
                title="Lỗi tải dữ liệu"
                description="Không thể tải thông tin người dùng cần chỉnh sửa."
                details={error?.message}
            />
        )
    }

    // Offline with no data: the query is paused and resumes once back online.
    if (isPending) {
        return (
            <Main>
                {isPaused && (
                    <p role="status" className="text-muted-foreground">
                        Không có kết nối mạng. Thông tin người dùng sẽ hiển thị khi có mạng trở lại.
                    </p>
                )}
            </Main>
        )
    }

    const user = userData?.data;

    return (
        <>
            <Main>
                <div className='mb-2 flex flex-wrap items-center justify-between space-y-2'>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleGoBack}
                        className="hover:bg-gray-100 text-gray-600 hover:text-gray-900"
                    >
                        <ChevronLeft className="h-4 w-4 mr-2" />
                        Quay lại
                    </Button>
                </div>
                <div className='-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-y-0 lg:space-x-12'>
                    <UserProfileView user={user} />
                </div>
            </Main>
        </>
    )
}