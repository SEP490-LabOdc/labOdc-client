import { useWithdrawal } from './WithdrawalProvider'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/shared/components/ui/dialog'
import { Button } from '@/shared/components/ui/button'
import { Label } from '@/shared/components/ui/label'
import { useApproveWithdrawal } from '@/features/withdrawals/api/mutations'
import { toast } from 'sonner'
import { isAlreadyShown } from '@/shared/api/queryClient'
import { formatVND } from '@/shared/lib/currency'

export function WithdrawalApproveDialog() {
    const { open, setOpen, currentRow } = useWithdrawal()
    const approveMutation = useApproveWithdrawal()

    if (!currentRow) return null

    const handleClose = () => {
        setOpen(null)
    }

    const handleApprove = async () => {
        try {
            await approveMutation.mutateAsync({
                withdrawalId: currentRow.id,
            })
            toast.success('Đã duyệt yêu cầu rút tiền thành công')
            handleClose()
        } catch (error) {
            console.error(error)
            if (!isAlreadyShown(error)) toast.error('Có lỗi xảy ra khi duyệt yêu cầu')
        }
    }

    return (
        <Dialog open={open === 'approve'} onOpenChange={() => { if (!approveMutation.isPending) handleClose() }}>
            <DialogContent className='max-w-2xl'>
                <DialogHeader>
                    <DialogTitle>Duyệt yêu cầu rút tiền</DialogTitle>
                    <DialogDescription>
                        Bạn có chắc chắn muốn duyệt yêu cầu rút tiền này?
                    </DialogDescription>
                </DialogHeader>
                <div className='space-y-4 py-4'>
                    <div>
                        <Label className='text-muted-foreground'>Số tiền</Label>
                        <p className='text-lg font-semibold text-green-600'>
                            {formatVND(currentRow.amount)}
                        </p>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant='outline' onClick={handleClose} disabled={approveMutation.isPending}>
                        Hủy
                    </Button>
                    <Button
                        onClick={handleApprove}
                        disabled={approveMutation.isPending}
                    >
                        {approveMutation.isPending ? 'Đang xử lý...' : 'Xác nhận duyệt'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}