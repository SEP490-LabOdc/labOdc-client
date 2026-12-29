import { ContentSection } from './ContentSection'
import { AccountForm } from './AccountForm'

export function SettingsAccount() {
    return (
        <ContentSection
            title='Tài khoản'
            desc='Cập nhật cài đặt tài khoản của bạn. Thiết lập ngôn ngữ và múi giờ ưu tiên.'
        >
            <AccountForm />
        </ContentSection>
    )
}