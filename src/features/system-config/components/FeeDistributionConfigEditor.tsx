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

/** Returns null until all three rates are entered. */
function toProperties(form: RateForm): FeeDistributionProperties | null {
    const { systemFeeRate, mentorShareRate, talentShareRate } = form
    if (systemFeeRate === '' || mentorShareRate === '' || talentShareRate === '') return null
    return { systemFeeRate, mentorShareRate, talentShareRate }
}

function formatShare(rate: number | '') {
    return rate === '' ? 'Chưa nhập tỷ lệ' : `${(rate * 100).toFixed(1)}% của tổng số tiền`
}

export function FeeDistributionConfigEditor({ config }: FeeDistributionConfigEditorProps) {
    const updateMutation = useUpdateSystemConfig<FeeDistributionProperties>()

    const [formData, setFormData] = useState<RateForm>(() =>
        readRates(config.properties)
    )

    // Update form data when config changes
    useEffect(() => {
        setFormData(readRates(config.properties))
    }, [config])

    const handleChange = (field: RateField, value: number | '') => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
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

        try {
            await updateMutation.mutateAsync({
                id: config.id,
                // The backend replaces the whole object, so send back what this form does not edit.
                properties: { ...config.properties, ...properties },
            })
            toast.success('Cập nhật cấu hình phân chia phí thành công!')
        } catch (error) {
            if (!isAlreadyShown(error)) toast.error(getServerMessage(error, 'Cập nhật cấu hình thất bại'))
        }
    }

    const isComplete = toProperties(formData) !== null
    const totalRate =
        Number(formData.systemFeeRate) +
        Number(formData.mentorShareRate) +
        Number(formData.talentShareRate)
    const isValid = isComplete && Math.abs(totalRate - 1) < 0.001

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* System Fee Rate */}
            <div className="space-y-2">
                <Label htmlFor="systemFeeRate">
                    Tỷ lệ phí hệ thống (System Fee Rate)
                </Label>
                <Input
                    id="systemFeeRate"
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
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
                    Tỷ lệ chia cho Mentor (Mentor Share Rate)
                </Label>
                <Input
                    id="mentorShareRate"
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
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
                    Tỷ lệ chia cho Talent (Talent Share Rate)
                </Label>
                <Input
                    id="talentShareRate"
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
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
                        className={`font-bold ${isValid ? 'text-green-600' : 'text-red-600'
                            }`}
                    >
                        {(totalRate * 100).toFixed(2)}%
                    </span>
                </div>
                {isValid ? (
                    <div className="flex items-center gap-2 text-sm text-green-600">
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
                    className="bg-[#2a9d8f] hover:bg-[#1e7a6e]"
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
        </form>
    )
}

