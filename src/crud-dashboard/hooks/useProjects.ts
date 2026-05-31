import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from '@tanstack/react-query';
import type {
  GridFilterModel,
  GridPaginationModel,
  GridSortModel,
} from '@mui/x-data-grid';
import {
  createOne,
  deleteOne,
  getMany,
  getOne,
  updateOne,
  type Project,
} from '../data/projects';

export type ProjectsListParams = {
  paginationModel: GridPaginationModel;
  sortModel: GridSortModel;
  filterModel: GridFilterModel;
};

export const projectKeys = {
  all: ['projects'] as const,
  lists: () => [...projectKeys.all, 'list'] as const,
  list: (params: ProjectsListParams) => [...projectKeys.lists(), params] as const,
  details: () => [...projectKeys.all, 'detail'] as const,
  detail: (id: number) => [...projectKeys.details(), id] as const,
};

export function useProjectsList(
  params: ProjectsListParams,
  options?: Pick<UseQueryOptions<{ items: Project[]; itemCount: number }>, 'enabled'>,
) {
  return useQuery({
    queryKey: projectKeys.list(params),
    queryFn: () => getMany(params),
    ...options,
  });
}

export function useProject(id: number, options?: Pick<UseQueryOptions<Project>, 'enabled'>) {
  return useQuery({
    queryKey: projectKeys.detail(id),
    queryFn: () => getOne(id),
    enabled: Number.isFinite(id) && id > 0,
    ...options,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Omit<Project, 'id'>) => createOne(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.all });
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<Omit<Project, 'id'>>;
    }) => updateOne(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.all });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(variables.id) });
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteOne(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.all });
    },
  });
}
