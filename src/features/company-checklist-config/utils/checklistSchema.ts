import { z } from 'zod'

export const checklistSchema = z.object({
  name: z.string().min(3, 'Tên check-list phải có ít nhất 3 ký tự').max(100),
  description: z.string().min(10, 'Mô tả phải có ít nhất 10 ký tự').max(500),
  entityType: z.string().min(1, 'Loại entity là bắt buộc'),
  groups: z
    .array(
      z.object({
        title: z.string().min(1, 'Tên nhóm không được để trống'),
        items: z
          .array(
            z.object({
              content: z.string().min(1, 'Nội dung mục không được để trống'),
              required: z.boolean(), // ✅ KHÔNG default(false)
            })
          )
          .min(1, 'Mỗi nhóm phải có ít nhất 1 mục'),
      })
    )
    .min(1, 'Phải có ít nhất 1 nhóm'),
})

export type ChecklistForm = z.infer<typeof checklistSchema>
