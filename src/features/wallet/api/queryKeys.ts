export const walletKeys = {
    all: ['wallets'] as const,
    allMilestoneWallets: ['wallets-milestones'] as const,
    getMyWallet: ['wallets', 'me'] as const,
    getMilestoneWallet: (milestoneId: string) => ['wallets-milestones', { milestoneId }] as const,
}
