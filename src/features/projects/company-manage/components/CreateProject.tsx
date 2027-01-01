import { PageHeader } from '@/shared/components/PageHeader'
import { Main } from '@/shared/components/Main'
import ProjectForm from './ProjectsForm'

export default function CreateProject() {

    return (
        <>
            <Main>
                <PageHeader
                    title='Thêm dự án Mới'
                    description='Tạo dự án mới tại đây. Nhấn lưu khi bạn hoàn tất.'
                />
                <div className='-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-y-0 lg:space-x-12'>
                    <ProjectForm mode="create" />
                </div>
            </Main>
        </>
    )
}