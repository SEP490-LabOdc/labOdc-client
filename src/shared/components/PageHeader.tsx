import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

interface PageHeaderProps {
    title: ReactNode
    description?: ReactNode
    /** Shown next to the title, for example a status badge. */
    status?: ReactNode
    /** Buttons that act on the whole page. */
    actions?: ReactNode
    /** A way back, shown above the title. */
    back?: ReactNode
    className?: string
}

/** The title block at the top of every signed-in screen. */
export function PageHeader({ title, description, status, actions, back, className }: PageHeaderProps) {
    return (
        <div className={cn('mb-4 flex flex-wrap items-end justify-between gap-3', className)}>
            <div className='min-w-0'>
                {back && <div className='mb-2 -ml-3'>{back}</div>}
                <div className='flex flex-wrap items-center gap-3'>
                    <h1 className='text-2xl font-bold tracking-tight'>{title}</h1>
                    {status}
                </div>
                {description && <p className='text-muted-foreground'>{description}</p>}
            </div>
            {actions && <div className='flex flex-wrap items-center gap-2'>{actions}</div>}
        </div>
    )
}
