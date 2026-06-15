import { prisma } from '../../../lib/prisma';
import { notificationService } from './notification.service';
import { logger } from '../../../lib/logger';
import { NotificationType, TemplateCategory } from '@prisma/client';

/**
 * Event types that should trigger email notifications
 */
export enum ProjectEventType {
  // User Events
  USER_REGISTERED = 'user.registered',
  USER_ACTIVATED = 'user.activated',
  USER_LOGIN = 'user.login',
  USER_LOGOUT = 'user.logout',
  USER_PROFILE_UPDATED = 'user.profile.updated',
  USER_PASSWORD_CHANGED = 'user.password.changed',
  USER_ACCOUNT_LOCKED = 'user.account.locked',
  USER_ACCOUNT_UNLOCKED = 'user.account.unlocked',

  // Organization Events
  ORGANIZATION_CREATED = 'organization.created',
  ORGANIZATION_UPDATED = 'organization.updated',
  ORGANIZATION_DELETED = 'organization.deleted',
  ORGANIZATION_SUSPENDED = 'organization.suspended',
  ORGANIZATION_ACTIVATED = 'organization.activated',

  // Project Events
  PROJECT_CREATED = 'project.created',
  PROJECT_UPDATED = 'project.updated',
  PROJECT_DELETED = 'project.deleted',
  PROJECT_ARCHIVED = 'project.archived',
  PROJECT_ACTIVATED = 'project.activated',

  // Team Events
  TEAM_CREATED = 'team.created',
  TEAM_UPDATED = 'team.updated',
  TEAM_DELETED = 'team.deleted',
  MEMBER_ADDED = 'member.added',
  MEMBER_REMOVED = 'member.removed',
  MEMBER_ROLE_CHANGED = 'member.role.changed',

  // API Key Events
  API_KEY_CREATED = 'api_key.created',
  API_KEY_UPDATED = 'api_key.updated',
  API_KEY_REVOKED = 'api_key.revoked',
  API_KEY_EXPIRED = 'api_key.expired',
  API_KEY_USAGE_LIMIT_REACHED = 'api_key.usage_limit_reached',

  // Subscription Events
  SUBSCRIPTION_CREATED = 'subscription.created',
  SUBSCRIPTION_ACTIVATED = 'subscription.activated',
  SUBSCRIPTION_UPDATED = 'subscription.updated',
  SUBSCRIPTION_CANCELLED = 'subscription.cancelled',
  SUBSCRIPTION_EXPIRED = 'subscription.expired',
  SUBSCRIPTION_TRIAL_ENDED = 'subscription.trial_ended',

  // Payment Events
  PAYMENT_SUCCESSFUL = 'payment.successful',
  PAYMENT_FAILED = 'payment.failed',
  PAYMENT_REFUNDED = 'payment.refunded',
  INVOICE_CREATED = 'invoice.created',
  INVOICE_PAID = 'invoice.paid',
  INVOICE_OVERDUE = 'invoice.overdue',

  // Security Events
  SECURITY_ALERT = 'security.alert',
  SUSPICIOUS_LOGIN = 'suspicious.login',
  IP_BLOCKED = 'ip.blocked',
  RATE_LIMIT_EXCEEDED = 'rate_limit.exceeded',
  API_ABUSE_DETECTED = 'api.abuse.detected',

  // System Events
  SYSTEM_MAINTENANCE = 'system.maintenance',
  SYSTEM_UPDATE = 'system.update',
  BACKUP_COMPLETED = 'backup.completed',
  BACKUP_FAILED = 'backup.failed',

  // Workflow Events
  WORKFLOW_CREATED = 'workflow.created',
  WORKFLOW_UPDATED = 'workflow.updated',
  WORKFLOW_DELETED = 'workflow.deleted',
  WORKFLOW_EXECUTED = 'workflow.executed',
  WORKFLOW_FAILED = 'workflow.failed',

  // Webhook Events
  WEBHOOK_CREATED = 'webhook.created',
  WEBHOOK_UPDATED = 'webhook.updated',
  WEBHOOK_DELETED = 'webhook.deleted',
  WEBHOOK_FAILED = 'webhook.failed',
  WEBHOOK_RETRY = 'webhook.retry',

  // Analytics Events
  USAGE_LIMIT_WARNING = 'usage.limit.warning',
  USAGE_LIMIT_EXCEEDED = 'usage.limit.exceeded',
  PERFORMANCE_ALERT = 'performance.alert',
  ERROR_RATE_INCREASE = 'error_rate.increase',
}

/**
 * Event notification configuration
 */
interface EventNotificationConfig {
  eventType: ProjectEventType;
  templateName: string;
  templateType: NotificationType;
  category: TemplateCategory;
  recipients: 'user' | 'organization_admins' | 'organization_members' | 'system_admins' | 'all';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  enabled: boolean;
}

/**
 * Event data interface
 */
interface EventData {
  eventType: ProjectEventType;
  userId?: string;
  organizationId?: string;
  projectId?: string;
  teamId?: string;
  apiKeyId?: string;
  subscriptionId?: string;
  paymentId?: string;
  webhookId?: string;
  workflowId?: string;
  metadata?: Record<string, any>;
  timestamp?: Date;
}

/**
 * Event Notification Service
 * Handles automatic email notifications for project events
 */
class EventNotificationService {
  private eventConfigs: Map<ProjectEventType, EventNotificationConfig> = new Map();

  constructor() {
    this.initializeEventConfigurations();
  }

  /**
   * Initialize event notification configurations
   */
  private initializeEventConfigurations() {
    const configs: EventNotificationConfig[] = [
      // User Events
      {
        eventType: ProjectEventType.USER_REGISTERED,
        templateName: 'welcome_email',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.AUTH,
        recipients: 'user',
        priority: 'normal',
        enabled: true,
      },
      {
        eventType: ProjectEventType.USER_ACTIVATED,
        templateName: 'welcome_organization_member',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.AUTH,
        recipients: 'user',
        priority: 'normal',
        enabled: true,
      },
      {
        eventType: ProjectEventType.USER_ACCOUNT_LOCKED,
        templateName: 'security_alert',
        templateType: NotificationType.SMS,
        category: TemplateCategory.SYSTEM,
        recipients: 'user',
        priority: 'high',
        enabled: true,
      },

      // Organization Events
      {
        eventType: ProjectEventType.ORGANIZATION_CREATED,
        templateName: 'welcome_organization_member',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.AUTH,
        recipients: 'organization_admins',
        priority: 'normal',
        enabled: true,
      },
      {
        eventType: ProjectEventType.ORGANIZATION_SUSPENDED,
        templateName: 'system_maintenance',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.SYSTEM,
        recipients: 'organization_admins',
        priority: 'high',
        enabled: true,
      },

      // Project Events
      {
        eventType: ProjectEventType.PROJECT_CREATED,
        templateName: 'welcome_organization_member',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.SYSTEM,
        recipients: 'organization_admins',
        priority: 'normal',
        enabled: true,
      },
      {
        eventType: ProjectEventType.PROJECT_ARCHIVED,
        templateName: 'system_maintenance',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.SYSTEM,
        recipients: 'organization_admins',
        priority: 'normal',
        enabled: true,
      },

      // Team Events
      {
        eventType: ProjectEventType.MEMBER_ADDED,
        templateName: 'organization_invitation',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.AUTH,
        recipients: 'user',
        priority: 'normal',
        enabled: true,
      },
      {
        eventType: ProjectEventType.MEMBER_ROLE_CHANGED,
        templateName: 'system_maintenance',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.SYSTEM,
        recipients: 'user',
        priority: 'normal',
        enabled: true,
      },

      // API Key Events
      {
        eventType: ProjectEventType.API_KEY_CREATED,
        templateName: 'system_maintenance',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.SYSTEM,
        recipients: 'user',
        priority: 'normal',
        enabled: true,
      },
      {
        eventType: ProjectEventType.API_KEY_REVOKED,
        templateName: 'security_alert',
        templateType: NotificationType.SMS,
        category: TemplateCategory.SYSTEM,
        recipients: 'user',
        priority: 'high',
        enabled: true,
      },
      {
        eventType: ProjectEventType.API_KEY_USAGE_LIMIT_REACHED,
        templateName: 'system_maintenance',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.SYSTEM,
        recipients: 'organization_admins',
        priority: 'high',
        enabled: true,
      },

      // Subscription Events
      {
        eventType: ProjectEventType.SUBSCRIPTION_ACTIVATED,
        templateName: 'welcome_organization_member',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.TRANSACTIONAL,
        recipients: 'organization_admins',
        priority: 'normal',
        enabled: true,
      },
      {
        eventType: ProjectEventType.SUBSCRIPTION_EXPIRED,
        templateName: 'system_maintenance',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.SYSTEM,
        recipients: 'organization_admins',
        priority: 'high',
        enabled: true,
      },

      // Payment Events
      {
        eventType: ProjectEventType.PAYMENT_SUCCESSFUL,
        templateName: 'payment_confirmation',
        templateType: NotificationType.SMS,
        category: TemplateCategory.TRANSACTIONAL,
        recipients: 'organization_admins',
        priority: 'normal',
        enabled: true,
      },
      {
        eventType: ProjectEventType.PAYMENT_FAILED,
        templateName: 'system_maintenance',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.SYSTEM,
        recipients: 'organization_admins',
        priority: 'high',
        enabled: true,
      },
      {
        eventType: ProjectEventType.INVOICE_OVERDUE,
        templateName: 'system_maintenance',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.SYSTEM,
        recipients: 'organization_admins',
        priority: 'high',
        enabled: true,
      },

      // Security Events
      {
        eventType: ProjectEventType.SECURITY_ALERT,
        templateName: 'security_alert',
        templateType: NotificationType.SMS,
        category: TemplateCategory.SYSTEM,
        recipients: 'user',
        priority: 'urgent',
        enabled: true,
      },
      {
        eventType: ProjectEventType.SUSPICIOUS_LOGIN,
        templateName: 'security_alert',
        templateType: NotificationType.SMS,
        category: TemplateCategory.SYSTEM,
        recipients: 'user',
        priority: 'high',
        enabled: true,
      },
      {
        eventType: ProjectEventType.RATE_LIMIT_EXCEEDED,
        templateName: 'system_maintenance',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.SYSTEM,
        recipients: 'organization_admins',
        priority: 'high',
        enabled: true,
      },

      // System Events
      {
        eventType: ProjectEventType.SYSTEM_MAINTENANCE,
        templateName: 'system_maintenance',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.SYSTEM,
        recipients: 'all',
        priority: 'normal',
        enabled: true,
      },

      // Workflow Events
      {
        eventType: ProjectEventType.WORKFLOW_FAILED,
        templateName: 'system_maintenance',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.SYSTEM,
        recipients: 'organization_admins',
        priority: 'high',
        enabled: true,
      },

      // Webhook Events
      {
        eventType: ProjectEventType.WEBHOOK_FAILED,
        templateName: 'system_maintenance',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.SYSTEM,
        recipients: 'organization_admins',
        priority: 'high',
        enabled: true,
      },

      // Analytics Events
      {
        eventType: ProjectEventType.USAGE_LIMIT_WARNING,
        templateName: 'system_maintenance',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.SYSTEM,
        recipients: 'organization_admins',
        priority: 'normal',
        enabled: true,
      },
      {
        eventType: ProjectEventType.USAGE_LIMIT_EXCEEDED,
        templateName: 'system_maintenance',
        templateType: NotificationType.EMAIL,
        category: TemplateCategory.SYSTEM,
        recipients: 'organization_admins',
        priority: 'high',
        enabled: true,
      },
    ];

    // Store configurations in map
    configs.forEach(config => {
      this.eventConfigs.set(config.eventType, config);
    });
  }

  /**
   * Process an event and trigger notifications
   */
  async processEvent(eventData: EventData): Promise<void> {
    try {
      const config = this.eventConfigs.get(eventData.eventType);

      if (!config || !config.enabled) {
        logger.info(`Event notification disabled or not configured for: ${eventData.eventType}`);
        return;
      }

      logger.info(`Processing event notification for: ${eventData.eventType}`);

      // Get recipients based on configuration
      const recipients = await this.getRecipients(eventData, config.recipients);

      if (recipients.length === 0) {
        logger.warn(`No recipients found for event: ${eventData.eventType}`);
        return;
      }

      // Get template variables
      const variables = await this.buildTemplateVariables(eventData);

      // Send notifications to all recipients
      const notificationPromises = recipients.map(recipient =>
        this.sendEventNotification(recipient, config, variables, eventData),
      );

      await Promise.allSettled(notificationPromises);

      logger.info(
        `Event notification processed for ${recipients.length} recipients: ${eventData.eventType}`,
      );
    } catch (error) {
      logger.error('Error processing event notification:', {
        eventType: eventData.eventType,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * Get recipients for the event based on configuration
   */
  private async getRecipients(
    eventData: EventData,
    recipientType: string,
  ): Promise<Array<{ email?: string; phone?: string; userId: string; name: string }>> {
    const recipients: Array<{ email?: string; phone?: string; userId: string; name: string }> = [];

    try {
      switch (recipientType) {
        case 'user': {
          if (eventData.userId) {
            const user = await prisma.user.findUnique({
              where: { id: eventData.userId },
              select: { id: true, email: true, mobile: true, fullName: true },
            });
            if (user) {
              const recipient = {
                userId: user.id,
                name: user.fullName || 'User',
              } as { email?: string; phone?: string; userId: string; name: string };

              if (user.email) {
                recipient.email = user.email;
              }
              if (user.mobile) {
                recipient.phone = user.mobile;
              }
              recipients.push(recipient);
            }
          }
          break;
        }

        case 'organization_admins': {
          if (eventData.organizationId) {
            const adminMembers = await prisma.organizationMember.findMany({
              where: {
                organizationId: eventData.organizationId,
                role: { in: ['OWNER', 'ADMIN'] },
                status: 'ACTIVE',
              },
              include: {
                user: {
                  select: { id: true, email: true, mobile: true, fullName: true },
                },
              },
            });

            adminMembers.forEach(member => {
              const recipient = {
                userId: member.user.id,
                name: member.user.fullName || 'Admin',
              } as { email?: string; phone?: string; userId: string; name: string };

              if (member.user.email) {
                recipient.email = member.user.email;
              }
              if (member.user.mobile) {
                recipient.phone = member.user.mobile;
              }
              recipients.push(recipient);
            });
          }
          break;
        }

        case 'organization_members': {
          if (eventData.organizationId) {
            const members = await prisma.organizationMember.findMany({
              where: {
                organizationId: eventData.organizationId,
                status: 'ACTIVE',
              },
              include: {
                user: {
                  select: { id: true, email: true, mobile: true, fullName: true },
                },
              },
            });

            members.forEach(member => {
              const recipient = {
                userId: member.user.id,
                name: member.user.fullName || 'Member',
              } as { email?: string; phone?: string; userId: string; name: string };

              if (member.user.email) {
                recipient.email = member.user.email;
              }
              if (member.user.mobile) {
                recipient.phone = member.user.mobile;
              }
              recipients.push(recipient);
            });
          }
          break;
        }

        case 'system_admins': {
          const systemAdmins = await prisma.user.findMany({
            where: {
              role: 'SUPER_ADMIN',
              isActive: true,
            },
            select: { id: true, email: true, mobile: true, fullName: true },
          });

          systemAdmins.forEach(admin => {
            const recipient = {
              userId: admin.id,
              name: admin.fullName || 'System Admin',
            } as { email?: string; phone?: string; userId: string; name: string };

            if (admin.email) {
              recipient.email = admin.email;
            }
            if (admin.mobile) {
              recipient.phone = admin.mobile;
            }
            recipients.push(recipient);
          });
          break;
        }

        case 'all': {
          const allUsers = await prisma.user.findMany({
            where: { isActive: true },
            select: { id: true, email: true, mobile: true, fullName: true },
          });

          allUsers.forEach(user => {
            const recipient = {
              userId: user.id,
              name: user.fullName || 'User',
            } as { email?: string; phone?: string; userId: string; name: string };

            if (user.email) {
              recipient.email = user.email;
            }
            if (user.mobile) {
              recipient.phone = user.mobile;
            }
            recipients.push(recipient);
          });
          break;
        }
      }
    } catch (error) {
      logger.error('Error getting recipients:', error);
    }

    return recipients;
  }

  /**
   * Build template variables based on event data
   */
  private async buildTemplateVariables(eventData: EventData): Promise<Record<string, any>> {
    const variables: Record<string, any> = {
      EVENT_TYPE: eventData.eventType,
      TIMESTAMP: eventData.timestamp || new Date(),
      ...eventData.metadata,
    };

    try {
      // Add user-specific variables
      if (eventData.userId) {
        const user = await prisma.user.findUnique({
          where: { id: eventData.userId },
          select: { id: true, email: true, fullName: true },
        });
        if (user) {
          variables['USER_NAME'] = user.fullName || 'User';
          variables['USER_EMAIL'] = user.email;
          variables['NAME'] = user.fullName || 'User';
          variables['EMAIL'] = user.email;
        }
      }

      // Add organization-specific variables
      if (eventData.organizationId) {
        const organization = await prisma.organization.findUnique({
          where: { id: eventData.organizationId },
          select: { id: true, name: true, slug: true },
        });
        if (organization) {
          variables['ORGANIZATION_NAME'] = organization.name;
          variables['ORGANIZATION_SLUG'] = organization.slug;
          variables['APP_NAME'] = 'Skira';
        }
      }

      // Add project-specific variables
      if (eventData.projectId) {
        const project = await prisma.project.findUnique({
          where: { id: eventData.projectId },
          select: { id: true, name: true, description: true },
        });
        if (project) {
          variables['PROJECT_NAME'] = project.name;
          variables['PROJECT_DESCRIPTION'] = project.description;
        }
      }

      // Add API key-specific variables
      if (eventData.apiKeyId) {
        const apiKey = await prisma.apiKey.findUnique({
          where: { id: eventData.apiKeyId },
          select: { id: true, name: true, key: true },
        });
        if (apiKey) {
          variables['API_KEY_NAME'] = apiKey.name;
          variables['API_KEY_ID'] = apiKey.id;
        }
      }

      // Add subscription-specific variables
      if (eventData.subscriptionId) {
        const subscription = await prisma.subscription.findUnique({
          where: { id: eventData.subscriptionId },
          select: { id: true, status: true },
        });
        if (subscription) {
          variables['SUBSCRIPTION_ID'] = subscription.id;
          variables['SUBSCRIPTION_STATUS'] = subscription.status;
        }
      }

      // Add payment-specific variables
      if (eventData.paymentId) {
        const payment = await prisma.paymentTransaction.findUnique({
          where: { id: eventData.paymentId },
          select: { id: true, amount: true, currency: true, status: true },
        });
        if (payment) {
          variables['PAYMENT_ID'] = payment.id;
          variables['AMOUNT'] = payment.amount;
          variables['CURRENCY'] = payment.currency;
          variables['PAYMENT_STATUS'] = payment.status;
        }
      }
    } catch (error) {
      logger.error('Error building template variables:', error);
    }

    return variables;
  }

  /**
   * Send notification for a specific event
   */
  private async sendEventNotification(
    recipient: { email?: string; phone?: string; userId: string; name: string },
    config: EventNotificationConfig,
    variables: Record<string, any>,
    eventData: EventData,
  ): Promise<void> {
    try {
      // Determine recipient based on notification type
      let recipientAddress: string | undefined;

      if (config.templateType === NotificationType.SMS) {
        recipientAddress = recipient.phone;
        if (!recipientAddress) {
          logger.warn(`No phone number available for SMS notification to user ${recipient.userId}`);
          return;
        }
      } else {
        recipientAddress = recipient.email;
        if (!recipientAddress) {
          logger.warn(
            `No email available for ${config.templateType} notification to user ${recipient.userId}`,
          );
          return;
        }
      }

      const notificationRequest = {
        templateName: config.templateName,
        type: config.templateType,
        recipient: recipientAddress,
        userId: recipient.userId,
        variables: {
          ...variables,
          RECIPIENT_NAME: recipient.name,
          RECIPIENT_EMAIL: recipient.email,
          RECIPIENT_PHONE: recipient.phone,
        },
        priority: config.priority as any,
        metadata: {
          eventType: eventData.eventType,
          eventData: eventData,
          config: config,
        },
      };

      const result = await notificationService.sendNotification(notificationRequest);

      if (result.success) {
        logger.info(
          `Event notification sent successfully to ${recipientAddress} for ${eventData.eventType}`,
        );
      } else {
        logger.error(`Failed to send event notification to ${recipientAddress}:`, result.error);
      }
    } catch (error) {
      logger.error(`Error sending event notification to user ${recipient.userId}:`, error);
    }
  }

  /**
   * Get event configuration
   */
  getEventConfig(eventType: ProjectEventType): EventNotificationConfig | undefined {
    return this.eventConfigs.get(eventType);
  }

  /**
   * Update event configuration
   */
  updateEventConfig(eventType: ProjectEventType, config: Partial<EventNotificationConfig>): void {
    const existingConfig = this.eventConfigs.get(eventType);
    if (existingConfig) {
      this.eventConfigs.set(eventType, { ...existingConfig, ...config });
    }
  }

  /**
   * Get all event configurations
   */
  getAllEventConfigs(): Map<ProjectEventType, EventNotificationConfig> {
    return new Map(this.eventConfigs);
  }

  /**
   * Enable/disable event notifications
   */
  setEventEnabled(eventType: ProjectEventType, enabled: boolean): void {
    const config = this.eventConfigs.get(eventType);
    if (config) {
      config.enabled = enabled;
      this.eventConfigs.set(eventType, config);
    }
  }
}

// Export singleton instance
export const eventNotificationService = new EventNotificationService();
