import { type ColumnDef } from '@tanstack/react-table'
import { cn } from '@/shared/lib/utils'
import { getRoleBasePath } from '@/shared/lib/role'
import { Badge } from '@/shared/components/ui/badge'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { DataTableColumnHeader } from '@/shared/components/data-table'
import { LongText } from '@/shared/components/LongText'
import { callTypes, roles } from '../utils/userOptions'
import { USER_ROLE_LABEL, USER_STATUS_LABEL, type User, type UserRole } from '../utils/userSchema'
import { DataTableRowActions } from './DataTableRowActions'
import { Link } from '@tanstack/react-router'
import { useUser } from '@/features/users/hooks/useUser'

export const usersColumns: ColumnDef<User>[] = [
    {
        id: 'select',
        header: ({ table }) => (
            <Checkbox
                checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && 'indeterminate')
                }
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                aria-label='Chọn tất cả'
                className='translate-y-[2px]'
            />
        ),
        meta: {
            className: cn('sticky md:table-cell start-0 z-10 rounded-tl-[inherit]'),
        },
        cell: ({ row }) => (
            <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label='Chọn hàng'
                className='translate-y-[2px]'
            />
        ),
        enableSorting: false,
        enableHiding: false,
    },

    {
        accessorKey: 'fullName',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title='Họ và tên' />
        ),
        cell: ({ row }) => (


            <LongText className='max-w-36 ps-3'>
                {(() => {
                    const { user } = useUser();
                    const id = row.original.id;
                    const linkTo = getRoleBasePath(user.role) + `/users/${id}`

                    return (
                        <Link to={linkTo} className="hover:underline">
                            {row.getValue('fullName')}
                        </Link>
                    );
                })()}
            </LongText>
        ),
        meta: { className: 'w-40' },
    },

    {
        accessorKey: 'email',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title='Email' />
        ),
        cell: ({ row }) => <LongText className='max-w-50'>{row.getValue('email')}</LongText>,
    },

    {
        accessorKey: 'phone',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title='Số điện thoại' />
        ),
        cell: ({ row }) => <div>{row.getValue('phone') ?? '-'}</div>,
    },

    {
        accessorKey: 'status',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title='Trạng thái' />
        ),
        cell: ({ row }) => {
            const status = row.original.status

            return (
                <Badge variant='outline' className={cn('capitalize border-none', callTypes.get(status))}>
                    {USER_STATUS_LABEL[status]}
                </Badge>
            )
        },
        filterFn: (row, id, value) => value.includes(row.getValue(id)),
        enableHiding: false,
    },

    {
        accessorKey: 'role',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title='Vai trò' />
        ),
        cell: ({ row }) => {
            const role = row.original.role
            const userRole = roles.find(({ value }) => value === role)

            return (
                <div className='flex items-center gap-x-2'>
                    {userRole?.icon && <userRole.icon size={16} className='text-muted-foreground' />}
                    <span className='text-sm'>{USER_ROLE_LABEL[role as UserRole] ?? role}</span>
                </div>
            )
        },
        filterFn: (row, id, value) => value.includes(row.getValue(id)),
        enableHiding: false,
    },

    {
        id: 'actions',
        cell: DataTableRowActions,
    },
]
