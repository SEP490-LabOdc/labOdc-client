/** The path to return to after sign-in, only if it stays inside this app. */
export function getSafeRedirect(redirectTo: string | undefined): string | undefined {
    if (!redirectTo?.startsWith('/')) return undefined
    const url = new URL(redirectTo, window.location.origin)
    // "//host" leaves the app, also when it only appears after the path is normalised.
    if (url.origin !== window.location.origin || url.pathname.startsWith('//')) return undefined
    return url.pathname + url.search + url.hash
}
