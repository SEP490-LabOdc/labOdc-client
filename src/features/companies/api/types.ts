import type { CompanyStatus } from '../utils/companySchema'

export interface MyCompanyInfo {
    id: string
    name: string
    email: string
    phone: string
    taxCode: string
    address: string
    description: string
    website: string
    domain: string
    status: string
}

export interface PatchPendingCompanyPayload {
    id: string
    status: 'ACTIVE' | 'UPDATE_REQUIRED'
    templateId: string
    assigneeId: string
    notes?: string
    items: {
        templateItemId: string
        completedById: string
        isChecked: boolean
    }[]
}

export interface SearchCompaniesPayload {
    filters: [
        {
            key: string,
            operator: string,
            value: string,
            valueTo: Object
        }
    ],
    sorts: [
        {
            key: string,
            direction: string
        }
    ],
    page: number,
    size: number
}

export interface Company {
    id: string
    name: string
    email: string
    phone: string
    taxCode: string
    address: string
    logo: string
    banner?: string
    description: string
    website: string
    status: string
    domain: string
    contactPersonName: string
    contactPersonEmail: string
    contactPersonPhone: string
}

export interface CompanyDocumentResponse {
    id: string
    fileName?: string
    fileUrl: string
    type: string
}

export interface CompanyListItem extends Omit<Company, 'status' | 'banner'> {
    status: CompanyStatus
    // The table schema expects it; odc-server main sends it on the detail only
    banner: string | null
    createdAt: string
    getCompanyDocumentResponses: CompanyDocumentResponse[]
}

export interface CompanyDetail extends CompanyListItem {
    userId: string
}

export interface PublicCompany {
    id: string
    name: string
    email: string
    phone: string
    address: string
    description: string
    logo: string
    banner: string
    website: string
    domain: string
    createdAt: string
    // The detail screen reads these; odc-server main does not send them
    industry?: string
    rating?: number
    reviews?: number
    foundedYear?: number
    location?: string
}

export interface CompanyChecklists {
    checklists: { id: string; checked: boolean }[]
}

export interface ChecklistTemplate {
    id: string
    name: string
    description: string
    entityType: string
    createdAt: string
    groups: {
        id: string
        title: string
        displayOrder: number
        items: {
            id: string
            content: string
            displayOrder: number
            required: boolean
            isDeleted: boolean
            // Added by ApproveCompany from the company's saved checklist
            checked?: boolean
        }[]
    }[]
}

