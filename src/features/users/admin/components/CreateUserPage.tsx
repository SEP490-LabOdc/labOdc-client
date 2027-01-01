import { PageHeader } from '@/shared/components/PageHeader'
import { Main } from '@/shared/components/Main'
import UsersForm from '@/features/users/components/UsersForm'

export default function CreateUser() {

    return (
        <>
            <Main>
                <PageHeader
                    title='Thêm Người dùng Mới'
                    description='Tạo người dùng mới tại đây. Nhấn lưu khi bạn hoàn tất.'
                />
                <div className='-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-y-0 lg:space-x-12'>
                    <UsersForm mode="create" />
                </div>
            </Main>
        </>
    )
}