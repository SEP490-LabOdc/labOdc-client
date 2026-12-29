import { ContentSection } from './ContentSection'
import { ProfileForm } from './ProfileForm'

export function SettingsProfile() {
    return (
        <ContentSection
            title='Hồ sơ'
            desc='Đây là cách người khác sẽ nhìn thấy bạn trên trang web.'
        >
            <ProfileForm />
        </ContentSection>
    )
}
