'use client'

import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { showSubmittedData } from '@/shared/lib/showSubmittedData'
import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/alert'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { type User } from '../utils/userSchema'

type UserDeleteDialogProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
    currentRow: User
}

export function UsersDeleteDialog({
    open,
    onOpenChange,
    currentRow,
}: UserDeleteDialogProps) {
    const [value, setValue] = useState('')

    const handleDelete = () => {
        if (value.trim() !== currentRow.id) return

        onOpenChange(false)
        showSubmittedData(currentRow, 'Người dùng sau đã bị xóa:')
    }

    return (
        <ConfirmDialog
            open={open}
            onOpenChange={onOpenChange}
            handleConfirm={handleDelete}
            disabled={value.trim() !== currentRow.id}
            title={
                <span className="text-destructive">
                    <AlertTriangle className="stroke-destructive me-1 inline-block" size={18} />{' '}
                    Xóa người dùng
                </span>
            }
            desc={
                <div className="space-y-4">
                    <p className="mb-2">
                        Bạn có chắc chắn muốn xóa{' '}
                        <span className="font-bold">{currentRow.id}</span>?
                        <br />
                        Hành động này sẽ xóa vĩnh viễn người dùng có vai trò{' '}
                        <span className="font-bold">{currentRow.role.toUpperCase()}</span>{' '}
                        khỏi hệ thống. Thao tác này không thể hoàn tác.
                    </p>

                    <Label className="my-2">
                        Tên đăng nhập:
                        <Input
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            placeholder="Nhập tên đăng nhập để xác nhận xóa."
                        />
                    </Label>

                    <Alert variant="destructive">
                        <AlertTitle>Cảnh báo!</AlertTitle>
                        <AlertDescription>
                            Hãy cẩn thận, thao tác này không thể khôi phục.
                        </AlertDescription>
                    </Alert>
                </div>
            }
            confirmText="Xóa"
            destructive
        />
    )
}
