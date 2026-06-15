/**
 * SMS Template Management Component
 * Simplified SMS template management matching actual service
 */

import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import {
  previewMessage,
  extractVariables,
  type SMSTemplate,
  type SMSTemplateStats,
  type CreateSMSTemplate,
  type UpdateSMSTemplate,
  type SMSSendRequest,
} from '@/services/smsTemplateService';

// Import React Query hooks
import {
  useSmsTemplates,
  useCreateSmsTemplate,
  useUpdateSmsTemplate,
  useDeleteSmsTemplate,
  useSendSms,
} from '@/hooks/useSmsTemplates';

// Import modular components
import { SmsTemplateOverview } from './sms/SmsTemplateOverview';
import { SmsTemplateTable } from './sms/SmsTemplateTable';
import { CreateSmsTemplateDialog } from './sms/CreateSmsTemplateDialog';
import { EditSmsTemplateDialog } from './sms/EditSmsTemplateDialog';
import { SmsPreviewDialog } from './sms/SmsPreviewDialog';
import { SmsSendDialog } from './sms/SmsSendDialog';
import { SmsStatsDialog } from './sms/SmsStatsDialog';

export function SmsTemplateManagement() {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [selectedStats, setSelectedStats] = useState<SMSTemplateStats | null>(null);

  // Dialog states
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [showSendDialog, setShowSendDialog] = useState(false);
  const [showStatsDialog, setShowStatsDialog] = useState(false);

  // Selected items
  const [selectedTemplate, setSelectedTemplate] = useState<SMSTemplate | null>(null);
  const [previewData, setPreviewData] = useState('');

  // Form data
  const [createForm, setCreateForm] = useState<CreateSMSTemplate>({
    name: '',
    content: '',
    variables: [],
    category: 'notification',
    msg91TemplateId: '',
  });

  const [editForm, setEditForm] = useState<UpdateSMSTemplate>({
    name: '',
    content: '',
    variables: [],
    category: 'notification',
  });

  const [sendForm, setSendForm] = useState<SMSSendRequest>({
    templateId: '',
    mobileNumber: '',
    variables: {},
  });

  // React Query hooks
  const { data: templatesData, isPending: loading, error } = useSmsTemplates(currentPage, pageSize);

  const createTemplateMutation = useCreateSmsTemplate();
  const updateTemplateMutation = useUpdateSmsTemplate();
  const deleteTemplateMutation = useDeleteSmsTemplate();
  const sendSmsMutation = useSendSms();

  // Extract data from query result
  const templates = templatesData?.data || [];
  const pagination = templatesData?.pagination || {
    page: currentPage,
    limit: pageSize,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false,
  };

  // Debug logging
  console.log('SMS Templates Debug:', {
    templatesData,
    templates,
    loading,
    error,
    currentPage,
    pageSize,
  });

  // Handle errors
  useEffect(() => {
    if (error) {
      toast.error('Failed to load SMS templates');
      console.error('Template data error:', error);
    }
  }, [error]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handleCreateTemplate = async (template: CreateSMSTemplate) => {
    try {
      await createTemplateMutation.mutateAsync(template);
      toast.success('SMS template created successfully');
      setShowCreateDialog(false);
      resetCreateForm();
    } catch (error) {
      toast.error('Failed to create SMS template');
      console.error('Create template error:', error);
    }
  };

  const handleUpdateTemplate = async (templateId: string, updates: UpdateSMSTemplate) => {
    try {
      await updateTemplateMutation.mutateAsync({ id: templateId, updates });
      toast.success('SMS template updated successfully');
      setShowEditDialog(false);
      resetEditForm();
    } catch (error) {
      toast.error('Failed to update SMS template');
      console.error('Update template error:', error);
    }
  };

  const handleDeleteTemplate = async (templateId: string) => {
    try {
      await deleteTemplateMutation.mutateAsync(templateId);
      toast.success('SMS template deleted successfully');
    } catch (error) {
      toast.error('Failed to delete SMS template');
      console.error('Delete template error:', error);
    }
  };

  const handlePreviewTemplate = (template: SMSTemplate) => {
    const variables = template.variables.reduce(
      (acc: Record<string, string>, variable: string) => {
        acc[variable] = `{${variable}}`;
        return acc;
      },
      {} as Record<string, string>
    );

    const preview = previewMessage(template.content, variables);
    setPreviewData(preview);
    setSelectedTemplate(template);
    setShowPreviewDialog(true);
  };

  const handleSendSms = async (request: SMSSendRequest) => {
    try {
      await sendSmsMutation.mutateAsync(request);
      toast.success('SMS sent successfully');
      setShowSendDialog(false);
      resetSendForm();
    } catch (error) {
      toast.error('Failed to send SMS');
      console.error('Send SMS error:', error);
    }
  };

  const handleViewStats = async (template: SMSTemplate) => {
    try {
      // For now, we'll use a mock stats since the API might not be ready
      const mockStats: SMSTemplateStats = {
        templateId: template.id,
        totalSent: template.usage?.totalSent || 0,
        delivered: Math.floor(
          (template.usage?.totalSent || 0) * (template.usage?.deliveryRate || 0.95)
        ),
        failed: Math.floor(
          (template.usage?.totalSent || 0) * (1 - (template.usage?.deliveryRate || 0.95))
        ),
        pending: 0,
        deliveryRate: template.usage?.deliveryRate || 0.95,
        averageDeliveryTime: 2.5,
        sentByDay: [],
        topCountries: [],
      };
      setSelectedStats(mockStats);
      setSelectedTemplate(template);
      setShowStatsDialog(true);
    } catch (error) {
      toast.error('Failed to load template stats');
      console.error('Stats error:', error);
    }
  };

  const openEditDialog = (template: SMSTemplate) => {
    setSelectedTemplate(template);
    setEditForm({
      name: template.name,
      content: template.content,
      variables: template.variables,
      category: template.category,
      msg91TemplateId: template.msg91TemplateId, // Add MSG91 template ID
    });
    setShowEditDialog(true);
  };

  const openSendDialog = (template: SMSTemplate) => {
    setSelectedTemplate(template);
    setSendForm({
      templateId: template.id,
      mobileNumber: '',
      variables: template.variables.reduce((acc: Record<string, string>, variable: string) => {
        acc[variable] = '';
        return acc;
      }, {}),
    });
    setShowSendDialog(true);
  };

  const resetCreateForm = () => {
    setCreateForm({
      name: '',
      content: '',
      variables: [],
      category: 'notification',
      msg91TemplateId: '', // Add MSG91 template ID field
    });
  };

  const resetEditForm = () => {
    setEditForm({
      name: '',
      content: '',
      variables: [],
      category: 'notification',
      msg91TemplateId: '', // Add MSG91 template ID field
    });
    setSelectedTemplate(null);
  };

  const resetSendForm = () => {
    setSendForm({
      templateId: '',
      mobileNumber: '',
      variables: {},
    });
  };

  const updateCreateContent = (content: string) => {
    const variables = extractVariables(content);
    setCreateForm(prev => ({
      ...prev,
      content,
      variables,
    }));
  };

  const updateEditContent = (content: string) => {
    const variables = extractVariables(content);
    setEditForm(prev => ({
      ...prev,
      content,
      variables,
    }));
  };

  const handleCreateFormChange = (
    field: keyof CreateSMSTemplate,
    value: string | boolean | string[]
  ) => {
    setCreateForm(prev => ({ ...prev, [field]: value }));
  };

  const handleEditFormChange = (
    field: keyof UpdateSMSTemplate,
    value: string | boolean | string[]
  ) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSendFormChange = (
    field: keyof SMSSendRequest,
    value: string | string[] | Record<string, string>
  ) => {
    setSendForm(prev => ({ ...prev, [field]: value }));
  };

  const handleVariableChange = (variable: string, value: string) => {
    setSendForm(prev => ({
      ...prev,
      variables: {
        ...prev.variables,
        [variable]: value,
      },
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading SMS templates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <Button
          onClick={() => setShowCreateDialog(true)}
          className="h-12 px-6 text-base font-medium bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 dark:from-purple-500 dark:to-indigo-500 dark:hover:from-purple-600 dark:hover:to-indigo-600 shadow-lg hover:shadow-xl transition-all duration-200"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Template
        </Button>
      </div>

      <SmsTemplateOverview templates={templates} />

      <SmsTemplateTable
        templates={templates}
        pagination={pagination}
        onPreview={handlePreviewTemplate}
        onSend={openSendDialog}
        onViewStats={handleViewStats}
        onEdit={openEditDialog}
        onDelete={handleDeleteTemplate}
        onPageChange={handlePageChange}
      />

      {/* Create Template Dialog */}
      <CreateSmsTemplateDialog
        isOpen={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onSubmit={handleCreateTemplate}
        loading={createTemplateMutation.isPending}
        formData={createForm}
        onFormChange={handleCreateFormChange}
        onContentChange={updateCreateContent}
      />

      {/* Edit Template Dialog */}
      <EditSmsTemplateDialog
        isOpen={showEditDialog}
        onClose={() => setShowEditDialog(false)}
        onSubmit={handleUpdateTemplate}
        loading={updateTemplateMutation.isPending}
        template={selectedTemplate}
        formData={editForm}
        onFormChange={handleEditFormChange}
        onContentChange={updateEditContent}
      />

      {/* Preview Dialog */}
      <SmsPreviewDialog
        isOpen={showPreviewDialog}
        onClose={() => setShowPreviewDialog(false)}
        template={selectedTemplate}
        previewData={previewData}
      />

      {/* Send SMS Dialog */}
      <SmsSendDialog
        isOpen={showSendDialog}
        onClose={() => setShowSendDialog(false)}
        onSubmit={handleSendSms}
        loading={sendSmsMutation.isPending}
        template={selectedTemplate}
        formData={sendForm}
        onFormChange={handleSendFormChange}
        onVariableChange={handleVariableChange}
      />

      {/* Stats Dialog */}
      <SmsStatsDialog
        isOpen={showStatsDialog}
        onClose={() => setShowStatsDialog(false)}
        template={selectedTemplate}
        stats={selectedStats}
      />
    </div>
  );
}
