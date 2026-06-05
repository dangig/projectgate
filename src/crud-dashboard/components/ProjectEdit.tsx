import * as React from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useNavigate, useParams } from 'react-router';
import useNotifications from '../hooks/useNotifications/useNotifications';
import { validate as validateProject } from '../data/projects';
import { useProject, useUpdateProject } from '../hooks/useProjects';
import ProjectForm, {
  type FormFieldValue,
  type ProjectFormState,
} from './ProjectForm';
import PageContainer from './PageContainer';

function ProjectEditForm({
  initialValues,
  onSubmit,
}: {
  initialValues: Partial<ProjectFormState['values']>;
  onSubmit: (formValues: Partial<ProjectFormState['values']>) => Promise<void>;
}) {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const notifications = useNotifications();

  const [formState, setFormState] = React.useState<ProjectFormState>(() => ({
    values: initialValues,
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
    setFormValues(initialValues);
  }, [initialValues, setFormValues]);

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
      await onSubmit({
        ...formValues,
        comments: formValues.comments ?? '',
      });
      notifications.show('Project edited successfully.', {
        severity: 'success',
        autoHideDuration: 3000,
      });

      navigate('/projects');
    } catch (editError) {
      notifications.show(
        `Failed to edit project. Reason: ${(editError as Error).message}`,
        {
          severity: 'error',
          autoHideDuration: 3000,
        },
      );
      throw editError;
    }
  }, [formValues, navigate, notifications, onSubmit, setFormErrors]);

  return (
    <ProjectForm
      formState={formState}
      onFieldChange={handleFormFieldChange}
      onSubmit={handleFormSubmit}
      onReset={handleFormReset}
      submitButtonLabel="Save"
      backButtonPath={`/projects/${projectId}`}
    />
  );
}

export default function ProjectEdit() {
  const { projectId } = useParams();
  const id = Number(projectId);

  const {
    data: project,
    error,
    isLoading,
  } = useProject(id);

  const updateProjectMutation = useUpdateProject();

  const handleSubmit = React.useCallback(
    async (formValues: Partial<ProjectFormState['values']>) => {
      await updateProjectMutation.mutateAsync({ id, data: formValues });
    },
    [id, updateProjectMutation],
  );

  const renderEdit = React.useMemo(() => {
    if (isLoading) {
      return (
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            m: 1,
          }}
        >
          <CircularProgress />
        </Box>
      );
    }
    if (error) {
      return (
        <Box sx={{ flexGrow: 1 }}>
          <Alert severity="error">{error.message}</Alert>
        </Box>
      );
    }

    if (!project) {
      return null;
    }

    // remove id field from initialValues
    const { id: _id, ...initialValues } = project;
    return <ProjectEditForm initialValues={initialValues} onSubmit={handleSubmit} />;
  }, [isLoading, error, project, handleSubmit]);

  return (
    <PageContainer
      title={`Edit Project ${projectId}`}
      breadcrumbs={[
        { title: 'Projects', path: '/projects' },
        { title: `Project ${projectId}`, path: `/projects/${projectId}` },
        { title: 'Edit' },
      ]}
    >
      <Box sx={{ display: 'flex', flex: 1 }}>{renderEdit}</Box>
    </PageContainer>
  );
}
