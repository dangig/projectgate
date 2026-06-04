import type { GridFilterModel, GridPaginationModel, GridSortModel } from '@mui/x-data-grid';
import { graphqlRequest } from '../../lib/graphqlClient';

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

/**
 * Fields selected for every project returned by the GraphQL server. Kept in one
 * place so each operation stays in sync with the {@link Project} type above.
 */
const PROJECT_FIELDS = `
  id
  name
  gate
  startDate
  department
  approved
  comments
`;

/** Shape sent to / accepted by the server for create and update operations. */
type ProjectInput = Omit<Project, 'id'>;

interface ProjectsPage {
  items: Project[];
  itemCount: number;
}

/**
 * Translates the MUI DataGrid filter model into the server-side filter input.
 * Items without a field or value are dropped, mirroring the previous behaviour.
 */
function toFilterInput(filterModel: GridFilterModel) {
  return (filterModel?.items ?? [])
    .filter((item) => item.field && item.value != null && item.value !== '')
    .map((item) => ({
      field: item.field,
      operator: item.operator,
      value: String(item.value),
    }));
}

function toSortInput(sortModel: GridSortModel) {
  return (sortModel ?? [])
    .filter((item) => item.sort)
    .map((item) => ({ field: item.field, sort: item.sort }));
}

export async function getMany({
  paginationModel,
  filterModel,
  sortModel,
}: {
  paginationModel: GridPaginationModel;
  sortModel: GridSortModel;
  filterModel: GridFilterModel;
}): Promise<ProjectsPage> {
  const query = `
    query Projects(
      $pagination: PaginationInput!
      $sort: [ProjectSortInput!]
      $filter: [ProjectFilterInput!]
    ) {
      projects(pagination: $pagination, sort: $sort, filter: $filter) {
        items {${PROJECT_FIELDS}}
        itemCount
      }
    }
  `;

  const variables = {
    pagination: {
      page: paginationModel.page,
      pageSize: paginationModel.pageSize,
    },
    sort: toSortInput(sortModel),
    filter: toFilterInput(filterModel),
  };

  const data = await graphqlRequest<{ projects: ProjectsPage }>(query, variables);
  return data.projects;
}

export async function getOne(projectId: number): Promise<Project> {
  const query = `
    query Project($id: Int!) {
      project(id: $id) {${PROJECT_FIELDS}}
    }
  `;

  const data = await graphqlRequest<{ project: Project | null }>(query, {
    id: projectId,
  });

  if (!data.project) {
    throw new Error('Project not found');
  }
  return data.project;
}

export async function createOne(input: ProjectInput): Promise<Project> {
  const mutation = `
    mutation CreateProject($input: ProjectInput!) {
      createProject(input: $input) {${PROJECT_FIELDS}}
    }
  `;

  const data = await graphqlRequest<{ createProject: Project }>(mutation, {
    input,
  });
  return data.createProject;
}

export async function updateOne(
  projectId: number,
  input: Partial<ProjectInput>,
): Promise<Project> {
  const mutation = `
    mutation UpdateProject($id: Int!, $input: ProjectUpdateInput!) {
      updateProject(id: $id, input: $input) {${PROJECT_FIELDS}}
    }
  `;

  const data = await graphqlRequest<{ updateProject: Project | null }>(mutation, {
    id: projectId,
    input,
  });

  if (!data.updateProject) {
    throw new Error('Project not found');
  }
  return data.updateProject;
}

export async function deleteOne(projectId: number): Promise<void> {
  const mutation = `
    mutation DeleteProject($id: Int!) {
      deleteProject(id: $id)
    }
  `;

  await graphqlRequest<{ deleteProject: unknown }>(mutation, { id: projectId });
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
