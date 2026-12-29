import React, { useState } from 'react'
import useDialogState from '@/shared/hooks/useDialogState'
import { type Project } from '../utils/projectSchema'

type ProjectsDialogType = 'add' | 'edit' | 'delete'

type ProjectsContextType = {
    open: ProjectsDialogType | null
    setOpen: (str: ProjectsDialogType | null) => void
    currentRow: Project | null
    setCurrentRow: React.Dispatch<React.SetStateAction<Project | null>>
}

const ProjectsContext = React.createContext<ProjectsContextType | null>(null)

export function ProjectsProvider({ children }: { children: React.ReactNode }) {
    const [open, setOpen] = useDialogState<ProjectsDialogType>(null)
    const [currentRow, setCurrentRow] = useState<Project | null>(null)

    return (
        <ProjectsContext value={{ open, setOpen, currentRow, setCurrentRow }}>
            {children}
        </ProjectsContext>
    )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useProjects = () => {
    const projectContext = React.useContext(ProjectsContext)

    if (!projectContext) {
        throw new Error('useProjects has to be used within <ProjectsContext>')
    }

    return projectContext
}
