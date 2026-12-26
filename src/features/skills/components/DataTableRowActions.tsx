import { type Row } from '@tanstack/react-table'
import { Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { type Skill } from '../utils/skillSchema'

type DataTableRowActionsProps = {
    row: Row<Skill>
    onOpenEdit: (skill: Skill) => void
    onOpenDelete: (skill: Skill) => void
}

export function DataTableRowActions({ row, onOpenEdit, onOpenDelete }: DataTableRowActionsProps) {
    return (
        <div className='flex items-center gap-2'>
            <Button
                variant='ghost'
                size='icon'
                className='h-8 w-8'
                onClick={() => {
                    onOpenEdit(row.original)
                }}
            >
                <Pencil className='h-4 w-4' />
                <span className='sr-only'>Chỉnh sửa</span>
            </Button>
            <Button
                variant='ghost'
                size='icon'
                className='h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10'
                onClick={() => {
                    onOpenDelete(row.original)
                }}
            >
                <Trash2 className='h-4 w-4' />
                <span className='sr-only'>Xóa</span>
            </Button>
        </div>
    )
}

