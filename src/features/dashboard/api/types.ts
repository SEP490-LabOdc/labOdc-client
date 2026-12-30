export interface MonthlyTotal {
    /** YYYY-MM */
    month: string
    total: number
}

export interface ProjectOverview {
    pendingProjects: number
    activeProjects: number
    recruitingProjects: number
    joinedStudents: number
    availableMentors: number
}

export interface CompanyOverview {
    pendingCompanies: number
    activeCompanies: number
}

export interface UserOverview {
    totalMentors: number
    totalStudents: number
}
