import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { type Row } from '@tanstack/react-table'
import { Eye, UserPen } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu'
import { PROJECT_STATUS, type Project } from '../utils/projectSchema'
import { useNavigate } from '@tanstack/react-router'

type DataTableRowActionsProps = {
  row: Row<Project>
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const navigate = useNavigate()

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            variant='ghost'
            className='data-[state=open]:bg-muted flex h-8 w-8 p-0'
          >
            <DotsHorizontalIcon className='h-4 w-4' />
            <span className='sr-only'>Mở menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-[160px]'>
          <DropdownMenuItem
            onClick={() => navigate({
              to: '/company-manage/projects/$projectId',
              params: { projectId: row.original.id },
            })}
          >
            Xem chi tiết
            <DropdownMenuShortcut>
              <Eye size={16} />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
          {
            row.original.status === PROJECT_STATUS.PENDING && (
              <>
                <DropdownMenuItem
                  onClick={() => {
                    navigate({
                      to: '/company-manage/projects/$projectId/edit',
                      params: { projectId: row.original.id },
                    })
                  }}
                >
                  Chỉnh sửa
                  <DropdownMenuShortcut>
                    <UserPen size={16} />
                  </DropdownMenuShortcut>
                </DropdownMenuItem>
              </>
            )
          }
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
