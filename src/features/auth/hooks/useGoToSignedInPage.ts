import { useNavigate, useRouter } from '@tanstack/react-router'
import { getSafeRedirect } from '../utils/getSafeRedirect'

/** Goes to the page asked for before sign-in, or else to the role's home page. */
export function useGoToSignedInPage(redirectTo: string | undefined) {
    const navigate = useNavigate()
    const router = useRouter()

    return (homePath: string) => {
        const target = getSafeRedirect(redirectTo)
        if (target) router.history.push(target)
        else navigate({ to: homePath })
    }
}
