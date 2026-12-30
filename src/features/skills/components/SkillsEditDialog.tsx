import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/shared/components/ui/dialog'
import { SkillsForm } from './SkillsForm'
import { useUpdateSkill } from '../api/mutations'
import { toast } from 'sonner'
import { isAlreadyShown } from '@/shared/api/queryClient'
import { type SkillForm, type Skill } from '../utils/skillSchema'

interface SkillsEditDialogProps {
    isOpen: boolean
    onOpenChange: (isOpen: boolean) => void
    skill?: Skill
}

export function SkillsEditDialog({ isOpen, onOpenChange, skill }: SkillsEditDialogProps) {
    const updateMutation = useUpdateSkill()

    const handleUpdate = async (values: SkillForm) => {
        if (!skill) return

        try {
            await updateMutation.mutateAsync({
                id: skill.id,
                name: values.name,
                description: values.description || '',
                isDeleted: values.isDeleted,
            })
            toast.success('Cập nhật kỹ năng thành công!')
            onOpenChange(false)
        } catch (error) {
            if (!isAlreadyShown(error)) toast.error('Cập nhật kỹ năng thất bại!')
        }
    }

    const handleClose = () => {
        onOpenChange(false)
    }

    const isUpdateLoading = updateMutation.isPending

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className='sm:max-w-[500px]'>
                <DialogHeader>
                    <DialogTitle>Chỉnh sửa kỹ năng</DialogTitle>
                    <DialogDescription>
                        Cập nhật thông tin kỹ năng. Tên kỹ năng là bắt buộc.
                    </DialogDescription>
                </DialogHeader>
                {skill && (
                    <SkillsForm
                        mode='edit'
                        initialData={{
                            name: skill.name,
                            description: skill.description ?? undefined,
                            id: skill.id,
                                isDeleted: skill.isDeleted ?? false,
                        }}
                        onSubmit={handleUpdate}
                        onCancel={handleClose}
                        isLoading={isUpdateLoading}
                    />
                )}
            </DialogContent>
        </Dialog>
    )
}

