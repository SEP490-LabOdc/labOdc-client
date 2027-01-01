import { useQueries } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useUser } from '@/features/users'
import { Badge } from '@/shared/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card'
import apiRequest from '@/shared/api/request'
import type { ApiResponse } from '@/shared/api/types'
import { getRoleBasePath } from '@/shared/lib/role'
import { ProjectStatus } from '../api/enums'
import { useGetMyProjects } from '../api/queries'
import { MilestoneStatus } from '../milestones/api/enums'
import { milestoneKeys } from '../milestones/api/queryKeys'
import type { Milestone } from '../milestones/api/types'

const FINISHED: string[] = [MilestoneStatus.COMPLETED, MilestoneStatus.PAID, MilestoneStatus.DISTRIBUTED]
const LIMIT = 5

/** The unfinished milestones of the user's running projects, nearest end date first. */
export function UpcomingTasksCard() {
    const { user } = useUser()
    const projects = useGetMyProjects('')
    const running = (projects.data?.data ?? []).filter((project) => project.status === ProjectStatus.ON_GOING)
    // The API has no list across projects, so each running project is read on its own.
    const lists = useQueries({
        queries: running.map((project) => ({
            queryKey: milestoneKeys.list(project.id),
            queryFn: async () => {
                const res = await apiRequest.get<ApiResponse<Milestone[]>>(`/api/v1/projects/${project.id}/milestones`)
                return res.data.data
            },
        })),
    })

    const isLoading = projects.isLoading || lists.some((list) => list.isLoading)
    const isError = projects.isError || lists.some((list) => list.isError)
    const today = new Date().setHours(0, 0, 0, 0)
    const tasks = lists
        .flatMap((list, i) => (list.data ?? []).map((milestone) => ({ milestone, project: running[i]! })))
        .filter(({ milestone }) => !FINISHED.includes(milestone.status))
        .sort((a, b) => new Date(a.milestone.endDate).getTime() - new Date(b.milestone.endDate).getTime())
        .slice(0, LIMIT)

    return (
        <Card>
            <CardHeader>
                <CardTitle>Việc cần làm</CardTitle>
                <CardDescription>Cột mốc chưa hoàn thành, gần hạn nhất trước</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
                {isLoading && <p className="text-sm text-muted-foreground">Đang tải...</p>}
                {isError && <p className="text-sm text-destructive">Không tải được hết danh sách cột mốc.</p>}
                {!isLoading && !isError && tasks.length === 0 && (
                    <p className="text-sm text-muted-foreground">Không có cột mốc nào đang chờ.</p>
                )}
                {tasks.map(({ milestone, project }) => (
                    <Link
                        key={milestone.id}
                        to={getRoleBasePath(user.role) + "/projects/" + project.id + "/" + milestone.id}
                        className="block rounded-md border p-4 transition hover:bg-muted"
                    >
                        <p className="text-sm font-medium">{milestone.title}</p>
                        <p className="text-sm text-muted-foreground">{project.title}</p>
                        <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                            Hạn {new Date(milestone.endDate).toLocaleDateString('vi-VN')}
                            {new Date(milestone.endDate).getTime() < today && <Badge variant="destructive">Quá hạn</Badge>}
                        </p>
                    </Link>
                ))}
            </CardContent>
        </Card>
    )
}
