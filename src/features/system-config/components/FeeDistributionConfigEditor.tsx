import React, { useState, useEffect } from 'react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Separator } from '@/shared/components/ui/separator'
import { Save, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import type { FeeDistributionConfig, FeeDistributionProperties } from '../api/types'
import { useUpdateSystemConfig } from '../api/mutations'
import { getServerMessage } from '@/shared/api/errorMessage'
import { isAlreadyShown } from '@/shared/api/queryClient'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'

interface FeeDistributionConfigEditorProps {
    config: FeeDistributionConfig
}

type RateField = keyof FeeDistributionProperties
type RateForm = Record<RateField, number | ''>

// A missing or non-numeric stored rate stays empty: a 0 would look like a chosen rate.
function toRate(value: unknown): number | '' {
    if (typeof value !== 'number' && typeof value !== 'string') return ''
    if (typeof value === 'string' && value.trim() === '') return ''
    const rate = Number(value)
    return Number.isFinite(rate) ? rate : ''
}

function readRates(properties: Record<RateField, unknown>): RateForm {
    return {
        systemFeeRate: toRate(properties.systemFeeRate),
        mentorShareRate: toRate(properties.mentorShareRate),
        talentShareRate: toRate(properties.talentShareRate),
    }
}

const RATE_LABEL: Record<RateField, string> = {
    systemFeeRate: 'Phí hệ thống',
    mentorShareRate: 'Mentor',
    talentShareRate: 'Talent',
}

// Rates are stored as fractions and typed as percentages; rounding hides float noise (0.07 * 100).
const toPercent = (rate: number) => Math.round(rate * 1e8) / 1e6
const toFraction = (percent: number) => Math.round(percent * 1e6) / 1e8

function readPercents(properties: Record<RateField, unknown>): RateForm {
    const rates = readRates(properties)
    const show = (rate: number | '') => (rate === '' ? '' : toPercent(rate))
    return {
        systemFeeRate: show(rates.systemFeeRate),
        mentorShareRate: show(rates.mentorShareRate),
        talentShareRate: show(rates.talentShareRate),
    }
}

/** Returns null until all three rates are entered. */
function toProperties(form: RateForm): FeeDistributionProperties | null {
    const { systemFeeRate, mentorShareRate, talentShareRate } = form
    if (systemFeeRate === '' || mentorShareRate === '' || talentShareRate === '') return null
    return {
        systemFeeRate: toFraction(systemFeeRate),
        mentorShareRate: toFraction(mentorShareRate),
        talentShareRate: toFraction(talentShareRate),
    }
}

function formatShare(rate: number | '') {
    return rate === '' ? 'Chưa nhập tỷ lệ' : `${rate.toFixed(1)}% của tổng số tiền`
}

export function FeeDistributionConfigEditor({ config }: FeeDistributionConfigEditorProps) {
    const updateMutation = useUpdateSystemConfig<FeeDistributionProperties>()

    const [formData, setFormData] = useState<RateForm>(() =>
        readPercents(config.properties)
    )
    const [pending, setPending] = useState<FeeDistributionProperties | null>(null)

    // Update form data when config changes
    useEffect(() => {
        setFormData(readPercents(config.properties))
    }, [config])

    const handleChange = (field: RateField, value: number | '') => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }))
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        const properties = toProperties(formData)
        if (!properties) {
            toast.error('Vui lòng nhập đủ ba tỷ lệ')
            return
        }

        // Validate: tổng các rate phải bằng 1
        const total =
            properties.systemFeeRate + properties.mentorShareRate + properties.talentShareRate
        if (Math.abs(total - 1) > 0.001) {
            toast.error('Tổng tỷ lệ phải bằng 1 (100%)')
            return
        }

        setPending(properties)
    }

    const handleConfirm = async () => {
        if (!pending) return
        // Close at once: the form shows the saving state and is locked meanwhile.
        setPending(null)
        try {
            await updateMutation.mutateAsync({
                id: config.id,
                // The backend replaces the whole object, so send back what this form does not edit.
                properties: { ...config.properties, ...pending },
            })
            toast.success('Cập nhật cấu hình phân chia phí thành công!')
        } catch (error) {
            if (!isAlreadyShown(error)) toast.error(getServerMessage(error, 'Cập nhật cấu hình thất bại'))
        }
    }

    const isComplete = toProperties(formData) !== null
    const totalRate = toFraction(
        Number(formData.systemFeeRate) +
        Number(formData.mentorShareRate) +
        Number(formData.talentShareRate))
    const stored = readPercents(config.properties)
    const isValid = isComplete && Math.abs(totalRate - 1) < 0.001

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* System Fee Rate */}
            <div className="space-y-2">
                <Label htmlFor="systemFeeRate">
                    Tỷ lệ phí hệ thống (System Fee Rate), %
                </Label>
                <Input
                    id="systemFeeRate"
                    type="number"
                    step="1"
                    min="0"
                    max="100"
                    value={formData.systemFeeRate}
                    onChange={(e) =>
                        handleChange('systemFeeRate', toRate(e.target.value))
                    }
                    disabled={updateMutation.isPending}
                />
                <p className="text-sm text-muted-foreground">
                    {formatShare(formData.systemFeeRate)}
                </p>
            </div>

            {/* Mentor Share Rate */}
            <div className="space-y-2">
                <Label htmlFor="mentorShareRate">
                    Tỷ lệ chia cho Mentor (Mentor Share Rate), %
                </Label>
                <Input
                    id="mentorShareRate"
                    type="number"
                    step="1"
                    min="0"
                    max="100"
                    value={formData.mentorShareRate}
                    onChange={(e) =>
                        handleChange('mentorShareRate', toRate(e.target.value))
                    }
                    disabled={updateMutation.isPending}
                />
                <p className="text-sm text-muted-foreground">
                    {formatShare(formData.mentorShareRate)}
                </p>
            </div>

            {/* Talent Share Rate */}
            <div className="space-y-2">
                <Label htmlFor="talentShareRate">
                    Tỷ lệ chia cho Talent (Talent Share Rate), %
                </Label>
                <Input
                    id="talentShareRate"
                    type="number"
                    step="1"
                    min="0"
                    max="100"
                    value={formData.talentShareRate}
                    onChange={(e) =>
                        handleChange('talentShareRate', toRate(e.target.value))
                    }
                    disabled={updateMutation.isPending}
                />
                <p className="text-sm text-muted-foreground">
                    {formatShare(formData.talentShareRate)}
                </p>
            </div>

            <Separator />

            {/* Total Rate Validation */}
            <div className="p-4 rounded-md border">
                <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">Tổng tỷ lệ:</span>
                    <span
                        className={`font-bold ${isValid ? 'text-green-700' : 'text-red-600'
                            }`}
                    >
                        {(totalRate * 100).toFixed(2)}%
                    </span>
                </div>
                {isValid ? (
                    <div className="flex items-center gap-2 text-sm text-green-700">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Tỷ lệ hợp lệ (tổng = 100%)</span>
                    </div>
                ) : (
                    <div className="flex items-center gap-2 text-sm text-red-600">
                        <AlertCircle className="h-4 w-4" />
                        <span>
                            {isComplete
                                ? `Tỷ lệ không hợp lệ. Tổng phải bằng 100% (hiện tại:${(totalRate * 100).toFixed(2)}%)`
                                : 'Vui lòng nhập đủ ba tỷ lệ.'}
                        </span>
                    </div>
                )}
            </div>

            {/* Submit Button */}
            <div className="flex justify-end gap-2">
                <Button
                    type="submit"
                    disabled={!isValid || updateMutation.isPending}
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                    {updateMutation.isPending ? (
                        <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Đang lưu...
                        </>
                    ) : (
                        <>
                            <Save className="h-4 w-4 mr-2" />
                            Lưu thay đổi
                        </>
                    )}
                </Button>
            </div>

            <ConfirmDialog
                open={pending !== null}
                onOpenChange={(open) => { if (!open) setPending(null) }}
                title="Đổi tỷ lệ phân chia phí?"
                desc="Tỷ lệ mới áp dụng cho toàn hệ thống."
                cancelBtnText="Hủy"
                confirmText="Đổi tỷ lệ"
                handleConfirm={handleConfirm}
            >
                <ul className="space-y-1 text-sm">
                    {pending && (Object.keys(RATE_LABEL) as RateField[]).map((field) => (
                        <li key={field}>
                            {RATE_LABEL[field]}: {stored[field] === '' ? 'chưa có' : `${stored[field]}%`} → {toPercent(pending[field])}%
                        </li>
                    ))}
                </ul>
            </ConfirmDialog>
        </form>
    )
}

