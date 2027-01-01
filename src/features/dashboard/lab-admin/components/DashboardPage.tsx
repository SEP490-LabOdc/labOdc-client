import { PageHeader } from '@/shared/components/PageHeader'
import { Main } from '@/shared/components/Main'
import ApprovalSection from './ApprovalSection'
import SystemOverview from './SystemOverview'
import MonthlyBarChart from './MonthlyBarChart'
import RecentActivities from './RecentActivities'

export default function Dashboard() {
    return (
        <Main>
            <PageHeader title='Dashboard' description='Tổng quan vận hành và nguồn lực của hệ thống LabODC' />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-7">
                    <ApprovalSection />
                    <RecentActivities />
                </div>

                <div className="space-y-6 lg:col-span-5">
                    <SystemOverview />
                    <MonthlyBarChart type="project" />
                    <MonthlyBarChart type="company" />
                </div>
            </div>
        </Main>
    )
}
