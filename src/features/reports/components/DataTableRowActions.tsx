import { Button } from '@/shared/components/ui/button'
import { type Row } from '@tanstack/react-table'
import { Eye } from 'lucide-react'
import { usePopUp } from '@/shared/hooks/usePopUp'
import { ReportDetailModal } from './ReportDetailModal'
import { RejectReportModal } from './RejectReportModal'
import { type Report } from '../api/types'

interface DataTableRowActionsProps {
    row: Row<Report>
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
    const report = row.original
    const { popUp, handlePopUpOpen, handlePopUpClose } = usePopUp<{ reportDetail: undefined; rejectReport: Report }>(['reportDetail', 'rejectReport'])

    const handleOpenDetail = () => {
        handlePopUpOpen('reportDetail')
    }

    const handleCloseDetail = () => {
        handlePopUpClose('reportDetail')
    }

    const handleOpenReject = () => {
        handlePopUpOpen('rejectReport', report)
        handlePopUpClose('reportDetail')
    }

    const handleCloseReject = () => {
        handlePopUpClose('rejectReport')
    }

    return (
        <>
            <Button variant="ghost" size="icon" aria-label="Xem chi tiết báo cáo" onClick={() => handleOpenDetail()}>
                <Eye />
            </Button>

            <ReportDetailModal
                isOpen={popUp.reportDetail.isOpen}
                onClose={handleCloseDetail}
                report={report}
                onReject={handleOpenReject}
            />

            <RejectReportModal
                isOpen={popUp.rejectReport.isOpen}
                onClose={handleCloseReject}
                report={popUp.rejectReport.data as Report} // only read while the modal is open
            />
        </>
    )
}

