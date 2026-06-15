import { prisma } from '../../../lib/prisma';
import { WorkflowStatus, WorkflowTriggerType } from '@prisma/client';
import { logger } from '../../../lib/logger';

export interface WorkflowServiceResponse {
  success: boolean;
  message: string;
  data?: any;
  error?: string;
}

export interface CreateWorkflowData {
  organizationId: string;
  name: string;
  description?: string;
  status: WorkflowStatus;
  triggerType: WorkflowTriggerType;
  triggerConfig: Record<string, any>;
  actions: any[];
  metadata?: Record<string, any>;
}

export interface UpdateWorkflowData {
  name?: string;
  description?: string;
  status?: WorkflowStatus;
  triggerType?: WorkflowTriggerType;
  triggerConfig?: Record<string, any>;
  actions?: any[];
  metadata?: Record<string, any>;
}

export class WorkflowService {
  /**
   * Get all workflows for organization
   */
  async getWorkflows(organizationId: string): Promise<WorkflowServiceResponse> {
    try {
      const workflows = await prisma.workflow.findMany({
        where: { organizationId },
        include: {
          executions: {
            take: 1,
            orderBy: { startedAt: 'desc' },
          },
          _count: {
            select: {
              executions: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      // Calculate execution statistics for each workflow
      const workflowsWithStats = await Promise.all(
        workflows.map(async (workflow: any) => {
          const executionStats = await prisma.workflowExecution.aggregate({
            where: { workflowId: workflow.id },
            _count: { id: true },
            _avg: { durationMs: true },
          });

          const successfulExecutions = await prisma.workflowExecution.count({
            where: {
              workflowId: workflow.id,
              status: 'SUCCESS',
            },
          });

          const failedExecutions = await prisma.workflowExecution.count({
            where: {
              workflowId: workflow.id,
              status: 'FAILED',
            },
          });

          return {
            id: workflow.id,
            name: workflow.name,
            description: workflow.description,
            status: workflow.status,
            triggerType: workflow.triggerType,
            triggerConfig: workflow.triggerConfig,
            actions: workflow.actions,
            metadata: workflow.metadata,
            stats: {
              totalExecutions: executionStats._count.id,
              successfulExecutions,
              failedExecutions,
              averageExecutionTime: Math.round(executionStats._avg.durationMs || 0),
              lastExecution: workflow.executions[0]?.startedAt || null,
            },
            createdAt: workflow.createdAt,
            updatedAt: workflow.updatedAt,
          };
        }),
      );

      return {
        success: true,
        message: 'Workflows retrieved successfully',
        data: workflowsWithStats,
      };
    } catch (error) {
      logger.error('Error fetching workflows:', error);
      return {
        success: false,
        message: 'Failed to fetch workflows',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Create new workflow
   */
  async createWorkflow(
    workflowData: CreateWorkflowData,
    userId: string,
  ): Promise<WorkflowServiceResponse> {
    try {
      const workflow = await prisma.workflow.create({
        data: {
          organizationId: workflowData.organizationId,
          name: workflowData.name,
          description: workflowData.description || null,
          status: workflowData.status,
          triggerType: workflowData.triggerType,
          triggerConfig: workflowData.triggerConfig,
          actions: workflowData.actions,
          metadata: workflowData.metadata || {},
        },
      });

      // Log analytics event
      await prisma.analyticsEvent.create({
        data: {
          organizationId: workflowData.organizationId,
          eventType: 'workflow.created',
          eventData: {
            workflowId: workflow.id,
            workflowName: workflow.name,
            triggerType: workflow.triggerType,
          },
          userId,
        },
      });

      return {
        success: true,
        message: 'Workflow created successfully',
        data: workflow,
      };
    } catch (error) {
      logger.error('Error creating workflow:', error);
      return {
        success: false,
        message: 'Failed to create workflow',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Update workflow
   */
  async updateWorkflow(
    workflowId: string,
    organizationId: string,
    updateData: UpdateWorkflowData,
    userId: string,
  ): Promise<WorkflowServiceResponse> {
    try {
      // Find workflow and verify ownership
      const existingWorkflow = await prisma.workflow.findFirst({
        where: {
          id: workflowId,
          organizationId,
        },
      });

      if (!existingWorkflow) {
        return {
          success: false,
          message: 'Workflow not found',
          error: 'Workflow not found',
        };
      }

      // Update workflow
      const updatedWorkflow = await prisma.workflow.update({
        where: { id: workflowId },
        data: {
          ...(updateData.name && { name: updateData.name }),
          ...(updateData.description !== undefined && { description: updateData.description }),
          ...(updateData.status && { status: updateData.status }),
          ...(updateData.triggerType && { triggerType: updateData.triggerType }),
          ...(updateData.triggerConfig && { triggerConfig: updateData.triggerConfig }),
          ...(updateData.actions && { actions: updateData.actions }),
          ...(updateData.metadata && { metadata: updateData.metadata }),
        },
      });

      // Log analytics event
      await prisma.analyticsEvent.create({
        data: {
          organizationId,
          eventType: 'workflow.updated',
          eventData: {
            workflowId: updatedWorkflow.id,
            workflowName: updatedWorkflow.name,
            changes: JSON.parse(JSON.stringify(updateData)) as Record<string, any>,
          },
          userId,
        },
      });

      return {
        success: true,
        message: 'Workflow updated successfully',
        data: updatedWorkflow,
      };
    } catch (error) {
      logger.error('Error updating workflow:', error);
      return {
        success: false,
        message: 'Failed to update workflow',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Delete workflow
   */
  async deleteWorkflow(
    workflowId: string,
    organizationId: string,
    userId: string,
  ): Promise<WorkflowServiceResponse> {
    try {
      // Find workflow and verify ownership
      const workflow = await prisma.workflow.findFirst({
        where: {
          id: workflowId,
          organizationId,
        },
      });

      if (!workflow) {
        return {
          success: false,
          message: 'Workflow not found',
          error: 'Workflow not found',
        };
      }

      // Delete workflow (executions will be cascade deleted)
      await prisma.workflow.delete({
        where: { id: workflowId },
      });

      // Log analytics event
      await prisma.analyticsEvent.create({
        data: {
          organizationId,
          eventType: 'workflow.deleted',
          eventData: {
            workflowId,
            workflowName: workflow.name,
          },
          userId,
        },
      });

      return {
        success: true,
        message: 'Workflow deleted successfully',
        data: { message: 'Workflow deleted successfully' },
      };
    } catch (error) {
      logger.error('Error deleting workflow:', error);
      return {
        success: false,
        message: 'Failed to delete workflow',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Execute workflow
   */
  async executeWorkflow(
    workflowId: string,
    organizationId: string,
    inputData: any,
    userId: string,
  ): Promise<WorkflowServiceResponse> {
    try {
      // Find workflow and verify ownership
      const workflow = await prisma.workflow.findFirst({
        where: {
          id: workflowId,
          organizationId,
        },
      });

      if (!workflow) {
        return {
          success: false,
          message: 'Workflow not found',
          error: 'Workflow not found',
        };
      }

      if (workflow.status !== 'ACTIVE') {
        return {
          success: false,
          message: 'Workflow is not active',
          error: 'Workflow is not active',
        };
      }

      const startTime = Date.now();

      // Create execution record
      const execution = await prisma.workflowExecution.create({
        data: {
          workflowId: workflow.id,
          status: 'RUNNING',
          inputData,
          startedAt: new Date(),
        },
      });

      try {
        // Simulate workflow execution
        const executionResults = [];

        for (const action of workflow.actions as any[]) {
          const actionResult = {
            type: action.type,
            status: 'SUCCESS',
            executedAt: new Date(),
            result: {
              message: `${action.type} action executed successfully`,
              config: action.config,
            },
          };
          executionResults.push(actionResult);

          // Add small delay to simulate real execution
          await new Promise(resolve => setTimeout(resolve, 100));
        }

        const endTime = Date.now();
        const duration = endTime - startTime;

        // Update execution with success
        const completedExecution = await prisma.workflowExecution.update({
          where: { id: execution.id },
          data: {
            status: 'SUCCESS',
            outputData: {
              results: executionResults,
              executionSummary: {
                totalActions: executionResults.length,
                successfulActions: executionResults.length,
                failedActions: 0,
              },
            },
            completedAt: new Date(),
            durationMs: duration,
          },
        });

        // Log analytics event
        await prisma.analyticsEvent.create({
          data: {
            organizationId,
            eventType: 'workflow.executed',
            eventData: {
              workflowId,
              executionId: execution.id,
              status: 'SUCCESS',
              duration,
            },
            userId,
          },
        });

        return {
          success: true,
          message: 'Workflow executed successfully',
          data: {
            executionId: completedExecution.id,
            workflowId: workflow.id,
            status: completedExecution.status,
            startedAt: completedExecution.startedAt,
            completedAt: completedExecution.completedAt,
            duration,
            actions: executionResults,
          },
        };
      } catch (actionError) {
        const endTime = Date.now();
        const duration = endTime - startTime;

        // Update execution with failure
        await prisma.workflowExecution.update({
          where: { id: execution.id },
          data: {
            status: 'FAILED',
            errorMessage: actionError instanceof Error ? actionError.message : 'Unknown error',
            completedAt: new Date(),
            durationMs: duration,
          },
        });

        // Log analytics event
        await prisma.analyticsEvent.create({
          data: {
            organizationId,
            eventType: 'workflow.execution_failed',
            eventData: {
              workflowId,
              executionId: execution.id,
              error: actionError instanceof Error ? actionError.message : 'Unknown error',
              duration,
            },
            userId,
          },
        });

        return {
          success: false,
          message: 'Workflow execution failed',
          error: actionError instanceof Error ? actionError.message : 'Unknown error',
        };
      }
    } catch (error) {
      logger.error('Error executing workflow:', error);
      return {
        success: false,
        message: 'Failed to execute workflow',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get workflow executions
   */
  async getWorkflowExecutions(
    workflowId: string,
    organizationId: string,
    limit: number = 50,
    offset: number = 0,
  ): Promise<WorkflowServiceResponse> {
    try {
      // Verify workflow ownership
      const workflow = await prisma.workflow.findFirst({
        where: {
          id: workflowId,
          organizationId,
        },
      });

      if (!workflow) {
        return {
          success: false,
          message: 'Workflow not found',
          error: 'Workflow not found',
        };
      }

      // Get executions from database
      const executions = await prisma.workflowExecution.findMany({
        where: { workflowId },
        take: limit,
        skip: offset,
        orderBy: { startedAt: 'desc' },
      });

      const total = await prisma.workflowExecution.count({
        where: { workflowId },
      });

      return {
        success: true,
        message: 'Workflow executions retrieved successfully',
        data: {
          executions,
          metadata: {
            total,
            limit,
            offset,
          },
        },
      };
    } catch (error) {
      logger.error('Error fetching workflow executions:', error);
      return {
        success: false,
        message: 'Failed to fetch workflow executions',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get workflow statistics
   */
  async getWorkflowStats(
    workflowId: string,
    organizationId: string,
  ): Promise<WorkflowServiceResponse> {
    try {
      // Verify workflow ownership
      const workflow = await prisma.workflow.findFirst({
        where: {
          id: workflowId,
          organizationId,
        },
      });

      if (!workflow) {
        return {
          success: false,
          message: 'Workflow not found',
          error: 'Workflow not found',
        };
      }

      // Get execution statistics
      const totalExecutions = await prisma.workflowExecution.count({
        where: { workflowId },
      });

      const successfulExecutions = await prisma.workflowExecution.count({
        where: {
          workflowId,
          status: 'SUCCESS',
        },
      });

      const failedExecutions = await prisma.workflowExecution.count({
        where: {
          workflowId,
          status: 'FAILED',
        },
      });

      const averageExecutionTime = await prisma.workflowExecution.aggregate({
        where: { workflowId },
        _avg: { durationMs: true },
      });

      const lastExecution = await prisma.workflowExecution.findFirst({
        where: { workflowId },
        orderBy: { startedAt: 'desc' },
      });

      // Get executions for different time periods
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      const executionsToday = await prisma.workflowExecution.count({
        where: {
          workflowId,
          startedAt: { gte: today },
        },
      });

      const executionsThisWeek = await prisma.workflowExecution.count({
        where: {
          workflowId,
          startedAt: { gte: thisWeek },
        },
      });

      const executionsThisMonth = await prisma.workflowExecution.count({
        where: {
          workflowId,
          startedAt: { gte: thisMonth },
        },
      });

      // Get monthly trend (last 12 months)
      const monthlyTrend = [];
      for (let i = 11; i >= 0; i--) {
        const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);

        const count = await prisma.workflowExecution.count({
          where: {
            workflowId,
            startedAt: {
              gte: monthStart,
              lte: monthEnd,
            },
          },
        });

        monthlyTrend.push({
          month: monthStart.toISOString().substring(0, 7), // YYYY-MM format
          executions: count,
        });
      }

      const stats = {
        workflowId,
        totalExecutions,
        successfulExecutions,
        failedExecutions,
        successRate:
          totalExecutions > 0
            ? Number(((successfulExecutions / totalExecutions) * 100).toFixed(2))
            : 0,
        averageExecutionTime: Math.round(averageExecutionTime._avg.durationMs || 0),
        lastExecution: lastExecution?.startedAt || null,
        executionsToday,
        executionsThisWeek,
        executionsThisMonth,
        monthlyTrend,
      };

      return {
        success: true,
        message: 'Workflow statistics retrieved successfully',
        data: stats,
      };
    } catch (error) {
      logger.error('Error fetching workflow statistics:', error);
      return {
        success: false,
        message: 'Failed to fetch workflow statistics',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}

export const workflowService = new WorkflowService();
