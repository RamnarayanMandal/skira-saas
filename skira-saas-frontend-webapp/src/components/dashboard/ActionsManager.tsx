/**
 * Actions Manager - Dynamic Workflow Automation
 * Manages workflow automation and action configuration with real API integration
 **/

import { Card, CardContent } from '@/components/ui/card';
import {
  createWorkflow,
  deleteWorkflow,
  executeWorkflow,
  getAllWorkflowExecutions,
  getWorkflows,
  updateWorkflow,
  updateWorkflowStatus,
  type WorkflowAction,
  type WorkflowExecution,
} from '@/services/workflowService';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import { useTheme } from 'next-themes';
import { ActionsSearchBar } from './actions/ActionsSearchBar';
import { ActionsTable } from './actions/ActionsTable';
import { CreateWorkflowDialog } from './actions/CreateWorkflowDialog';
import { DeleteWorkflowDialog } from './actions/DeleteWorkflowDialog';
import { EditWorkflowDialog } from './actions/EditWorkflowDialog';
import { ExecutionsTable } from './actions/ExecutionsTable';

interface ActionsManagerProps {
  searchQuery?: string;
  statusFilter?: string;
}

export function ActionsManager({
  searchQuery = '',
  statusFilter = 'all',
}: Readonly<ActionsManagerProps>) {
  const [workflows, setWorkflows] = useState<WorkflowAction[]>([]);
  const [executions, setExecutions] = useState<WorkflowExecution[]>([]);
  const [loading, setLoading] = useState(true);
  const [executionsLoading, setExecutionsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [workflowToEdit, setWorkflowToEdit] = useState<WorkflowAction | null>(null);
  const [workflowToDelete, setWorkflowToDelete] = useState<WorkflowAction | null>(null);

  // Load workflows on component mount
  const loadWorkflows = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getWorkflows({
        status: statusFilter !== 'all' ? (statusFilter as WorkflowAction['status']) : undefined,
      });

      if (response.success && Array.isArray(response.data)) {
        setWorkflows(response.data as WorkflowAction[]);
      } else {
        toast.error('Failed to load workflows');
      }
    } catch (error) {
      console.error('Error loading workflows:', error);
      toast.error('Error loading workflows');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  // Load workflow executions from API
  const loadExecutions = useCallback(async () => {
    try {
      setExecutionsLoading(true);
      // Use the workflow service to get all executions
      const response = await getAllWorkflowExecutions({ limit: 50 }); // Get latest 50 executions across all workflows

      if (response.success && response.data) {
        setExecutions(Array.isArray(response.data) ? response.data : []);
      } else {
        console.warn('Failed to load executions:', response.message);
        setExecutions([]);
      }
    } catch (error) {
      console.error('Error loading executions:', error);
      setExecutions([]);
      toast.error('Failed to load workflow executions');
    } finally {
      setExecutionsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkflows();
    loadExecutions();
  }, [loadWorkflows, loadExecutions]);

  // Filter workflows based on search query
  const filteredWorkflows = workflows.filter(
    workflow =>
      workflow.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      workflow.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateWorkflow = async (data: {
    name: string;
    description: string;
    trigger: {
      type: 'EVENT' | 'SCHEDULE' | 'WEBHOOK' | 'MANUAL';
      event?: string;
      schedule?: string;
      config?: Record<string, unknown>;
    };
    actions: Array<{
      type: 'WEBHOOK' | 'EMAIL' | 'SMS' | 'API_CALL' | 'DATABASE';
      config: Record<string, unknown>;
    }>;
    isActive?: boolean;
  }) => {
    try {
      // Transform the data to match the API expectations
      const workflowData = {
        name: data.name,
        description: data.description,
        trigger: {
          type: data.trigger.type,
          event: data.trigger.event || 'user_action',
          conditions: [],
          schedule: data.trigger.schedule
            ? {
                frequency: 'CUSTOM' as const,
                cronExpression: data.trigger.schedule,
              }
            : undefined,
        },
        actions: data.actions.map((action, index) => {
          return {
            type: action.type,
            name: `${action.type} Action`,
            config: action.config,
            order: index,
            isEnabled: true,
          };
        }),
      };

      const response = await createWorkflow(workflowData);
      if (response.success) {
        const newWorkflow = response.data as WorkflowAction;
        setWorkflows([...workflows, newWorkflow]);
        setShowCreateDialog(false);
        toast.success('Workflow created successfully!');
      } else {
        toast.error('Failed to create workflow');
      }
    } catch (error) {
      console.error('Error creating workflow:', error);
      toast.error('Error creating workflow');
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: WorkflowAction['status']) => {
    try {
      setActionLoading(id);
      const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      const response = await updateWorkflowStatus(id, newStatus);

      if (response.success) {
        setWorkflows(
          workflows.map(workflow =>
            workflow.id === id
              ? { ...workflow, status: newStatus, isActive: newStatus === 'ACTIVE' }
              : workflow
          )
        );
        toast.success(
          `Workflow ${newStatus === 'ACTIVE' ? 'activated' : 'deactivated'} successfully!`
        );
      } else {
        toast.error('Failed to update workflow status');
      }
    } catch (error) {
      console.error('Error updating workflow status:', error);
      toast.error('Error updating workflow status');
    } finally {
      setActionLoading(null);
    }
  };

  const handleExecuteWorkflow = async (id: string) => {
    try {
      setActionLoading(id);
      const response = await executeWorkflow(id);

      if (response.success) {
        toast.success('Workflow executed successfully!');
        // Optionally reload workflows to update execution count
        loadWorkflows();
      } else {
        toast.error('Failed to execute workflow');
      }
    } catch (error) {
      console.error('Error executing workflow:', error);
      toast.error('Error executing workflow');
    } finally {
      setActionLoading(null);
    }
  };

  const openEditDialog = (workflow: WorkflowAction) => {
    setWorkflowToEdit(workflow);
    setShowEditDialog(true);
  };

  const openDeleteDialog = (workflow: WorkflowAction) => {
    setWorkflowToDelete(workflow);
    setShowDeleteDialog(true);
  };

  const handleEditWorkflow = async (
    id: string,
    data: {
      name: string;
      description: string;
      trigger: {
        type: 'EVENT' | 'SCHEDULE' | 'WEBHOOK' | 'MANUAL';
        event?: string;
        schedule?: string;
        config?: Record<string, unknown>;
      };
      actions: Array<{
        type: 'WEBHOOK' | 'EMAIL' | 'SMS' | 'API_CALL' | 'DATABASE';
        config: Record<string, unknown>;
      }>;
      isActive?: boolean;
      metadata?: Record<string, unknown>;
    }
  ) => {
    try {
      // For updates, we use a simpler approach - just pass the core data
      const updateData: Partial<WorkflowAction> = {
        name: data.name,
        description: data.description,
        isActive: data.isActive ?? true,
      };

      const response = await updateWorkflow(id, updateData);

      if (response.success) {
        const updatedWorkflow = response.data as WorkflowAction;
        setWorkflows(workflows.map(w => (w.id === id ? updatedWorkflow : w)));
        setShowEditDialog(false);
        setWorkflowToEdit(null);
        toast.success('Workflow updated successfully!');
      } else {
        toast.error('Failed to update workflow');
      }
    } catch (error) {
      console.error('Error updating workflow:', error);
      toast.error('Error updating workflow');
    }
  };

  const handleDeleteWorkflow = async () => {
    if (!workflowToDelete) return;

    try {
      setDeleteLoading(true);
      const response = await deleteWorkflow(workflowToDelete.id);

      if (response.success) {
        setWorkflows(workflows.filter(w => w.id !== workflowToDelete.id));
        setShowDeleteDialog(false);
        setWorkflowToDelete(null);
        toast.success('Workflow deleted successfully!');
      } else {
        toast.error('Failed to delete workflow');
      }
    } catch (error) {
      console.error('Error deleting workflow:', error);
      toast.error('Error deleting workflow');
    } finally {
      setDeleteLoading(false);
    }
  };

  const { theme } = useTheme();

  return (
    <div className="space-y-6">
      {/* Main Content */}
      <div className="space-y-6">
        {/* Search and Create */}
        <ActionsSearchBar
          searchQuery={searchQuery}
          onSearchChange={() => {}} // This will be handled by parent component
          onCreateClick={() => setShowCreateDialog(true)}
        />

        {/* Workflows Table */}
        <Card className={`${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}>
          <CardContent className="p-6">
            <ActionsTable
              workflows={filteredWorkflows}
              loading={loading}
              actionLoading={actionLoading}
              onExecute={handleExecuteWorkflow}
              onToggleStatus={handleToggleStatus}
              onEdit={(id: string) => {
                const workflow = workflows.find(w => w.id === id);
                if (workflow) {
                  openEditDialog(workflow);
                }
              }}
              onDelete={(id: string) => {
                const workflow = workflows.find(w => w.id === id);
                if (workflow) {
                  openDeleteDialog(workflow);
                }
              }}
            />
          </CardContent>
        </Card>

        {/* Recent Executions */}
        <ExecutionsTable executions={executions} loading={executionsLoading} />
      </div>

      {/* Create Workflow Dialog */}
      <CreateWorkflowDialog
        isOpen={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onSubmit={handleCreateWorkflow}
        loading={false}
      />

      {/* Edit Workflow Dialog */}
      <EditWorkflowDialog
        isOpen={showEditDialog}
        onClose={() => {
          setShowEditDialog(false);
          setWorkflowToEdit(null);
        }}
        onSubmit={handleEditWorkflow}
        loading={false}
        workflow={workflowToEdit}
      />

      {/* Delete Workflow Dialog */}
      <DeleteWorkflowDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setWorkflowToDelete(null);
        }}
        onConfirm={handleDeleteWorkflow}
        loading={deleteLoading}
        workflowName={workflowToDelete?.name}
      />
    </div>
  );
}
