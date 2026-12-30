import React from 'react'
import type { Report } from '@/features/reports'
import { ProjectStatus } from './enums'

export interface Skill {
  id: string
  name: string
  description: string
}

export interface ProjectMentor {
  id: string
  name: string
  avatar: string
  roleName: string
  leader: boolean
}

export interface TeamMember {
  id: string
  name: string
  avatar?: string
  roleName: string
  leader?: boolean
}

export interface ProjectMember {
  projectMemberId?: string
  userId?: string
  fullName?: string
  email?: string
  phone?: string
  avatarUrl?: string
  roleName?: string
  isActive?: boolean
  joinedAt?: string
  leftAt?: string | null
}

/** A member as `GET /projects/{id}/project-members` returns it. */
export type ProjectMemberDetail = ProjectMember &
  Required<
    Pick<ProjectMember, 'projectMemberId' | 'userId' | 'fullName' | 'email' | 'avatarUrl' | 'roleName'>
  >

export interface ProjectListItem {
  id: string
  title: string
  description: string
  status: ProjectStatus
  startDate: string
  endDate: string
  budget: number
  mentors: ProjectMentor[]
  skills: Skill[]
  companyName?: string
}

export interface Project {
  projectId: string
  projectName: string
  description: string
  startDate: string
  endDate: string
  currentApplicants: number
  mentors: ProjectMentor[]
  skills: Skill[]
  budget?: number
  status?: ProjectStatus
}

export interface Note {
  id: number;
  title: string;
  content: string;
  date: string;
  author: string;
}

export interface Activity {
  id: number;
  user: TeamMember;
  action: string;
  timestamp: string;
  detail?: React.ReactNode;
}

export interface Invoice {
  id: string;
  name: string;
  date: string;
  amount: number;
  status: string;
}

export interface ProjectDetail {
  id: string
  companyId: string
  mentorId: string
  title: string
  description: string
  status: string
  isOpenForApplications: boolean
  startDate: string
  endDate: string
  budget: number
  remainingBudget?: number
  skills: Skill[]
  mentors: ProjectMentor[]
  talents?: TeamMember[]
  createdAt: string
  updatedAt: string
  createdBy: string
  createdByName: string
  createdByAvatar: string
  currentMilestoneId: string
  currentMilestoneName: string
  companyName: string
}

export interface ReportRecipient {
  id: string
  name: string
  roleName: string
  avatar: string
}

export interface CompanyProject {
  id: string
  title: string
  description: string
  status: ProjectStatus
  startDate: string
  endDate: string
  budget: string
  skills: Skill[]
}

export interface CompanyProjects {
  companyId: string
  companyName: string
  projectResponses: CompanyProject[]
}

export interface ProjectApplicant {
  id: string
  userId: string
  name: string
  cvUrl: string
  status: string
  appliedAt: string
  /** The backend sends this object in snake_case. */
  aiScanResult?: {
    is_cv: boolean
    reason: string
    match_score: number
    summary: string
    pros: string[]
    cons: string[]
  }
}

export interface ProjectDocument {
  id: string
  projectId: string
  documentName: string
  documentUrl: string
  documentType: string
  uploadedAt: string
}

export interface ProjectApplicationStatus {
  projectApplicationId?: string
  canApply: boolean
  fileLink?: string
  fileName?: string
  status?: string
  submittedAt?: string
}

export interface MilestoneDocument {
  id: string
  fileName: string
  fileUrl: string
  s3Key: string
  uploadedAt: string
  entityId: string
}

export type MilestoneReport = Omit<
  Report,
  | 'companyId'
  | 'companyName'
  | 'companyLogo'
  | 'companyEmail'
  | 'userCompanyId'
  | 'userCompanyEmail'
  | 'userCompanyAvatar'
> & { recipientId: string }

export interface TalentApplication {
  id: string
  userId: string
  projectId: string
  projectName: string
  cvUrl: string
  status: string
  appliedAt: string
  updatedAt: string
}

/** The list returns a different subset of these fields for each role. */
export interface ClosureRequestView {
  id: string
  status: string
  reason?: string
  summary: string
  createdAt: string
  projectId?: string
  projectTitle?: string
  createdBy?: string
  createdByName?: string
  createdByAvatar?: string
  labAdminComment?: string
  labAdminReviewedAt?: string
  companyComment?: string
}

export interface AvailableMentor {
  id: string
  name: string
  email: string
  avatarUrl: string
  projectCount: number
}

export interface SubmittedApplication {
  id: string
  cvUrl: string
  status: string
  appliedAt: string
}

