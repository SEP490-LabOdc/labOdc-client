import { type ColumnDef } from '@tanstack/react-table'
import { cn } from '@/shared/lib/utils'
import { getRoleBasePath } from '@/shared/lib/role'
import { Badge } from '@/shared/components/ui/badge'
import { DataTableColumnHeader } from '@/shared/components/data-table'
import { LongText } from '@/shared/components/LongText'
import { DataTableRowActions } from './DataTableRowActions'
import { Link } from '@tanstack/react-router'
import { useUser } from '@/features/users'
import { REQUEST_STATUS_LABEL, REQUEST_TYPE_LABEL, type Request, type RequestStatus, type RequestType } from '../utils/requestSchema'
import { requestStatusCallTypes, requestTypeCallTypes } from '../utils/requestOptions'
import { formatDateTime } from '@/shared/lib/datetime'


export const requestColumns: ColumnDef<Request>[] = [
    {
        accessorKey: 'code',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title='Mã yêu cầu' />
        ),
        cell: ({ row }) => (


            <LongText className='max-w-36 ps-3'>
                {(() => {
                    const { user } = useUser();
                    const id = row.original.id;
                    const linkTo = getRoleBasePath(user.role) + `/requests/${id}`

                    return (
                        <Link to={linkTo} className="hover:underline">
                            {row.getValue('code')}
                        </Link>
                    );
                })()}
            </LongText>
        ),
        meta: { className: 'w-40' },
        enableHiding: false,
    },

    {
        accessorKey: 'requestType',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title='Loại yêu cầu' />
        ),
        cell: ({ row }) => {
            const requestType = row.original.requestType

            return (
                <Badge variant='outline' className={cn('capitalize border-none', requestTypeCallTypes.get(requestType))}>
                    {REQUEST_TYPE_LABEL[requestType as RequestType]}
                </Badge>
            )
        },
        filterFn: (row, id, value) => value.includes(row.getValue(id)),
        enableHiding: false,
    },

    {
        accessorKey: 'createdByName',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title='Người gửi' />
        ),
        cell: ({ row }) => <div>{row.getValue('createdByName') ?? '-'}</div>,
    },
    {
        accessorKey: 'targetName',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title='Đối tượng cần cập nhật' />
        ),
        cell: ({ row }) => <div>{row.getValue('targetName') ?? '-'}</div>,
    },

    {
        accessorKey: 'status',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title='Trạng thái' />
        ),
        cell: ({ row }) => {
            const status = row.original.status

            return (
                <Badge variant='outline' className={cn('capitalize border-none', requestStatusCallTypes.get(status))}>
                    {REQUEST_STATUS_LABEL[status as RequestStatus]}
                </Badge>
            )
        },
        filterFn: (row, id, value) => value.includes(row.getValue(id)),
        enableHiding: false,
    },

    {
        accessorKey: 'processedByName',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title='Người xử lý' />
        ),
        cell: ({ row }) => <div>{row.getValue('processedByName') ?? '-'}</div>,
    },

    {
        accessorKey: 'note',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title='Ghi chú' />
        ),
        cell: ({ row }) => <div>{row.getValue('note') ?? '-'}</div>,
    },
    {
        accessorKey: 'requestedAt',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title='Được tạo vào' />
        ),
        cell: ({ row }) => {
            const value = row.getValue('requestedAt') as Date | null

            return (
                <div>
                    {value ? formatDateTime(value) : '-'}
                </div>
            )
        },
    },
    {
        accessorKey: 'reviewedAt',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title='Được xử lý vào' />
        ),
        cell: ({ row }) => {
            const value = row.getValue('reviewedAt') as Date | null

            return (
                <div>
                    {value ? formatDateTime(value) : '-'}
                </div>
            )
        },
    },

    {
        id: 'actions',
        cell: DataTableRowActions,
    },
]
