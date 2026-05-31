import * as React from 'react';
import { useNavigate } from 'react-router';
import useNotifications from '../hooks/useNotifications/useNotifications';
import { validate as validateProject, type Project } from '../data/projects';
import { useCreateProject } from '../hooks/useProjects';
import ProjectForm, {
  type FormFieldValue,
  type ProjectFormState,
} from './ProjectForm';
import PageContainer from './PageContainer';

const INITIAL_FORM_VALUES: Partial<ProjectFormState['values']> = {
  department: 'Market',
  approved: true,
  comments: '',
};

export default function ProjectCreate() {
  const navigate = useNavigate();

  const notifications = useNotifications();
  const createProjectMutation = useCreateProject();

  const [formState, setFormState] = React.useState<ProjectFormState>(() => ({
    values: INITIAL_FORM_VALUES,
    errors: {},
  }));
  const formValues = formState.values;
  const formErrors = formState.errors;

  const setFormValues = React.useCallback(
    (newFormValues: Partial<ProjectFormState['values']>) => {
      setFormState((previousState) => ({
        ...previousState,
        values: newFormValues,
      }));
    },
    [],
  );

  const setFormErrors = React.useCallback(
    (newFormErrors: Partial<ProjectFormState['errors']>) => {
      setFormState((previousState) => ({
        ...previousState,
        errors: newFormErrors,
      }));
    },
    [],
  );

  const handleFormFieldChange = React.useCallback(
    (name: keyof ProjectFormState['values'], value: FormFieldValue) => {
      const validateField = async (values: Partial<ProjectFormState['values']>) => {
        const { issues } = validateProject(values);
        setFormErrors({
          ...formErrors,
          [name]: issues?.find((issue) => issue.path?.[0] === name)?.message,
        });
      };

      const newFormValues = { ...formValues, [name]: value };

      setFormValues(newFormValues);
      validateField(newFormValues);
    },
    [formValues, formErrors, setFormErrors, setFormValues],
  );

  const handleFormReset = React.useCallback(() => {
    setFormValues(INITIAL_FORM_VALUES);
  }, [setFormValues]);

  const handleFormSubmit = React.useCallback(async () => {
    const { issues } = validateProject(formValues);
    if (issues && issues.length > 0) {
      setFormErrors(
        Object.fromEntries(issues.map((issue) => [issue.path?.[0], issue.message])),
      );
      return;
    }
    setFormErrors({});

    try {
      await createProjectMutation.mutateAsync({
        ...(formValues as Omit<Project, 'id'>),
        comments: formValues.comments ?? '',
      });
      notifications.show('Project created successfully.', {
        severity: 'success',
        autoHideDuration: 3000,
      });

      navigate('/projects');
    } catch (createError) {
      notifications.show(
        `Failed to create project. Reason: ${(createError as Error).message}`,
        {
          severity: 'error',
          autoHideDuration: 3000,
        },
      );
      throw createError;
    }
  }, [formValues, navigate, notifications, setFormErrors, createProjectMutation]);

  return (
    <PageContainer
      title="New Project"
      breadcrumbs={[{ title: 'Projects', path: '/projects' }, { title: 'New' }]}
    >
      <ProjectForm
        formState={formState}
        onFieldChange={handleFormFieldChange}
        onSubmit={handleFormSubmit}
        onReset={handleFormReset}
        submitButtonLabel="Create"
      />
    </PageContainer>
  );
}
