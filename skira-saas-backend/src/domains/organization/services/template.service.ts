import { readFileSync } from 'fs';
import { join } from 'path';

export interface TemplateVariables {
  [key: string]: string | number | boolean;
}

export class TemplateService {
  private templatesPath: string;

  constructor() {
    this.templatesPath = join(__dirname, '../templates');
  }

  /**
   * Render a template with variables
   */
  renderTemplate(templateName: string, variables: TemplateVariables): string {
    try {
      const templatePath = join(this.templatesPath, templateName);
      let template = readFileSync(templatePath, 'utf-8');

      // Replace template variables
      Object.entries(variables).forEach(([key, value]) => {
        const placeholder = `{{${key.toUpperCase()}}}`;
        template = template.replace(new RegExp(placeholder, 'g'), String(value));
      });

      return template;
    } catch (error) {
      throw new Error(
        `Failed to render template ${templateName}: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * Render invitation acceptance page
   */
  renderInvitationAcceptancePage(variables: {
    organizationName: string;
    inviterName: string;
    invitationEmail: string;
    invitationRole: string;
    expiresAt: string;
    invitationToken: string;
  }): string {
    return this.renderTemplate('invitation-acceptance.html', {
      ORGANIZATION_NAME: variables.organizationName,
      INVITER_NAME: variables.inviterName,
      INVITATION_EMAIL: variables.invitationEmail,
      INVITATION_ROLE: variables.invitationRole,
      EXPIRES_AT: variables.expiresAt,
      INVITATION_TOKEN: variables.invitationToken,
    });
  }
}

export const templateService = new TemplateService();
