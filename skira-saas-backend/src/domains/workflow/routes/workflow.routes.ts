import { Router } from 'express';
import { workflowController } from '../controllers/workflow.controller';
import { authMiddleware } from '../../../shared/middlewares/auth';
import { validate } from '../../../shared/middlewares/validation';
import { z } from 'zod';

const router = Router();

// Validation schemas
const createWorkflowSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required'),
    description: z.string().optional(),
    trigger: z.object({
      type: z.enum(['EVENT', 'SCHEDULE', 'WEBHOOK', 'MANUAL']),
      event: z.string().optional(),
      schedule: z.string().optional(),
      config: z.record(z.any()).optional(),
    }),
    actions: z
      .array(
        z.object({
          type: z.enum(['WEBHOOK', 'EMAIL', 'SMS', 'API_CALL', 'DATABASE']),
          config: z.record(z.any()),
        }),
      )
      .min(1, 'At least one action is required'),
    isActive: z.boolean().optional(),
  }),
});

const updateWorkflowSchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    description: z.string().optional(),
    trigger: z
      .object({
        type: z.enum(['EVENT', 'SCHEDULE', 'WEBHOOK', 'MANUAL']),
        event: z.string().optional(),
        schedule: z.string().optional(),
        config: z.record(z.any()).optional(),
      })
      .optional(),
    actions: z
      .array(
        z.object({
          type: z.enum(['WEBHOOK', 'EMAIL', 'SMS', 'API_CALL', 'DATABASE']),
          config: z.record(z.any()),
        }),
      )
      .optional(),
    status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  }),
});

const executeWorkflowSchema = z.object({
  body: z.object({
    data: z.record(z.any()).optional(),
  }),
});

/**
 * @swagger
 * components:
 *   schemas:
 *     Workflow:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "workflow_123"
 *         name:
 *           type: string
 *           example: "Payment Processing"
 *         description:
 *           type: string
 *           example: "Automated payment processing workflow"
 *         status:
 *           type: string
 *           enum: [ACTIVE, INACTIVE]
 *           example: "ACTIVE"
 *         trigger:
 *           type: object
 *           properties:
 *             type:
 *               type: string
 *               enum: [EVENT, SCHEDULE, WEBHOOK, MANUAL]
 *               example: "EVENT"
 *             event:
 *               type: string
 *               example: "payment.received"
 *             schedule:
 *               type: string
 *               example: "0 9 * * *"
 *             config:
 *               type: object
 *         actions:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [WEBHOOK, EMAIL, SMS, API_CALL, DATABASE]
 *                 example: "WEBHOOK"
 *               config:
 *                 type: object
 *                 example:
 *                   url: "https://api.example.com/process-payment"
 *                   method: "POST"
 *         stats:
 *           type: object
 *           properties:
 *             totalExecutions:
 *               type: integer
 *               example: 1500
 *             successfulExecutions:
 *               type: integer
 *               example: 1495
 *             failedExecutions:
 *               type: integer
 *               example: 5
 *             lastExecution:
 *               type: string
 *               format: date-time
 *               example: "2024-01-15T09:30:00Z"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: "2024-01-01T00:00:00Z"
 *
 *     WorkflowExecution:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "exec_123"
 *         workflowId:
 *           type: string
 *           example: "workflow_123"
 *         status:
 *           type: string
 *           enum: [SUCCESS, FAILED, RUNNING]
 *           example: "SUCCESS"
 *         startedAt:
 *           type: string
 *           format: date-time
 *           example: "2024-01-15T09:30:00Z"
 *         completedAt:
 *           type: string
 *           format: date-time
 *           example: "2024-01-15T09:30:05Z"
 *         duration:
 *           type: integer
 *           description: Execution duration in milliseconds
 *           example: 1500
 *         error:
 *           type: string
 *           nullable: true
 *           example: "Network timeout"
 *
 *     WorkflowStatus:
 *       type: object
 *       description: Comprehensive workflow status and health information
 *       properties:
 *         workflowId:
 *           type: string
 *           description: Unique identifier of the workflow
 *           example: "workflow_1756187766061_evmoirnxu"
 *         status:
 *           type: string
 *           enum: [ACTIVE, INACTIVE, PAUSED, ERROR]
 *           description: Current operational status of the workflow
 *           example: "ACTIVE"
 *         lastExecution:
 *           type: string
 *           format: date-time
 *           description: Timestamp of the last workflow execution
 *           example: "2024-01-15T09:30:00Z"
 *         nextExecution:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Timestamp of the next scheduled execution (for scheduled workflows)
 *           example: "2024-01-16T09:00:00Z"
 *         executionCount:
 *           type: integer
 *           description: Total number of times the workflow has been executed
 *           example: 157
 *         errorCount:
 *           type: integer
 *           description: Total number of failed executions
 *           example: 5
 *         isHealthy:
 *           type: boolean
 *           description: Overall health status of the workflow
 *           example: true
 *         healthMessage:
 *           type: string
 *           description: Human-readable health status message
 *           example: "Workflow is running normally"
 *         triggerType:
 *           type: string
 *           enum: [EVENT, SCHEDULE, WEBHOOK, MANUAL]
 *           description: Type of trigger that activates the workflow
 *           example: "SCHEDULE"
 *         triggerConfig:
 *           type: object
 *           description: Configuration details for the workflow trigger
 *           properties:
 *             schedule:
 *               type: string
 *               description: Cron expression for scheduled workflows
 *               example: "0 9 * * *"
 *             timezone:
 *               type: string
 *               description: Timezone for scheduled executions
 *               example: "UTC"
 *         actions:
 *           type: array
 *           description: List of actions configured in the workflow
 *           items:
 *             type: object
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [EMAIL, WEBHOOK, SMS, API_CALL, DATABASE]
 *                 description: Type of action
 *                 example: "EMAIL"
 *               status:
 *                 type: string
 *                 enum: [CONFIGURED, ACTIVE, INACTIVE, ERROR]
 *                 description: Status of the action configuration
 *                 example: "CONFIGURED"
 *               lastExecuted:
 *                 type: string
 *                 format: date-time
 *                 description: Timestamp when this action was last executed
 *                 example: "2024-01-15T09:30:00Z"
 *         metadata:
 *           type: object
 *           description: Additional metadata about the workflow
 *           properties:
 *             createdBy:
 *               type: string
 *               description: User ID who created the workflow
 *               example: "user_123"
 *             organizationId:
 *               type: string
 *               description: Organization ID that owns the workflow
 *               example: "org_456"
 *             version:
 *               type: string
 *               description: Version of the workflow
 *               example: "1.0"
 *             lastModified:
 *               type: string
 *               format: date-time
 *               description: Timestamp of last modification
 *               example: "2024-01-15T10:00:00Z"
 *
 *     SuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: "Operation completed successfully"
 *         data:
 *           type: object
 *           description: Response data (varies by endpoint)
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "Error message describing what went wrong"
 *         error:
 *           type: string
 *           example: "Detailed error information"
 */

/**
 * @swagger
 * /workflows:
 *   get:
 *     summary: Get list of automation workflows
 *     tags: [Workflows]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Workflows retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Workflow'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       500:
 *         description: Internal server error
 */
router.get('/', authMiddleware, workflowController.getWorkflows);

/**
 * @swagger
 * /workflows:
 *   post:
 *     summary: Create a new automation workflow
 *     tags: [Workflows]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - trigger
 *               - actions
 *             properties:
 *               name:
 *                 type: string
 *                 example: "User Onboarding"
 *               description:
 *                 type: string
 *                 example: "Automated user onboarding process"
 *               trigger:
 *                 type: object
 *                 properties:
 *                   type:
 *                     type: string
 *                     enum: [EVENT, SCHEDULE, WEBHOOK, MANUAL]
 *                     example: "EVENT"
 *                   event:
 *                     type: string
 *                     example: "user.created"
 *                   schedule:
 *                     type: string
 *                     example: "0 9 * * *"
 *                   config:
 *                     type: object
 *               actions:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     type:
 *                       type: string
 *                       enum: [WEBHOOK, EMAIL, SMS, API_CALL, DATABASE]
 *                       example: "EMAIL"
 *                     config:
 *                       type: object
 *                       example:
 *                         template: "welcome_email"
 *                         to: "{{user.email}}"
 *               isActive:
 *                 type: boolean
 *                 default: true
 *     responses:
 *       201:
 *         description: Workflow created successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Workflow'
 *       400:
 *         description: Bad request - Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       500:
 *         description: Internal server error
 */
router.post('/', authMiddleware, validate(createWorkflowSchema), workflowController.createWorkflow);

/**
 * @swagger
 * /workflows/{workflowId}:
 *   put:
 *     summary: Update an existing workflow
 *     tags: [Workflows]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: workflowId
 *         in: path
 *         required: true
 *         description: Workflow ID
 *         schema:
 *           type: string
 *           example: "workflow_123"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Updated Workflow Name"
 *               description:
 *                 type: string
 *                 example: "Updated description"
 *               trigger:
 *                 type: object
 *                 properties:
 *                   type:
 *                     type: string
 *                     enum: [EVENT, SCHEDULE, WEBHOOK, MANUAL]
 *                   event:
 *                     type: string
 *                   schedule:
 *                     type: string
 *                   config:
 *                     type: object
 *               actions:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     type:
 *                       type: string
 *                       enum: [WEBHOOK, EMAIL, SMS, API_CALL, DATABASE]
 *                     config:
 *                       type: object
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, INACTIVE]
 *     responses:
 *       200:
 *         description: Workflow updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Workflow'
 *       400:
 *         description: Bad request - Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       404:
 *         description: Workflow not found
 *       500:
 *         description: Internal server error
 */
router.put(
  '/:workflowId',
  authMiddleware,
  validate(updateWorkflowSchema),
  workflowController.updateWorkflow,
);

/**
 * @swagger
 * /workflows/{workflowId}:
 *   delete:
 *     summary: Delete a workflow
 *     tags: [Workflows]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: workflowId
 *         in: path
 *         required: true
 *         description: Workflow ID
 *         schema:
 *           type: string
 *           example: "workflow_123"
 *     responses:
 *       200:
 *         description: Workflow deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         message:
 *                           type: string
 *                           example: "Workflow deleted successfully"
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       404:
 *         description: Workflow not found
 *       500:
 *         description: Internal server error
 */
router.delete('/:workflowId', authMiddleware, workflowController.deleteWorkflow);

/**
 * @swagger
 * /workflows/{workflowId}/execute:
 *   post:
 *     summary: Manually execute a workflow
 *     tags: [Workflows]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: workflowId
 *         in: path
 *         required: true
 *         description: Workflow ID
 *         schema:
 *           type: string
 *           example: "workflow_123"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               data:
 *                 type: object
 *                 example:
 *                   user:
 *                     id: "user_123"
 *                     email: "user@example.com"
 *     responses:
 *       200:
 *         description: Workflow executed successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         executionId:
 *                           type: string
 *                           example: "exec_123"
 *                         workflowId:
 *                           type: string
 *                           example: "workflow_123"
 *                         status:
 *                           type: string
 *                           enum: [SUCCESS, FAILED, RUNNING]
 *                           example: "SUCCESS"
 *                         startedAt:
 *                           type: string
 *                           format: date-time
 *                         completedAt:
 *                           type: string
 *                           format: date-time
 *                         actions:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               type:
 *                                 type: string
 *                               status:
 *                                 type: string
 *                               executedAt:
 *                                 type: string
 *                                 format: date-time
 *                               result:
 *                                 type: object
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       404:
 *         description: Workflow not found
 *       500:
 *         description: Internal server error
 */
router.post(
  '/:workflowId/execute',
  authMiddleware,
  validate(executeWorkflowSchema),
  workflowController.executeWorkflow,
);

/**
 * @swagger
 * /workflows/{workflowId}/executions:
 *   get:
 *     summary: Get workflow execution history
 *     tags: [Workflows]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: workflowId
 *         in: path
 *         required: true
 *         description: Workflow ID
 *         schema:
 *           type: string
 *           example: "workflow_123"
 *       - name: limit
 *         in: query
 *         description: Number of results to return
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 50
 *       - name: offset
 *         in: query
 *         description: Number of results to skip
 *         schema:
 *           type: integer
 *           minimum: 0
 *           default: 0
 *     responses:
 *       200:
 *         description: Workflow executions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/WorkflowExecution'
 *                     metadata:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         offset:
 *                           type: integer
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       404:
 *         description: Workflow not found
 *       500:
 *         description: Internal server error
 */
router.get('/:workflowId/executions', authMiddleware, workflowController.getWorkflowExecutions);

/**
 * @swagger
 * /workflows/{workflowId}/stats:
 *   get:
 *     summary: Get workflow statistics
 *     tags: [Workflows]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: workflowId
 *         in: path
 *         required: true
 *         description: Workflow ID
 *         schema:
 *           type: string
 *           example: "workflow_123"
 *     responses:
 *       200:
 *         description: Workflow statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         workflowId:
 *                           type: string
 *                         totalExecutions:
 *                           type: integer
 *                         successfulExecutions:
 *                           type: integer
 *                         failedExecutions:
 *                           type: integer
 *                         successRate:
 *                           type: number
 *                           format: float
 *                         averageExecutionTime:
 *                           type: integer
 *                           description: Average execution time in milliseconds
 *                         lastExecution:
 *                           type: string
 *                           format: date-time
 *                         executionsToday:
 *                           type: integer
 *                         executionsThisWeek:
 *                           type: integer
 *                         executionsThisMonth:
 *                           type: integer
 *                         monthlyTrend:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               month:
 *                                 type: string
 *                               executions:
 *                                 type: integer
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       404:
 *         description: Workflow not found
 *       500:
 *         description: Internal server error
 */
router.get('/:workflowId/stats', authMiddleware, workflowController.getWorkflowStats);

/**
 * @swagger
 * /workflows/{workflowId}/status:
 *   get:
 *     summary: Get workflow status and health information
 *     description: Retrieves the current status, health, and execution information for a specific workflow
 *     tags: [Workflows]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: workflowId
 *         in: path
 *         required: true
 *         description: Unique identifier of the workflow
 *         schema:
 *           type: string
 *           example: "workflow_1756187766061_evmoirnxu"
 *         style: simple
 *     responses:
 *       200:
 *         description: Workflow status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/WorkflowStatus'
 *       400:
 *         description: Bad request - Invalid workflow ID format
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized - Authentication token required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - User not authorized to access this workflow
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Workflow not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/:workflowId/status', authMiddleware, workflowController.getWorkflowStatus);

export { router as workflowRouter };
