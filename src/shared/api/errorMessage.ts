import axios from 'axios'

/** The server's own message, or the fallback: axios' English text is never shown. */
export function getServerMessage(error: unknown, fallback: string): string {
    if (axios.isAxiosError<{ message?: string } | undefined>(error)) {
        return error.response?.data?.message || fallback
    }
    return fallback
}
