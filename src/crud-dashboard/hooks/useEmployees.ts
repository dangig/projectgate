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
  type Employee,
} from '../data/employees';

export type EmployeesListParams = {
  paginationModel: GridPaginationModel;
  sortModel: GridSortModel;
  filterModel: GridFilterModel;
};

export const employeeKeys = {
  all: ['employees'] as const,
  lists: () => [...employeeKeys.all, 'list'] as const,
  list: (params: EmployeesListParams) => [...employeeKeys.lists(), params] as const,
  details: () => [...employeeKeys.all, 'detail'] as const,
  detail: (id: number) => [...employeeKeys.details(), id] as const,
};

export function useEmployeesList(
  params: EmployeesListParams,
  options?: Pick<UseQueryOptions<{ items: Employee[]; itemCount: number }>, 'enabled'>,
) {
  return useQuery({
    queryKey: employeeKeys.list(params),
    queryFn: () => getMany(params),
    ...options,
  });
}

export function useEmployee(id: number, options?: Pick<UseQueryOptions<Employee>, 'enabled'>) {
  return useQuery({
    queryKey: employeeKeys.detail(id),
    queryFn: () => getOne(id),
    enabled: Number.isFinite(id) && id > 0,
    ...options,
  });
}

export function useCreateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Omit<Employee, 'id'>) => createOne(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.all });
    },
  });
}

export function useUpdateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<Omit<Employee, 'id'>>;
    }) => updateOne(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.all });
      queryClient.invalidateQueries({ queryKey: employeeKeys.detail(variables.id) });
    },
  });
}

export function useDeleteEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteOne(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.all });
    },
  });
}
