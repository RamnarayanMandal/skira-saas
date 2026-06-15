import nodemailer from 'nodemailer';
import { Config } from '../../../config';
import { logger } from '../../../lib/logger';

export interface EmailRequest {
  to: string | string[];
  subject: string;
  content: string;
  html?: string;
  from?: string;
  replyTo?: string;
  cc?: string | string[];
  bcc?: string | string[];
  attachments?: Array<{
    filename: string;
    content: string | Buffer;
    contentType?: string;
  }>;
  templateData?: Record<string, any>;
  priority?: 'high' | 'normal' | 'low';
  organizationId?: string;
  userId?: string;
}

export interface EmailResponse {
  success: boolean;
  messageId?: string;
  response?: any;
  error?: string;
  errorCode?: string;
  cost?: number;
  provider?: string;
  deliveryTime?: number;
}

export interface EmailTemplate {
  name: string;
  subject: string;
  htmlContent: string;
  textContent: string;
  variables: string[];
}

class EmailService {
  private transporter: nodemailer.Transporter;
  private sesTransporter?: nodemailer.Transporter;
  private isSESEnabled: boolean;

  constructor() {
    this.isSESEnabled = this.isSESConfigured();

    // Create primary transporter (SMTP)
    this.transporter = nodemailer.createTransport({
      host: Config.SMTP_HOST,
      port: Config.SMTP_PORT,
      secure: Config.SMTP_SECURE,
      auth: {
        user: Config.SMTP_USER,
        pass: Config.SMTP_PASS,
      },
      pool: true,
      maxConnections: 5,
      maxMessages: 100,
      rateLimit: 14, // Limit to 14 emails per second
    });

    // Create SES transporter if configured
    if (this.isSESEnabled) {
      this.sesTransporter = nodemailer.createTransport({
        host: Config.SMTP_HOST,
        port: Config.SMTP_PORT,
        secure: Config.SMTP_SECURE,
        auth: {
          user: Config.SMTP_USER,
          pass: Config.SMTP_PASS,
        },
        pool: true,
        maxConnections: 5,
        maxMessages: 100,
        rateLimit: 14,
      });
    }

    logger.info(`Email service initialized. SES enabled: ${this.isSESEnabled}`);
  }

  /**
   * Check if AWS SES is properly configured
   */
  private isSESConfigured(): boolean {
    return !!(
      Config.SMTP_HOST &&
      Config.SMTP_HOST.includes('amazonaws.com') &&
      Config.SMTP_USER &&
      Config.SMTP_PASS
    );
  }

  /**
   * Get the appropriate transporter (SES or regular SMTP)
   */
  private getTransporter(): nodemailer.Transporter {
    return this.isSESEnabled && this.sesTransporter ? this.sesTransporter : this.transporter;
  }

  /**
   * Send email notification with enhanced features
   */
  async sendEmail(request: EmailRequest): Promise<EmailResponse> {
    const startTime = Date.now();

    try {
      if (!Config.SMTP_USER || !Config.SMTP_PASS) {
        return {
          success: false,
          error: 'SMTP credentials not configured',
          errorCode: 'SMTP_NOT_CONFIGURED',
          provider: this.isSESEnabled ? 'AWS_SES' : 'SMTP',
        };
      }

      // Validate email addresses
      const toEmails = Array.isArray(request.to) ? request.to : [request.to];
      const invalidEmails = toEmails.filter(email => !this.isValidEmail(email));

      if (invalidEmails.length > 0) {
        return {
          success: false,
          error: `Invalid email addresses: ${invalidEmails.join(', ')}`,
          errorCode: 'INVALID_EMAIL_ADDRESSES',
          provider: this.isSESEnabled ? 'AWS_SES' : 'SMTP',
        };
      }

      const mailOptions: nodemailer.SendMailOptions = {
        from: request.from || `${Config.EMAIL_FROM_NAME} <${Config.EMAIL_FROM_ADDRESS}>`,
        to: request.to,
        subject: request.subject,
        text: request.content,
        html: request.html || this.convertToHtml(request.content),
        replyTo: request.replyTo,
        cc: request.cc,
        bcc: request.bcc,
        attachments: request.attachments,
        priority: request.priority || 'normal',
        headers: {
          'X-Organization-ID': request.organizationId || '',
          'X-User-ID': request.userId || '',
          'X-Sent-By': 'Skira-Enterprise',
        },
      };

      const transporter = this.getTransporter();
      const info = await transporter.sendMail(mailOptions);

      const deliveryTime = Date.now() - startTime;

      logger.info('Email sent successfully', {
        messageId: info.messageId,
        email: Array.isArray(request.to) ? request.to.join(', ') : request.to,
        provider: this.isSESEnabled ? 'AWS_SES' : 'SMTP',
        organizationId: request.organizationId,
        userId: request.userId,
      });

      return {
        success: true,
        messageId: info.messageId,
        response: info,
        cost: this.calculateCost(request),
        provider: this.isSESEnabled ? 'AWS_SES' : 'SMTP',
        deliveryTime,
      };
    } catch (error) {
      const deliveryTime = Date.now() - startTime;

      logger.error('Email sending failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        email: request.to,
        subject: request.subject,
        provider: this.isSESEnabled ? 'AWS_SES' : 'SMTP',
        deliveryTime,
        organizationId: request.organizationId,
        userId: request.userId,
      });

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Email sending failed',
        errorCode: this.getErrorCode(error),
        provider: this.isSESEnabled ? 'AWS_SES' : 'SMTP',
        deliveryTime,
      };
    }
  }

  /**
   * Send HTML email with template processing
   */
  async sendHtmlEmail(
    request: EmailRequest & { templateData?: Record<string, any> },
  ): Promise<EmailResponse> {
    try {
      let htmlContent = request.html || request.content;

      // Process template variables
      if (request.templateData) {
        htmlContent = this.processTemplate(htmlContent, request.templateData);
      }

      return await this.sendEmail({
        ...request,
        html: htmlContent,
      });
    } catch (error) {
      logger.error('HTML email sending failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        email: request.to,
        subject: request.subject,
      });

      return {
        success: false,
        error: error instanceof Error ? error.message : 'HTML email sending failed',
        errorCode: 'HTML_EMAIL_ERROR',
        provider: this.isSESEnabled ? 'AWS_SES' : 'SMTP',
      };
    }
  }

  /**
   * Send organization invitation email
   */
  async sendOrganizationInvitation(request: {
    to: string;
    organizationName: string;
    inviterName: string;
    invitationToken: string;
    invitationUrl: string;
    expiresAt: Date;
    organizationId: string;
    inviterId: string;
  }): Promise<EmailResponse> {
    const templateData = {
      ORGANIZATION_NAME: request.organizationName,
      INVITER_NAME: request.inviterName,
      INVITATION_URL: request.invitationUrl,
      EXPIRES_AT: request.expiresAt.toLocaleDateString(),
      ACCEPT_BUTTON_URL: request.invitationUrl,
    };

    const htmlContent = this.getOrganizationInvitationTemplate(templateData);

    return await this.sendEmail({
      to: request.to,
      subject: `You're invited to join ${request.organizationName} on Skira`,
      content: htmlContent,
      html: htmlContent,
      organizationId: request.organizationId,
      userId: request.inviterId,
      priority: 'high',
    });
  }

  /**
   * Send welcome email for new organization members
   */
  async sendWelcomeEmail(request: {
    to: string;
    userName: string;
    organizationName: string;
    organizationId: string;
    userId: string;
    tempPassword?: string;
    loginUrl?: string;
  }): Promise<EmailResponse> {
    const templateData = {
      USER_NAME: request.userName,
      ORGANIZATION_NAME: request.organizationName,
      LOGIN_URL: request.loginUrl || `${Config.CORS_ORIGIN}/login`,
      DASHBOARD_URL: `${Config.CORS_ORIGIN}/dashboard`,
      ...(request.tempPassword && { TEMP_PASSWORD: request.tempPassword }),
    };

    const htmlContent = this.getWelcomeEmailTemplate(templateData);

    return await this.sendEmail({
      to: request.to,
      subject: `Welcome to ${request.organizationName} on Skira!`,
      content: htmlContent,
      html: htmlContent,
      organizationId: request.organizationId,
      userId: request.userId,
    });
  }

  /**
   * Send bulk emails with rate limiting and error handling
   */
  async sendBulkEmails(
    emails: EmailRequest[],
    options?: {
      delay?: number;
      batchSize?: number;
      continueOnError?: boolean;
    },
  ): Promise<{
    success: boolean;
    results: EmailResponse[];
    totalSent: number;
    totalFailed: number;
    totalCost: number;
    averageDeliveryTime: number;
  }> {
    const delay = options?.delay || 1000; // 1 second delay between emails
    const batchSize = options?.batchSize || 10;
    const continueOnError = options?.continueOnError || false;
    const results: EmailResponse[] = [];
    const deliveryTimes: number[] = [];

    try {
      for (let i = 0; i < emails.length; i += batchSize) {
        const batch = emails.slice(i, i + batchSize);

        const batchPromises = batch.map(async (email, index) => {
          if (index > 0) {
            await new Promise(resolve => setTimeout(resolve, delay));
          }
          const result = await this.sendEmail(email);
          if (result.deliveryTime) {
            deliveryTimes.push(result.deliveryTime);
          }
          return result;
        });

        const batchResults = await Promise.all(batchPromises);
        results.push(...batchResults);

        // Log batch progress
        logger.info(`Bulk email batch ${Math.floor(i / batchSize) + 1} completed`, {
          batchSize: batchResults.filter(r => r.success).length,
          failed: batchResults.filter(r => !r.success).length,
        });

        // If continueOnError is false and any email failed, stop processing
        if (!continueOnError && batchResults.some(r => !r.success)) {
          logger.warn('Stopping bulk email processing due to errors');
          break;
        }
      }

      const totalSent = results.filter(r => r.success).length;
      const totalFailed = results.filter(r => !r.success).length;
      const totalCost = results.reduce((sum, r) => sum + (r.cost || 0), 0);
      const averageDeliveryTime =
        deliveryTimes.length > 0
          ? deliveryTimes.reduce((sum, time) => sum + time, 0) / deliveryTimes.length
          : 0;

      logger.info('Bulk email operation completed', {
        totalEmails: emails.length,
        totalFailed,
        totalCost,
        averageDeliveryTime,
      });

      return {
        success: totalFailed === 0,
        results,
        totalSent,
        totalFailed,
        totalCost,
        averageDeliveryTime,
      };
    } catch (error) {
      logger.error('Bulk email sending failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        totalEmails: emails.length,
        processed: results.length,
      });

      return {
        success: false,
        results,
        totalSent: results.filter(r => r.success).length,
        totalFailed: results.filter(r => !r.success).length,
        totalCost: results.reduce((sum, r) => sum + (r.cost || 0), 0),
        averageDeliveryTime:
          deliveryTimes.length > 0
            ? deliveryTimes.reduce((sum, time) => sum + time, 0) / deliveryTimes.length
            : 0,
      };
    }
  }

  /**
   * Verify SMTP connection
   */
  async verifyConnection(): Promise<{ success: boolean; error?: string; provider?: string }> {
    try {
      const transporter = this.getTransporter();
      await transporter.verify();

      logger.info('SMTP connection verified successfully', {
        provider: this.isSESEnabled ? 'AWS_SES' : 'SMTP',
        host: Config.SMTP_HOST,
      });

      return {
        success: true,
        provider: this.isSESEnabled ? 'AWS_SES' : 'SMTP',
      };
    } catch (error) {
      logger.error('SMTP verification failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        provider: this.isSESEnabled ? 'AWS_SES' : 'SMTP',
        host: Config.SMTP_HOST,
      });

      return {
        success: false,
        error: error instanceof Error ? error.message : 'SMTP verification failed',
        provider: this.isSESEnabled ? 'AWS_SES' : 'SMTP',
      };
    }
  }

  /**
   * Get email sending statistics
   */
  async getEmailStats(): Promise<{
    provider: string;
    isConfigured: boolean;
    isVerified: boolean;
    rateLimit: number;
    maxConnections: number;
  }> {
    const verification = await this.verifyConnection();

    return {
      provider: this.isSESEnabled ? 'AWS_SES' : 'SMTP',
      isConfigured: !!(Config.SMTP_USER && Config.SMTP_PASS),
      isVerified: verification.success,
      rateLimit: 14, // emails per second
      maxConnections: 5,
    };
  }

  /**
   * Process template variables
   */
  private processTemplate(template: string, variables: Record<string, any>): string {
    let processed = template;

    Object.entries(variables).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      processed = processed.replace(new RegExp(placeholder, 'g'), String(value));
    });

    return processed;
  }

  /**
   * Convert plain text to HTML
   */
  private convertToHtml(text: string): string {
    return text
      .replace(/\n/g, '<br>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>');
  }

  /**
   * Validate email address
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Calculate email cost (for AWS SES)
   */
  private calculateCost(request: EmailRequest): number {
    if (!this.isSESEnabled) {
      return 0;
    }

    // AWS SES pricing (as of 2024)
    const baseCost = 0.0001; // $0.0001 per email
    const attachmentCost = request.attachments ? request.attachments.length * 0.0001 : 0;

    return baseCost + attachmentCost;
  }

  /**
   * Get error code from error
   */
  private getErrorCode(error: any): string {
    if (error?.code) {
      return error.code;
    }
    if (error?.response) {
      return 'SMTP_RESPONSE_ERROR';
    }
    if (error?.command) {
      return 'SMTP_COMMAND_ERROR';
    }
    return 'SMTP_UNKNOWN_ERROR';
  }

  /**
   * Get organization invitation email template
   */
  private getOrganizationInvitationTemplate(data: Record<string, any>): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Organization Invitation</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9fafb; }
          .button { display: inline-block; padding: 12px 24px; background: #2563eb; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { padding: 20px; text-align: center; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 You're Invited!</h1>
          </div>
          <div class="content">
            <h2>Join ${data['ORGANIZATION_NAME']} on Skira</h2>
            <p>Hi there!</p>
            <p><strong>${data['INVITER_NAME']}</strong> has invited you to join <strong>${data['ORGANIZATION_NAME']}</strong> on Skira.</p>
            <p>Skira is a powerful platform for workflow automation and API management.</p>
            
            <div style="text-align: center;">
              <a href="${data['ACCEPT_BUTTON_URL']}" class="button">Accept Invitation</a>
            </div>
            
            <p><strong>What you'll get:</strong></p>
            <ul>
              <li>Access to ${data['ORGANIZATION_NAME']}'s workflows and APIs</li>
              <li>Collaborate with team members</li>
              <li>Manage and monitor integrations</li>
              <li>Advanced analytics and reporting</li>
            </ul>
            
            <p><strong>Important:</strong> This invitation expires on ${data['EXPIRES_AT']}.</p>
            
            <p>If you have any questions, feel free to reach out to ${data['INVITER_NAME']} or our support team.</p>
          </div>
          <div class="footer">
            <p>This invitation was sent by Skira Enterprise Platform</p>
            <p>If you didn't expect this invitation, you can safely ignore this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Get welcome email template
   */
  private getWelcomeEmailTemplate(data: Record<string, any>): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Skira</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #10b981; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9fafb; }
          .button { display: inline-block; padding: 12px 24px; background: #10b981; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { padding: 20px; text-align: center; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Welcome to Skira!</h1>
          </div>
          <div class="content">
            <h2>Hello ${data['USER_NAME']}!</h2>
            <p>Welcome to <strong>${data['ORGANIZATION_NAME']}</strong> on Skira!</p>
            <p>Your account has been successfully created and you now have access to all the powerful features of our enterprise platform.</p>
            
            ${
              data['TEMP_PASSWORD']
                ? `
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981;">
              <h3 style="margin-top: 0; color: #1f2937;">🔐 Your Login Credentials</h3>
              <p><strong>Email:</strong> ${data['USER_NAME']}</p>
              <p><strong>Temporary Password:</strong> <code style="background: #e5e7eb; padding: 4px 8px; border-radius: 4px; font-family: monospace;">${data['TEMP_PASSWORD']}</code></p>
              <p style="color: #6b7280; font-size: 14px; margin-bottom: 0;">⚠️ Please change this password after your first login for security.</p>
            </div>
            `
                : ''
            }
            
            <div style="text-align: center;">
              <a href="${data['LOGIN_URL']}" class="button">Login to Your Account</a>
            </div>
            
            <p><strong>What you can do now:</strong></p>
            <ul>
              <li>📊 View analytics and reports</li>
              <li>🔗 Manage API integrations</li>
              <li>⚡ Create automated workflows</li>
              <li>👥 Collaborate with team members</li>
              <li>🔐 Manage security settings</li>
            </ul>
            
            <p><strong>Getting Started:</strong></p>
            <ol>
              <li>Explore your dashboard</li>
              <li>Set up your first API integration</li>
              <li>Create automated workflows</li>
              <li>Invite team members</li>
            </ol>
            
            <p>If you need help getting started, check out our documentation or contact our support team.</p>
          </div>
          <div class="footer">
            <p>Welcome to the Skira family! 🚀</p>
            <p>This email was sent to you as a new member of ${data['ORGANIZATION_NAME']}.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

export const emailService = new EmailService();
