import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { Button } from '@/shared/components/ui/button'
import { useAuthStore } from '@/shared/stores/authStore'

export function UnsupportedAccount() {
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const handleSignOut = async () => {
    logout()
    await navigate({ to: '/sign-in' })
    // After navigating, so no mounted component refetches what is being removed
    queryClient.clear()
    toast.success('Đăng xuất thành công!')
  }

  return (
    <main className='m-auto flex h-svh w-full flex-col items-center justify-center gap-2 p-8 text-center'>
      <h1 className='text-2xl font-bold'>Tài khoản chưa được hỗ trợ</h1>
      <p className='text-muted-foreground'>
        Vai trò của tài khoản này chưa có trang sử dụng trên hệ thống. Vui lòng liên hệ quản trị viên.
      </p>
      <Button className='mt-6' onClick={handleSignOut}>
        Đăng xuất
      </Button>
    </main>
  )
}
