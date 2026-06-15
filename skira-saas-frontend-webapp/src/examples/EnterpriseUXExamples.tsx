/**
 * Enterprise UX Integration Examples
 * Demonstrating implementation of enhanced UX components
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState, NoApiKeysEmpty, NoWorkflowsEmpty } from '@/components/ui/empty-state';
import { AnalyticsSkeleton, ApiKeyTableSkeleton, WorkflowSkeleton } from '@/components/ui/skeleton';
import {
  DeleteWorkflowDialog,
  DeleteApiKeyDialog,
  TypeToConfirmDialog,
} from '@/components/ui/type-to-confirm-dialog';
import {
  RealtimeStatus,
  ConnectionStatus,
  WorkflowProgress,
  SystemHealth,
  LiveCounter,
} from '@/components/ui/realtime-status';
import { Key, Activity, Users, CheckCircle2, XCircle, Workflow } from 'lucide-react';

// Example: Enhanced API Keys Management with all UX patterns
export function EnhancedApiKeysDashboard() {
  const [apiKeys, setApiKeys] = useState<Array<{ id: string; name: string; status: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedKeyId, setSelectedKeyId] = useState<string>('');

  // Simulate loading
  setTimeout(() => {
    setIsLoading(false);
    // Uncomment to simulate empty state:
    // setApiKeys([]);

    // Uncomment to simulate data:
    setApiKeys([
      { id: 'key-1', name: 'Production API Key', status: 'active' },
      { id: 'key-2', name: 'Development API Key', status: 'active' },
      { id: 'key-3', name: 'Testing API Key', status: 'inactive' },
    ]);
  }, 2000);

  const handleDeleteKey = (keyId: string) => {
    setSelectedKeyId(keyId);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    setApiKeys(prev => prev.filter(key => key.id !== selectedKeyId));
    setDeleteDialogOpen(false);
    setSelectedKeyId('');
  };

  return (
    <div className="space-y-6">
      {/* Real-time connection status */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">API Keys Management</h1>
        <ConnectionStatus status="connected" />
      </div>

      {/* Live metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <LiveCounter label="Active Keys" value={3} />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <LiveCounter label="Requests Today" value={1250} />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <SystemHealth
              metrics={[
                { name: 'CPU', value: 85, status: 'good' },
                { name: 'Memory', value: 92, status: 'warning' },
              ]}
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold">98.2%</div>
              <div className="text-sm text-muted-foreground">Success Rate</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main content with loading states */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Your API Keys
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            // Enterprise skeleton loader instead of spinner
            <ApiKeyTableSkeleton />
          ) : (
            <>
              {apiKeys.length === 0 ? (
                // Enhanced empty state with guidance
                <NoApiKeysEmpty onCreateKey={() => console.log('Create API key')} />
              ) : (
                // Data table with real-time status
                <div className="space-y-4">
                  {apiKeys.map(key => (
                    <div
                      key={key.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="space-y-1">
                        <h3 className="font-medium">{key.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          Created 2 days ago • Last used 1 hour ago
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        {/* Real-time status indicator */}
                        <RealtimeStatus>
                          <ConnectionStatus
                            status={key.status as 'connected' | 'disconnected' | 'connecting'}
                          />
                        </RealtimeStatus>

                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteKey(key.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Type-to-confirm destructive action dialog */}
      <DeleteApiKeyDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        keyName={apiKeys.find(k => k.id === selectedKeyId)?.name || ''}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

// Example: Enhanced Workflow Management with real-time progress
export function EnhancedWorkflowDashboard() {
  const [workflows, setWorkflows] = useState<
    Array<{
      id: string;
      name: string;
      status: string;
      progress?: number;
    }>
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState<string>('');

  // Simulate loading
  setTimeout(() => {
    setIsLoading(false);
    setWorkflows([
      { id: 'wf-1', name: 'Customer Onboarding', status: 'COMPLETED' },
      { id: 'wf-2', name: 'Payment Processing', status: 'RUNNING', progress: 65 },
      { id: 'wf-3', name: 'Data Backup', status: 'FAILED' },
    ]);
  }, 1500);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Workflow Management</h1>
        <ConnectionStatus status="connected" />
      </div>

      {/* Analytics with skeleton loading */}
      {isLoading ? (
        <AnalyticsSkeleton />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Activity className="h-8 w-8 text-blue-500" />
                <div>
                  <div className="text-2xl font-bold">12</div>
                  <div className="text-sm text-muted-foreground">Active Workflows</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-8 w-8 text-green-500" />
                <div>
                  <div className="text-2xl font-bold">156</div>
                  <div className="text-sm text-muted-foreground">Completed Today</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <XCircle className="h-8 w-8 text-red-500" />
                <div>
                  <div className="text-2xl font-bold">3</div>
                  <div className="text-sm text-muted-foreground">Failed</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Workflows list */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Workflow className="h-5 w-5" />
            Recent Workflows
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <WorkflowSkeleton />
          ) : (
            <>
              {workflows.length === 0 ? (
                <NoWorkflowsEmpty onCreateWorkflow={() => console.log('Create workflow')} />
              ) : (
                <div className="space-y-4">
                  {workflows.map(workflow => (
                    <div key={workflow.id} className="space-y-3 p-4 border rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium">{workflow.name}</h3>
                          <p className="text-sm text-muted-foreground">Started 2 hours ago</p>
                        </div>

                        <div className="flex items-center gap-3">
                          <RealtimeStatus>
                            <ConnectionStatus
                              status={
                                workflow.status as 'connected' | 'disconnected' | 'connecting'
                              }
                            />
                          </RealtimeStatus>

                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              setSelectedWorkflow(workflow.id);
                              setDeleteDialogOpen(true);
                            }}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>

                      {/* Real-time progress for running workflows */}
                      {workflow.status === 'RUNNING' && (
                        <WorkflowProgress
                          steps={[
                            { id: '1', name: 'Step 1', status: 'completed' },
                            { id: '2', name: 'Step 2', status: 'running' },
                            { id: '3', name: 'Step 3', status: 'pending' },
                          ]}
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Type-to-confirm delete dialog */}
      <DeleteWorkflowDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        workflowName={workflows.find(w => w.id === selectedWorkflow)?.name || ''}
        onConfirm={() => {
          setWorkflows(prev => prev.filter(w => w.id !== selectedWorkflow));
          setDeleteDialogOpen(false);
          setSelectedWorkflow('');
        }}
      />
    </div>
  );
}

// Example: Custom empty state for specific use case
export function CustomEmptyStateExample() {
  return (
    <Card>
      <CardContent className="p-8">
        <EmptyState
          icon={<Users className="h-8 w-8" />}
          title="No team members yet"
          description="Team collaboration makes workflows more powerful. Invite colleagues to work together on projects."
          actionLabel="Invite Team Member"
          onAction={() => console.log('Invite team member')}
        />
      </CardContent>
    </Card>
  );
}

// Example: Custom type-to-confirm dialog
export function CustomConfirmationExample() {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div className="space-y-4">
      <Button variant="destructive" onClick={() => setDialogOpen(true)}>
        Delete Organization
      </Button>

      <TypeToConfirmDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Delete Organization"
        description="This action cannot be undone. This will permanently delete your organization and remove all associated data."
        confirmText="DELETE ORGANIZATION"
        onConfirm={() => {
          console.log('Organization deleted');
          setDialogOpen(false);
        }}
      />
    </div>
  );
}
