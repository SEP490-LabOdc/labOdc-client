import { useState } from 'react'
import { addDays, format, isAfter, startOfDay } from 'date-fns'
import { vi } from 'date-fns/locale'
import { Calendar as CalendarIcon } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Calendar } from '@/shared/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover'

type DatePickerProps = {
  selected: Date | undefined
  onSelect: (date: Date | undefined) => void
  placeholder?: string
  disabled?: boolean
  minDate?: Date
  buttonClassName?: string
}

export function DatePicker({
  selected,
  onSelect,
  placeholder = 'Chọn ngày',
  disabled,
  minDate,
  buttonClassName,
}: DatePickerProps) {
  const [open, setOpen] = useState(false)
  // A day earlier than minDate is disabled, so open on the month of the first day that is not.
  const firstAllowed = minDate && (isAfter(minDate, startOfDay(minDate)) ? addDays(startOfDay(minDate), 1) : minDate)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          data-empty={!selected}
          className={buttonClassName}
          disabled={disabled}
        >
          {selected ? (
            format(selected, 'dd/MM/yyyy', { locale: vi })
          ) : (
            <span>{placeholder}</span>
          )}
          <CalendarIcon className='ms-auto h-4 w-4 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-auto p-0'>
        <Calendar
          mode='single'
          captionLayout='dropdown'
          selected={selected}
          onSelect={(date) => {
            onSelect(date)
            setOpen(false)
          }}
          defaultMonth={selected ?? firstAllowed}
          locale={vi}
          startMonth={new Date(1900, 0)}
          endMonth={new Date(2100, 11)}
          disabled={minDate
            ? (date: Date) => {
              if (disabled) return true
              return date < minDate
            }
            : disabled
          }
        />
      </PopoverContent>
    </Popover>
  )
}
