import { ProjectStatus } from '@/hooks/api/projects'

// Project status color mapping
const StatusColorMap: Record<ProjectStatus, string> = {
  // PENDING: Vàng (Cảnh báo nhẹ/Chờ đợi) -> Giữ nguyên
  [ProjectStatus.PENDING]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  // UPDATE_REQUIRED: Cam (Cần chú ý hơn vàng/Hành động gấp) -> Giữ nguyên
  [ProjectStatus.UPDATE_REQUIRED]: 'bg-orange-100 text-orange-800 border-orange-200',
  // REJECTED: Đỏ (Lỗi/Tiêu cực/Dừng lại) -> Giữ nguyên
  [ProjectStatus.REJECTED]: 'bg-red-100 text-red-800 border-red-200',
  // PLANNING: Tím nhạt hoặc Indigo (Giai đoạn ý tưởng/Trừu tượng)
  [ProjectStatus.PLANNING]: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  // ON_GOING: Xanh dương (Tiêu chuẩn cho trạng thái "In Progress"/Đang hoạt động)
  [ProjectStatus.ON_GOING]: 'bg-blue-100 text-blue-800 border-blue-200',
  // CLOSED: Xám đá (Slate) (Trung tính/Vô hiệu hóa/Lưu trữ)
  [ProjectStatus.CLOSED]: 'bg-slate-100 text-slate-600 border-slate-200',
  // COMPLETED: Xanh lá (Thành công/Hoàn tất)
  [ProjectStatus.COMPLETED]: 'bg-green-100 text-green-800 border-green-200',
  // PAUSED: Hổ phách (Trạng thái tĩnh/Tạm dừng - khác với đang chờ xử lý)
  [ProjectStatus.PAUSED]: 'bg-amber-100 text-amber-800 border-amber-200',
  // PENDING_START: Xanh da trời/Sky (Tươi sáng, báo hiệu sắp bắt đầu)
  [ProjectStatus.PENDING_START]: 'bg-sky-100 text-sky-800 border-sky-200',
  // PAID: Ngọc lục bảo (Emerald) (Thường dùng cho Tài chính/Tiền tệ/An toàn)
  [ProjectStatus.PAID]: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  // PENDING_CLOSURE: trung gian giữa đang hoạt động (blue) và hoàn tất (green)
  [ProjectStatus.PENDING_CLOSURE]: 'bg-teal-100 text-teal-800 border-teal-200',
}

// Project status label mapping
const StatusLabelMap: Record<ProjectStatus, string> = {
  [ProjectStatus.PENDING]: 'Chờ duyệt',
  [ProjectStatus.UPDATE_REQUIRED]: 'Cần cập nhật',
  [ProjectStatus.REJECTED]: 'Từ chối',
  [ProjectStatus.PLANNING]: 'Lên kế hoạch',
  [ProjectStatus.ON_GOING]: 'Đang thực hiện',
  [ProjectStatus.CLOSED]: 'Đã đóng',
  [ProjectStatus.COMPLETED]: 'Hoàn thành',
  [ProjectStatus.PAUSED]: 'Tạm dừng',
  [ProjectStatus.PENDING_START]: 'Chờ bắt đầu',
  [ProjectStatus.PAID]: 'Đã thanh toán',
  [ProjectStatus.PENDING_CLOSURE]: 'Đang chờ đóng',
}

export function getStatusColor(status: string): string {
  return StatusColorMap[status as ProjectStatus] || 'bg-gray-100 text-gray-800 border-gray-200'
}

export function getStatusLabel(status: string): string {
  return StatusLabelMap[status as ProjectStatus] || status
}

export const getTagColor = (tag: string) => {
  if (tag.toLowerCase().includes('admin')) {
    return 'bg-pink-100 text-pink-800'
  }
  if (tag.toLowerCase().includes('tech')) {
    return 'bg-blue-100 text-blue-800'
  }
  return 'bg-gray-100 text-gray-800'
}
