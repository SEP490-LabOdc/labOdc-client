import { useState, type FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import axios from 'axios'
import { toast } from 'sonner'
import { useResendOtp, useResetPassword } from '@/features/auth/api/mutations'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { isAlreadyShown } from '@/shared/api/queryClient'

/** One message per failure: the query client already shows some of them. */
const showError = (error: unknown, fallback: string) => {
    if (isAlreadyShown(error)) return
    const message = axios.isAxiosError<{ message?: string } | undefined>(error) && error.response?.data?.message
    toast.error(message || fallback)
}

export function ForgotPasswordPage() {
    const [step, setStep] = useState<'email' | 'otp' | 'done'>('email')
    const [email, setEmail] = useState('')
    const [otp, setOtp] = useState('')
    const sendOtp = useResendOtp()
    const resetPassword = useResetPassword()

    const requestOtp = async () => {
        try {
            await sendOtp.mutateAsync(email.trim())
            setStep('otp')
            toast.success('Đã gửi mã xác thực đến email của bạn.')
        } catch (error) {
            showError(error, 'Không gửi được mã xác thực. Vui lòng thử lại.')
        }
    }

    const handleEmailSubmit = (event: FormEvent) => {
        event.preventDefault()
        void requestOtp()
    }

    const handleOtpSubmit = async (event: FormEvent) => {
        event.preventDefault()
        try {
            await resetPassword.mutateAsync({ email: email.trim(), otp })
            setStep('done')
        } catch (error) {
            showError(error, 'Không đặt lại được mật khẩu. Vui lòng thử lại.')
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-background p-4">
            <div className="w-full max-w-md space-y-6 rounded-md border bg-card p-8 shadow-sm">
                <h1 className="text-2xl font-bold text-foreground">Quên mật khẩu</h1>

                {step === 'email' && (
                    <form onSubmit={handleEmailSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email của tài khoản</Label>
                            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                        </div>
                        <Button type="submit" className="w-full" disabled={sendOtp.isPending}>
                            {sendOtp.isPending ? 'Đang gửi…' : 'Gửi mã xác thực'}
                        </Button>
                    </form>
                )}

                {step === 'otp' && (
                    <form onSubmit={handleOtpSubmit} className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                            Nhập mã 6 chữ số đã gửi đến <strong>{email.trim()}</strong>. Mã có hiệu lực trong 5 phút.
                        </p>
                        <div className="space-y-2">
                            <Label htmlFor="otp">Mã xác thực</Label>
                            <Input
                                id="otp"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                            />
                        </div>
                        <Button type="submit" className="w-full" disabled={otp.length !== 6 || resetPassword.isPending}>
                            {resetPassword.isPending ? 'Đang xử lý…' : 'Đặt lại mật khẩu'}
                        </Button>
                        <div className="flex justify-between">
                            <Button type="button" variant="link" className="px-0" onClick={() => { setOtp(''); setStep('email') }}>
                                Đổi email
                            </Button>
                            <Button type="button" variant="link" className="px-0" disabled={sendOtp.isPending} onClick={() => void requestOtp()}>
                                Gửi lại mã
                            </Button>
                        </div>
                    </form>
                )}

                {step === 'done' && (
                    <p className="text-sm text-foreground">
                        Mật khẩu mới đã được gửi đến <strong>{email.trim()}</strong>. Hãy dùng mật khẩu đó để đăng nhập.
                    </p>
                )}

                <Link to="/sign-in" className="block text-center text-sm font-medium hover:underline">
                    Quay lại đăng nhập
                </Link>
            </div>
        </main>
    )
}
