/**
 * @fileoverview SMS Template Usage Examples
 * @description Examples and documentation for using the SMS template management system
 * @author Skira Team
 */

import { SMSTemplateService } from '../src/services/sms-template.service';

// Initialize the SMS template service
const smsTemplateService = new SMSTemplateService();

/**
 * Example 1: Send OTP using default template
 * 
 * This is the most common use case for sending OTP messages
 */
async function sendOTPExample() {
  try {
    const result = await smsTemplateService.sendOTPMessage(
      '+919876543210',    // Mobile number
      '123456',           // OTP code
      'org_123'           // Organization ID (optional)
    );

    console.log('OTP sent:', result);
    /*
    Output:
    {
      success: true,
      messageId: "msg_xxx",
      message: "OTP sent successfully",
      deliveryStatus: "SENT",
      timestamp: "2024-01-15T10:30:00.000Z"
    }
    */
  } catch (error) {
    console.error('Error sending OTP:', error);
  }
}

/**
 * Example 2: Send SMS using custom template
 * 
 * Use a specific template with variable replacement
 */
async function sendCustomTemplateExample() {
  try {
    const result = await smsTemplateService.sendTemplateMessage({
      templateName: 'Welcome Message',
      mobile: '+919876543210',
      variables: [
        { key: 'var1', value: 'John Doe', type: 'string' },
        { key: 'var2', value: 'Connect Platform', type: 'string' }
      ],
      organizationId: 'org_123',
      teamId: 'team_456',
      userId: 'user_789'
    });

    console.log('Custom template sent:', result);
  } catch (error) {
    console.error('Error sending custom template:', error);
  }
}

/**
 * Example 3: Create a new SMS template
 * 
 * Create templates for reuse across your application
 */
async function createTemplateExample() {
  try {
    const template = await smsTemplateService.createTemplate(
      'Password Reset',                                    // Template name
      'Your password reset code is ##code##. Valid for ##minutes## minutes.', // Content
      ['code', 'minutes'],                                // Variables
      '66fbafe9d6fc055a25456d42',                        // MSG91 template ID
      'org_123',                                          // Organization ID
      'team_456',                                         // Team ID
      'user_789'                                          // Created by user ID
    );

    console.log('Template created:', template);
    /*
    Output:
    {
      id: "tpl_xxx",
      name: "Password Reset",
      content: "Your password reset code is ##code##. Valid for ##minutes## minutes.",
      variables: ["code", "minutes"],
      msg91TemplateId: "66fbafe9d6fc055a25456d42",
      isActive: true,
      category: "AUTH"
    }
    */
  } catch (error) {
    console.error('Error creating template:', error);
  }
}

/**
 * Example 4: List available templates
 * 
 * Get all templates for an organization or team
 */
async function listTemplatesExample() {
  try {
    const templates = await smsTemplateService.listTemplates(
      'org_123',    // Organization ID (optional)
      'team_456'    // Team ID (optional)
    );

    console.log('Available templates:', templates);
    /*
    Output:
    [
      {
        id: "default",
        name: "OTP Login Template",
        content: "Your OTP for logging into Connect is ##var1##. Use this code to access your account securely.",
        variables: ["var1"],
        msg91TemplateId: "66fbafe9d6fc055a25456d42",
        isActive: true,
        category: "authentication"
      },
      // ... other templates
    ]
    */
  } catch (error) {
    console.error('Error listing templates:', error);
  }
}

/**
 * Example 5: Update an existing template
 * 
 * Modify template content, variables, or status
 */
async function updateTemplateExample() {
  try {
    const updatedTemplate = await smsTemplateService.updateTemplate(
      'tpl_xxx',  // Template ID
      {
        content: 'Updated: Your password reset code is ##code##. Valid for ##minutes## minutes only.',
        variables: ['code', 'minutes'],
        isActive: true
      }
    );

    console.log('Template updated:', updatedTemplate);
  } catch (error) {
    console.error('Error updating template:', error);
  }
}

/**
 * Example 6: Get template statistics
 * 
 * View delivery and performance statistics for a template
 */
async function getTemplateStatsExample() {
  try {
    const stats = await smsTemplateService.getTemplateStats(
      'tpl_xxx',  // Template ID
      30          // Days (optional, defaults to 30)
    );

    console.log('Template statistics:', stats);
    /*
    Output:
    {
      templateId: "tpl_xxx",
      period: "30 days",
      statistics: {
        total: 1250,
        sent: 1200,
        failed: 50,
        successRate: "96.00%"
      }
    }
    */
  } catch (error) {
    console.error('Error getting template stats:', error);
  }
}

/**
 * Example 7: Using with Express.js API
 * 
 * Integration with your Express routes
 * 
 * @example
 * // In your Express route handler:
 * app.post('/api/send-otp', async (req, res) => {
 *   const { mobile, otpCode } = req.body;
 *   
 *   const result = await smsTemplateService.sendOTPMessage(mobile, otpCode);
 *   
 *   if (result.success) {
 *     res.json({ success: true, message: 'OTP sent successfully' });
 *   } else {
 *     res.status(400).json({ success: false, error: result.message });
 *   }
 * });
 * 
 * app.post('/api/send-custom-sms', async (req, res) => {
 *   const { templateName, mobile, variables } = req.body;
 *   
 *   const result = await smsTemplateService.sendTemplateMessage({
 *     templateName,
 *     mobile,
 *     variables,
 *     userId: req.user.id
 *   });
 *   
 *   res.json(result);
 * });
 */
function expressIntegrationExample() {
  // This function serves as documentation for Express.js integration
  console.log('Check the JSDoc comments above for Express.js integration examples');
}

/**
 * Example Template Configurations
 */
const exampleTemplates = {
  // OTP Template (Default)
  otpTemplate: {
    name: 'OTP Login Template',
    content: 'Your OTP for logging into Connect is ##var1##. Use this code to access your account securely.',
    variables: ['var1'],
    msg91TemplateId: '66fbafe9d6fc055a25456d42'
  },

  // Welcome Template
  welcomeTemplate: {
    name: 'Welcome Message',
    content: 'Welcome to ##platform##, ##name##! Your account has been successfully created.',
    variables: ['platform', 'name'],
    msg91TemplateId: 'your_welcome_template_id'
  },

  // Password Reset Template
  passwordResetTemplate: {
    name: 'Password Reset',
    content: 'Your password reset code is ##code##. This code expires in ##minutes## minutes.',
    variables: ['code', 'minutes'],
    msg91TemplateId: 'your_password_reset_template_id'
  },

  // Order Confirmation Template
  orderConfirmationTemplate: {
    name: 'Order Confirmation',
    content: 'Hi ##name##! Your order ##orderId## has been confirmed. Total: Rs.##amount##. Delivery by ##date##.',
    variables: ['name', 'orderId', 'amount', 'date'],
    msg91TemplateId: 'your_order_template_id'
  },

  // Appointment Reminder Template
  appointmentTemplate: {
    name: 'Appointment Reminder',
    content: 'Hi ##name##! Reminder: You have an appointment on ##date## at ##time##. Location: ##location##.',
    variables: ['name', 'date', 'time', 'location'],
    msg91TemplateId: 'your_appointment_template_id'
  }
};

/**
 * API Endpoints Available:
 * 
 * POST /api/sms-templates/send
 * - Send SMS using template
 * 
 * POST /api/sms-templates/send-otp
 * - Send OTP using default template
 * 
 * GET /api/sms-templates
 * - List all SMS templates
 * 
 * POST /api/sms-templates
 * - Create new SMS template
 * 
 * PUT /api/sms-templates/:templateId
 * - Update existing SMS template
 * 
 * DELETE /api/sms-templates/:templateId
 * - Delete SMS template (soft delete)
 * 
 * GET /api/sms-templates/:templateId/stats
 * - Get template usage statistics
 */

export {
  sendOTPExample,
  sendCustomTemplateExample,
  createTemplateExample,
  listTemplatesExample,
  updateTemplateExample,
  getTemplateStatsExample,
  expressIntegrationExample,
  exampleTemplates
};
