export interface UserResponse {
    id: string
    email: string
    phone: string | null
    fullName: string
    birthDate: string | null
    avatarUrl: string | null
    role: string
    gender: 'MALE' | 'FEMALE' | 'OTHER' | null
    address: string | null
    status: string
    // Read by the closure history; odc-server main does not send it
    name?: string
}

export interface AvailableMentor {
    id: string
    name: string
    email: string
    avatarUrl: string | null
    projectCount: number
}

export interface SubmittedCv {
    projectName: string
    submittedAt: string
    fileLink: string
    fileName: string
}
