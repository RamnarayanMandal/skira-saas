import { Config } from '../../../config/index';
import { externalLogger } from '../../../lib/logger';
import { prisma } from '../../../lib/prisma';
import { NotificationType } from '@prisma/client';
import { notificationLogger } from '../../../lib/logger';

export interface SmsResponse {
  success: boolean;
  message: string;
  data?: any;
}

export interface SmsTemplateRequest {
  templateName: string;
  mobileNumber: string;
  variables: Record<string, any>;
  templateId?: string; // Optional MSG91 template ID override
}

export class SmsService {
  private readonly baseUrl = 'https://api.msg91.com/api/v5';
  private readonly logger = externalLogger;
  private readonly isDevelopment = process.env['NODE_ENV'] === 'development';

  /**
   * Validate and format phone number for MSG91 (Indian numbers)
   * Ensures +91 prefix is always present for 10-digit numbers
   */
  private validateAndFormatPhoneNumber(mobile: string): string {
    externalLogger.debug('MSG91 Phone Validation - Input', {
      mobile,
      event: 'phone_validation_input',
    });

    // Remove all spaces, hyphens, and other non-numeric characters except +
    const cleanedMobile = mobile.replace(/[\s\-()]/g, '');
    externalLogger.debug('MSG91 Phone Validation - Cleaned', {
      cleanedMobile,
      event: 'phone_validation_cleaned',
    });

    // Check various input formats and convert to +91XXXXXXXXXX
    if (/^\+91[1-9]\d{9}$/.test(cleanedMobile)) {
      // Already in correct format: +91XXXXXXXXXX
      externalLogger.debug('MSG91 Phone Validation - Already formatted', {
        mobile: cleanedMobile,
        event: 'phone_validation_already_formatted',
      });
      return cleanedMobile;
    } else if (/^91[1-9]\d{9}$/.test(cleanedMobile)) {
      // Format: 91XXXXXXXXXX -> +91XXXXXXXXXX
      const result = `+${cleanedMobile}`;
      externalLogger.debug('MSG91 Phone Validation - Added + to 91 prefix', {
        result,
        event: 'phone_validation_added_plus',
      });
      return result;
    } else if (/^[1-9]\d{9}$/.test(cleanedMobile)) {
      // Format: XXXXXXXXXX (10 digits) -> +91XXXXXXXXXX
      const result = `+91${cleanedMobile}`;
      externalLogger.debug('MSG91 Phone Validation - Added +91 to 10-digit', {
        result,
        event: 'phone_validation_added_plus91',
      });
      return result;
    } else if (/^0[1-9]\d{9}$/.test(cleanedMobile)) {
      // Format: 0XXXXXXXXXX (11 digits with leading 0) -> +91XXXXXXXXXX
      const result = `+91${cleanedMobile.substring(1)}`;
      notificationLogger.info('✅ MSG91 Phone Validation - Removed 0 and added +91:', {
        data: result,
        event: 'debug_log',
      });
      return result;
    } else {
      // Invalid format
      notificationLogger.error('❌ MSG91 Phone Validation - Invalid format:', {
        event: 'debug_error',
      });
      throw new Error(
        `Invalid Indian mobile number format: ${mobile}. ` +
          'Expected 10-digit number (will be prefixed with +91) or number with +91 prefix.',
      );
    }
  }

  /**
   * Process template variables
   */
  private processTemplate(template: string, variables: Record<string, any>): string {
    let processed = template;

    Object.entries(variables).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      // Secure RegExp construction by escaping special characters
      const escapedPlaceholder = placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      processed = processed.replace(new RegExp(escapedPlaceholder, 'g'), String(value));
    });

    return processed;
  }

  /**
   * Validate template variables against template requirements
   */
  private validateTemplateVariables(
    variables: Record<string, any>,
    template: any,
  ): { valid: boolean; missing: string[]; extra: string[] } {
    const requiredVars = template.variables || [];
    const providedVars = Object.keys(variables);
    const missing = requiredVars.filter((varName: string) => !providedVars.includes(varName));
    const extra = providedVars.filter((varName: string) => !requiredVars.includes(varName));

    return {
      valid: missing.length === 0,
      missing,
      extra,
    };
  }

  /**
   * Send SMS using database template with dynamic variable mapping
   * This method uses database-stored templates with flexible variable handling
   */
  async sendSmsWithTemplate(request: SmsTemplateRequest): Promise<SmsResponse> {
    try {
      // Check if we're in development mode
      if (this.isDevelopment) {
        notificationLogger.info('🔧 DEVELOPMENT MODE: SMS sending disabled', {
          event: 'debug_log',
        });
        notificationLogger.info('📱 Would send SMS to:', {
          data: request.mobileNumber,
          event: 'debug_log',
        });
        notificationLogger.info('📝 Template:', { data: request.templateName, event: 'debug_log' });
        notificationLogger.info('📋 Variables:', { data: request.variables, event: 'debug_log' });

        return {
          success: true,
          message: 'SMS sending disabled in development mode',
          data: {
            developmentMode: true,
            mobileNumber: request.mobileNumber,
            templateName: request.templateName,
            variables: request.variables,
          },
        };
      }

      notificationLogger.info('🚀 MSG91 sendSmsWithTemplate - Starting with template:', {
        data: request.templateName,
        event: 'debug_log',
      });
      notificationLogger.info('📋 Request variables:', {
        data: request.variables,
        event: 'debug_log',
      });

      // Fetch template from database
      const template = await prisma.notificationTemplate.findFirst({
        where: {
          name: request.templateName,
          type: NotificationType.SMS,
          isActive: true,
        },
        orderBy: { version: 'desc' },
      });

      if (!template) {
        throw new Error(`SMS template '${request.templateName}' not found or inactive`);
      }

      notificationLogger.info('📝 MSG91 sendSmsWithTemplate - Found template:', {
        data: template.name,
        event: 'debug_log',
      });
      notificationLogger.info('📋 Template variables:', {
        data: template.variables,
        event: 'debug_log',
      });

      // Get template variable mapping information
      const templateInfo = this.getTemplateVariableInfo(template);
      notificationLogger.info('🔍 Template variable mapping info:', {
        data: {
          hasMetadata: templateInfo.hasMetadata,
          hasVariables: templateInfo.hasVariables,
          variableCount: templateInfo.variableCount,
          mappingType: templateInfo.mappingType,
          mappedVariables: templateInfo.mappedVariables,
        },
        event: 'debug_log',
      });

      // Validate template variables
      const validation = this.validateTemplateVariables(request.variables, template);
      if (!validation.valid) {
        notificationLogger.warn('⚠️ Template variable validation failed:', { event: 'debug_warn' });
        notificationLogger.warn('⚠️ Missing variables:', { event: 'debug_warn' });
        notificationLogger.warn('⚠️ Extra variables:', { event: 'debug_warn' });
      } else {
        notificationLogger.info('✅ Template variable validation passed', { event: 'debug_log' });
      }

      // Process template content with variables
      const processedContent = this.processTemplate(template.content, request.variables);
      notificationLogger.info('📝 MSG91 sendSmsWithTemplate - Processed content:', {
        data: processedContent,
        event: 'debug_log',
      });

      // Validate and format phone number
      const formattedMobile = this.validateAndFormatPhoneNumber(request.mobileNumber);
      notificationLogger.info('📞 MSG91 sendSmsWithTemplate - Formatted mobile:', {
        data: formattedMobile,
        event: 'debug_log',
      });

      // Determine template ID - use provided override or database external ID only (no hardcoded fallback)
      // Determine template ID - try all possible sources
      const templateId =
        request.templateId ||
        (template as any).externalId ||
        (template as any).metadata?.templateId;

      if (!templateId) {
        this.logger.warn(
          `⚠️ No templateId found for '${request.templateName}', falling back to simple SMS`,
        );

        // fallback to plain SMS (no template)
        return await this.sendCustomMessage(
          request.mobileNumber,
          this.processTemplate(template.content, request.variables),
        );
      }

      notificationLogger.info('🆔 MSG91 sendSmsWithTemplate - Using template ID:', {
        data: templateId,
        event: 'debug_log',
      });

      // Map variables dynamically based on template configuration
      const mappedVariables = this.mapTemplateVariablesToMsg91(request.variables, template);
      notificationLogger.info('🔧 Dynamic variable mapping completed', { event: 'debug_log' });

      // Prepare MSG91 payload
      const payload = {
        template_id: templateId,
        short_url: 0,
        recipients: [
          {
            mobiles: formattedMobile,
            // Use dynamically mapped variables
            ...mappedVariables,
          },
        ],
      };

      notificationLogger.info('📤 MSG91 sendSmsWithTemplate - Final payload', {
        data: JSON.stringify(payload, null, 2),
        event: 'debug_log',
      });

      const response = await fetch(`${this.baseUrl}/flow/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          authkey: Config.MSG91_AUTH_KEY,
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as any;

      if (!response.ok) {
        this.logger.error('MSG91 Template API Error', result, {
          mobile: request.mobileNumber,
          template: request.templateName,
          service: 'MSG91',
          statusCode: response.status,
        });
        return {
          success: false,
          message: 'Failed to send SMS with template',
          data: result,
        };
      }

      if (result?.type === 'success' || response.status === 200) {
        this.logger.info('MSG91 Template SMS sent successfully', {
          mobile: request.mobileNumber,
          template: request.templateName,
          templateId,
          service: 'MSG91',
        });
        return {
          success: true,
          message: 'SMS sent successfully with template',
          data: result,
        };
      } else {
        this.logger.error('MSG91 Template Response Error', result, {
          mobile: request.mobileNumber,
          template: request.templateName,
          service: 'MSG91',
        });
        return {
          success: false,
          message: result?.message || 'Failed to send SMS with template',
          data: result,
        };
      }
    } catch (error) {
      this.logger.error('SMS Template Service Error', error, {
        mobile: request.mobileNumber,
        template: request.templateName,
        service: 'MSG91',
      });
      return {
        success: false,
        message: 'SMS template service unavailable',
      };
    }
  }

  /**
   * Map template variables dynamically based on template metadata
   * Supports any number of variables with flexible mapping patterns
   */
  private mapTemplateVariablesToMsg91(
    variables: Record<string, any>,
    template: any,
  ): Record<string, any> {
    const msg91Variables: Record<string, any> = {};

    notificationLogger.info('🔧 Starting dynamic variable mapping...', { event: 'debug_log' });
    notificationLogger.info('📋 Input variables:', { data: variables, event: 'debug_log' });
    notificationLogger.info('📝 Template metadata:', {
      data: template.metadata,
      event: 'debug_log',
    });

    // Check if template has specific variable mapping in metadata
    if (template.metadata?.variables && Object.keys(template.metadata.variables).length > 0) {
      // Use the template's predefined variable mapping
      notificationLogger.info('🔧 Using template-specific variable mapping', {
        event: 'debug_log',
      });

      Object.entries(template.metadata.variables).forEach(([msg91Var, templateVar]) => {
        const templateVarName = templateVar as string;

        if (variables[templateVarName] !== undefined) {
          msg91Variables[msg91Var] = variables[templateVarName];
          notificationLogger.info(
            '✅ Mapped ${templateVarName} -> ${msg91Var}: ${variables[templateVarName]}',
            { event: 'debug_log' },
          );
        } else {
          notificationLogger.warn('⚠️ Template variable ', { event: 'debug_warn' });
        }
      });

      notificationLogger.info('🔧 Template-specific mapping result:', {
        data: template.metadata.variables,
        event: 'debug_log',
      });
    } else {
      // Fallback to dynamic mapping for any number of variables
      notificationLogger.info('🔧 Using dynamic variable mapping (var1, var2, etc.)', {
        event: 'debug_log',
      });

      let varIndex = 1;
      Object.entries(variables).forEach(([_key, value]) => {
        const msg91Var = `var${varIndex}`;
        msg91Variables[msg91Var] = value;
        notificationLogger.info('✅ Mapped ${key} -> ${msg91Var}: ${value}', {
          event: 'debug_log',
        });
        varIndex++;
      });
    }

    // Validate that we have mapped at least one variable
    if (Object.keys(msg91Variables).length === 0) {
      notificationLogger.warn('⚠️ No variables were mapped - this might cause issues with MSG91', {
        event: 'debug_warn',
      });
    }

    notificationLogger.info('📝 Final mapped variables:', {
      data: msg91Variables,
      event: 'debug_log',
    });
    return msg91Variables;
  }

  /**
   * Get template variable mapping information for debugging
   */
  private getTemplateVariableInfo(template: any): {
    hasMetadata: boolean;
    hasVariables: boolean;
    variableCount: number;
    mappingType: 'template-specific' | 'dynamic' | 'none';
    mappedVariables: Record<string, string>;
  } {
    const hasMetadata = !!template.metadata;
    const hasVariables =
      hasMetadata &&
      !!template.metadata.variables &&
      Object.keys(template.metadata.variables).length > 0;
    const variableCount = hasVariables ? Object.keys(template.metadata.variables).length : 0;
    const mappingType = hasVariables
      ? 'template-specific'
      : template.variables?.length > 0
        ? 'dynamic'
        : 'none';

    return {
      hasMetadata,
      hasVariables,
      variableCount,
      mappingType,
      mappedVariables: hasVariables ? template.metadata.variables : {},
    };
  }

  /**
   * Send OTP via SMS using database template (no hardcoded values)
   */
  async sendOtp(mobileNumber: string, otp: string): Promise<SmsResponse> {
    try {
      // Check if we're in development mode
      if (this.isDevelopment) {
        notificationLogger.info('🔧 DEVELOPMENT MODE: OTP SMS sending disabled', {
          event: 'debug_log',
        });
        notificationLogger.info('📱 Would send OTP SMS to:', {
          data: mobileNumber,
          event: 'debug_log',
        });
        notificationLogger.info('🔢 OTP:', { data: otp, event: 'debug_log' });

        return {
          success: true,
          message: 'OTP SMS sending disabled in development mode',
          data: {
            developmentMode: true,
            mobileNumber: mobileNumber,
            otp: otp,
          },
        };
      }

      notificationLogger.info('🚀 MSG91 sendOtp - Starting with mobile:', {
        data: mobileNumber,
        event: 'debug_log',
      });

      // Use database template instead of hardcoded values
      return await this.sendSmsWithTemplate({
        templateName: 'otp_verification',
        mobileNumber,
        variables: {
          OTP: otp,
          EXPIRY: Config.OTP_EXPIRY_MINUTES,
        },
      });
    } catch (error) {
      this.logger.error('SMS OTP Service Error', error, {
        mobile: mobileNumber,
        service: 'MSG91',
      });
      return {
        success: false,
        message: 'SMS OTP service unavailable',
      };
    }
  }

  /**
   * Simple SendOTP API method (fallback)
   */

  /*
  private async _sendOtpSimple_unused(mobileNumber: string, otp: string): Promise<SmsResponse> {
    try {
      // Format mobile number (remove +91 for simple API)
      const formattedMobile = this.validateAndFormatPhoneNumber(mobileNumber).replace('+', '');

      const message = `Your OTP is ${otp}. Do not share with anyone.`;
      const url = `http://api.msg91.com/api/sendotp.php?authkey=${Config.MSG91_AUTH_KEY}&mobile=${formattedMobile}&message=${encodeURIComponent(message)}&sender=${Config.MSG91_SENDER_ID}&otp=${otp}`;

      notificationLogger.info('📤 MSG91 Simple SendOTP URL:', { data: url, event: 'debug_log' });

      const response = await fetch(url, { method: 'GET' });
      const result = await response.text();

      notificationLogger.info('📊 Simple SendOTP Response:', { data: result, event: 'debug_log' });

      if (response.ok && result.includes('success')) {
        return {
          success: true,
          message: 'OTP sent successfully via simple API',
          data: { response: result },
        };
      } else {
        return {
          success: false,
          message: 'Failed to send OTP via simple API',
          data: { response: result },
        };
      }
    } catch (error) {
      notificationLogger.error('Simple SendOTP Error:', { event: 'debug_error' });
      return {
        success: false,
        message: 'Simple OTP API unavailable',
      };
    }
  }
  */

  /**
   * Send SMS message (unified interface)
   */
  async sendSms(
    mobileNumber: string,
    message: string,
  ): Promise<{
    success: boolean;
    messageId?: string;
    response?: any;
    error?: string;
    errorCode?: string;
    cost?: number;
  }> {
    try {
      const result = await this.sendCustomMessage(mobileNumber, message);

      return {
        success: result.success,
        messageId: result.data?.request_id || `sms_${Date.now()}`,
        response: result.data,
        ...(result.success ? {} : { error: result.message, errorCode: 'SMS_SEND_FAILED' }),
        cost: 0.1, // Approximate cost per SMS in INR
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'SMS sending failed',
        errorCode: 'SMS_SERVICE_ERROR',
      };
    }
  }

  /**
   * Send custom SMS message using MSG91
   */
  async sendCustomMessage(mobileNumber: string, message: string): Promise<SmsResponse> {
    try {
      // Check if we're in development mode
      if (this.isDevelopment) {
        notificationLogger.info('🔧 DEVELOPMENT MODE: SMS sending disabled', {
          event: 'debug_log',
        });
        notificationLogger.info('📱 Would send SMS to:', {
          data: mobileNumber,
          event: 'debug_log',
        });
        notificationLogger.info('📝 Message:', { data: message, event: 'debug_log' });

        return {
          success: true,
          message: 'SMS sending disabled in development mode',
          data: {
            developmentMode: true,
            mobileNumber: mobileNumber,
            message: message,
          },
        };
      }

      notificationLogger.info('🚀 MSG91 sendCustomMessage - Starting with mobile:', {
        data: mobileNumber,
        event: 'debug_log',
      });

      // Validate and format phone number for MSG91
      const formattedMobile = this.validateAndFormatPhoneNumber(mobileNumber);
      notificationLogger.info('📞 MSG91 sendCustomMessage - Formatted mobile:', {
        data: formattedMobile,
        event: 'debug_log',
      });

      // Send full +91 number to MSG91 API
      const mobile = formattedMobile; // Keep the +91 prefix
      notificationLogger.info('📤 MSG91 sendCustomMessage - Sending to API with mobile:', {
        data: mobile,
        event: 'debug_log',
      });

      const payload = {
        sender: Config.MSG91_SENDER_ID,
        route: '4',
        country: '91',
        sms: [
          {
            message: message,
            to: [mobile],
          },
        ],
      };

      const response = await fetch(`${this.baseUrl}/sms/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          authkey: Config.MSG91_AUTH_KEY,
        },
        body: JSON.stringify(payload),
      });

      let result: any;
      let raw: string = '';

      try {
        raw = await response.text(); // always safe
        result = JSON.parse(raw);
      } catch {
        result = { raw: raw || 'unknown' }; // fallback if not JSON
      }

      if (!response.ok) {
        notificationLogger.error('MSG91 Custom SMS Error:', { event: 'debug_error' });
        return {
          success: false,
          message: 'Failed to send SMS',
          data: result,
        };
      }

      return {
        success: true,
        message: 'SMS sent successfully',
        data: result,
      };
    } catch (error) {
      notificationLogger.error('Custom SMS Service Error:', { event: 'debug_error' });
      return {
        success: false,
        message: 'SMS service unavailable',
      };
    }
  }

  /**
   * Verify delivery status of sent SMS
   */
  async getDeliveryStatus(requestId: string): Promise<SmsResponse> {
    try {
      const response = await fetch(
        `${this.baseUrl}/report/${requestId}?authkey=${Config.MSG91_AUTH_KEY}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: 'Failed to get delivery status',
          data: result,
        };
      }

      return {
        success: true,
        message: 'Delivery status retrieved',
        data: result,
      };
    } catch (error) {
      notificationLogger.error('Delivery Status Error:', { event: 'debug_error' });
      return {
        success: false,
        message: 'Status service unavailable',
      };
    }
  }

  /**
   * Get all available SMS templates from database
   */
  async getSmsTemplates(): Promise<{
    success: boolean;
    data?: any[];
    error?: string;
  }> {
    try {
      const templates = await prisma.notificationTemplate.findMany({
        where: {
          type: NotificationType.SMS,
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          category: true,
          content: true,
          variables: true,
          version: true,
          createdAt: true,
        },
        orderBy: { name: 'asc' },
      });

      return {
        success: true,
        data: templates,
      };
    } catch (error) {
      this.logger.error('Error fetching SMS templates:', error);
      return {
        success: false,
        error: 'Failed to fetch SMS templates',
      };
    }
  }

  /**
   * Test SMS template with sample variables
   */
  async testSmsTemplate(
    templateName: string,
    mobileNumber: string,
    testVariables: Record<string, any>,
  ): Promise<SmsResponse> {
    try {
      notificationLogger.info('🧪 MSG91 testSmsTemplate - Testing template:', {
        data: templateName,
        event: 'debug_log',
      });

      // Fetch template to validate it exists
      const template = await prisma.notificationTemplate.findFirst({
        where: {
          name: templateName,
          type: NotificationType.SMS,
          isActive: true,
        },
      });

      if (!template) {
        return {
          success: false,
          message: `SMS template '${templateName}' not found or inactive`,
        };
      }

      // Process template to see what the message would look like
      const processedContent = this.processTemplate(template.content, testVariables);
      notificationLogger.info('🧪 MSG91 testSmsTemplate - Processed content:', {
        data: processedContent,
        event: 'debug_log',
      });

      // Send test SMS using the template
      return await this.sendSmsWithTemplate({
        templateName,
        mobileNumber,
        variables: testVariables,
      });
    } catch (error) {
      this.logger.error('SMS Template Test Error', error, {
        template: templateName,
        mobile: mobileNumber,
        service: 'MSG91',
      });
      return {
        success: false,
        message: 'SMS template test failed',
      };
    }
  }
}

// Export a singleton instance
export const smsService = new SmsService();
