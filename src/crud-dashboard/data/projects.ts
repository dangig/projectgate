import type { GridFilterModel, GridPaginationModel, GridSortModel } from '@mui/x-data-grid';

export type ProjectDepartment = 'Market' | 'Finance' | 'Development';

export interface Project {
  id: number;
  name: string;
  gate: number;
  startDate: string;
  department: ProjectDepartment;
  approved: boolean;
  comments: string;
}

const INITIAL_PROJECTS_STORE: Project[] = [
  {
    id: 1,
    name: 'North Gate Expansion',
    gate: 25,
    startDate: '2025-07-16T00:00:00.000Z',
    department: 'Finance',
    approved: true,
    comments: 'Phase one planning complete.',
  },
  {
    id: 2,
    name: 'West Campus Retrofit',
    gate: 36,
    startDate: '2025-07-16T00:00:00.000Z',
    department: 'Market',
    approved: false,
    comments: 'Awaiting budget approval.',
  },
  {
    id: 3,
    name: 'Platform Modernization',
    gate: 19,
    startDate: '2025-07-16T00:00:00.000Z',
    department: 'Development',
    approved: true,
    comments: '',
  },
];

export function getProjectsStore(): Project[] {
  const stringifiedProjects = localStorage.getItem('projects-store');
  return stringifiedProjects ? JSON.parse(stringifiedProjects) : INITIAL_PROJECTS_STORE;
}

export function setProjectsStore(projects: Project[]) {
  return localStorage.setItem('projects-store', JSON.stringify(projects));
}

export async function getMany({
  paginationModel,
  filterModel,
  sortModel,
}: {
  paginationModel: GridPaginationModel;
  sortModel: GridSortModel;
  filterModel: GridFilterModel;
}): Promise<{ items: Project[]; itemCount: number }> {
  const projectsStore = getProjectsStore();

  let filteredProjects = [...projectsStore];

  if (filterModel?.items?.length) {
    filterModel.items.forEach(({ field, value, operator }) => {
      if (!field || value == null) {
        return;
      }

      filteredProjects = filteredProjects.filter((project) => {
        const projectValue = project[field as keyof Project];

        switch (operator) {
          case 'contains':
            return String(projectValue).toLowerCase().includes(String(value).toLowerCase());
          case 'equals':
            return projectValue === value;
          case 'startsWith':
            return String(projectValue).toLowerCase().startsWith(String(value).toLowerCase());
          case 'endsWith':
            return String(projectValue).toLowerCase().endsWith(String(value).toLowerCase());
          case '>':
            return projectValue > value;
          case '<':
            return projectValue < value;
          default:
            return true;
        }
      });
    });
  }

  if (sortModel?.length) {
    filteredProjects.sort((a, b) => {
      for (const { field, sort } of sortModel) {
        if (a[field as keyof Project] < b[field as keyof Project]) {
          return sort === 'asc' ? -1 : 1;
        }
        if (a[field as keyof Project] > b[field as keyof Project]) {
          return sort === 'asc' ? 1 : -1;
        }
      }
      return 0;
    });
  }

  const start = paginationModel.page * paginationModel.pageSize;
  const end = start + paginationModel.pageSize;
  const paginatedProjects = filteredProjects.slice(start, end);

  return {
    items: paginatedProjects,
    itemCount: filteredProjects.length,
  };
}

export async function getOne(projectId: number) {
  const projectsStore = getProjectsStore();

  const projectToShow = projectsStore.find((project) => project.id === projectId);

  if (!projectToShow) {
    throw new Error('Project not found');
  }
  return projectToShow;
}

export async function createOne(data: Omit<Project, 'id'>) {
  const projectsStore = getProjectsStore();

  const newProject = {
    id: projectsStore.reduce((max, project) => Math.max(max, project.id), 0) + 1,
    ...data,
  };

  setProjectsStore([...projectsStore, newProject]);

  return newProject;
}

export async function updateOne(projectId: number, data: Partial<Omit<Project, 'id'>>) {
  const projectsStore = getProjectsStore();

  let updatedProject: Project | null = null;

  setProjectsStore(
    projectsStore.map((project) => {
      if (project.id === projectId) {
        updatedProject = { ...project, ...data };
        return updatedProject;
      }
      return project;
    }),
  );

  if (!updatedProject) {
    throw new Error('Project not found');
  }
  return updatedProject;
}

export async function deleteOne(projectId: number) {
  const projectsStore = getProjectsStore();

  setProjectsStore(projectsStore.filter((project) => project.id !== projectId));
}

type ValidationResult = { issues: { message: string; path: (keyof Project)[] }[] };

export function validate(project: Partial<Project>): ValidationResult {
  let issues: ValidationResult['issues'] = [];

  if (!project.name) {
    issues = [...issues, { message: 'Name is required', path: ['name'] }];
  }

  if (project.gate === undefined || project.gate === null || Number.isNaN(Number(project.gate))) {
    issues = [...issues, { message: 'Gate is required', path: ['gate'] }];
  } else if (Number(project.gate) < 1) {
    issues = [...issues, { message: 'Gate must be at least 1', path: ['gate'] }];
  }

  if (!project.startDate) {
    issues = [...issues, { message: 'Start date is required', path: ['startDate'] }];
  }

  if (!project.department) {
    issues = [...issues, { message: 'Department is required', path: ['department'] }];
  } else if (!['Market', 'Finance', 'Development'].includes(project.department)) {
    issues = [
      ...issues,
      {
        message: 'Department must be "Market", "Finance" or "Development"',
        path: ['department'],
      },
    ];
  }

  return { issues };
}
