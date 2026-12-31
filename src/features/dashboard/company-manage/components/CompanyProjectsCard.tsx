import { formatDateOnly } from '@/shared/lib/datetime'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/shared/components/ui/card'
import { Badge } from '@/shared/components/ui/badge'
import { Link } from '@tanstack/react-router'
import { formatVND } from '@/shared/lib/currency'
import ProjectStatusBadge from './ProjectStatusBadge'
import type { CompanyProject } from '@/features/projects'

export default function CompanyProjectsCard({ projects }: { projects: CompanyProject[] }) {
    return (
        <Card className='gap-3'>
            <CardHeader>
                <CardTitle>Dự án của công ty</CardTitle>
                <CardDescription>Các dự án đã và đang triển khai</CardDescription>
            </CardHeader>

            <CardContent className="space-y-2">
                {projects.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                        Công ty chưa có dự án nào
                    </p>
                )}

                {projects.map((project) => (
                    <Link
                        key={project.id}
                        to={'/company-manage/projects/' + project.id}
                        className="block"
                    >
                        <div className="rounded-lg border p-4 hover:shadow-sm transition">
                            <div className="mb-2 flex items-center justify-between">
                                <h3 className="font-semibold">{project.title}</h3>
                                <ProjectStatusBadge status={project.status} />
                            </div>

                            <div className="mb-3 flex gap-4 text-sm text-muted-foreground">
                                <div>📅 {formatDateOnly(project.startDate)}</div>
                                <div>💰 {formatVND(project.budget)}</div>
                            </div>

                            <div className="mb-3 flex flex-wrap gap-2">
                                {project.skills?.slice(0, 4).map((s) => (
                                    <Badge key={s.id} variant="secondary">
                                        {s.name}
                                    </Badge>
                                ))}
                                {project.skills?.length > 4 && (
                                    <Badge variant="outline">
                                        +{project.skills.length - 4}
                                    </Badge>
                                )}
                            </div>

                            <p className="line-clamp-2 text-sm text-muted-foreground">
                                {project.description || 'Không có mô tả'}
                            </p>
                        </div>
                    </Link>
                ))}
            </CardContent>
        </Card>
    )
}
