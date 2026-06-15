/**
 * API Key Management Table
 * Main component that orchestrates API key management using separate components
 */

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import {
  getApiKeys,
  createApiKey,
  revokeApiKey,
  deleteApiKey,
  type ApiKey,
  regenerateApiKey,
} from '@/services/apiKeyService';
import { ApiKeySearchBar } from './api-keys/ApiKeySearchBar';
import { ApiKeyPagination } from './api-keys/ApiKeyPagination';
import { ApiKeyTable as ApiKeyTableComponent } from './api-keys/ApiKeyTable';
import { CreateApiKeyDialog } from './api-keys/CreateApiKeyDialog';
import { DeleteApiKeyDialog } from './actions/DeleteApiKeyDialog';

interface ApiKeyTableProps {
  environmentFilter?: string;
  statusFilter?: string;
}

export function ApiKeyTable({
  environmentFilter = 'all',
  statusFilter = 'all',
}: Readonly<ApiKeyTableProps>) {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);

  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [keyToDelete, setKeyToDelete] = useState<ApiKey | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage] = useState(10);

  const { user } = useAuthStore.getState();

  const organizationId = user?.organizationId;

  // Search state
  const [localSearchQuery, setLocalSearchQuery] = useState('');

  // Load API keys on component mount
  const loadApiKeys = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getApiKeys({
        page: currentPage,
        limit: itemsPerPage,
        environment: environmentFilter !== 'all' ? environmentFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        ...(organizationId && { organizationId }),
      });

      if (response.success && response.data) {
        const apiKeysResponse = response.data as { apiKeys: ApiKey[] } & {
          total?: number;
          totalPages?: number;
          page?: number;
          limit?: number;
        };

        const apiKeysData = apiKeysResponse.apiKeys || response.data;
        if (Array.isArray(apiKeysData)) {
          setKeys(apiKeysData as ApiKey[]);
          if (apiKeysResponse.total) {
            setTotalItems(apiKeysResponse.total);
            setTotalPages(
              apiKeysResponse.totalPages || Math.ceil(apiKeysResponse.total / itemsPerPage)
            );
          }
        } else {
          toast.error('Invalid API response format');
        }
      } else {
        toast.error('Failed to load API keys');
      }
    } catch (error) {
      console.error('Error loading API keys:', error);
      toast.error('Error loading API keys');
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, environmentFilter, statusFilter, organizationId]);

  useEffect(() => {
    loadApiKeys();
  }, [loadApiKeys]);

  const handleCopy = (text: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        toast.success('API key copied to clipboard!');
      })
      .catch(() => {
        toast.error('Failed to copy API key');
      });
  };

  const handleRevoke = async (id: string, reason: string) => {
    try {
      const response = await revokeApiKey(id, reason);
      if (response.success) {
        setKeys(keys.map(key => (key.id === id ? { ...key, status: 'REVOKED' as const } : key)));
        toast.success('API key revoked successfully!');
      } else {
        toast.error('Failed to revoke API key');
      }
    } catch (error) {
      console.error('Failed to revoke API key:', error);
      toast.error('Failed to revoke API key');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setDeleteLoading(id);
      const response = await deleteApiKey(id);
      if (response.success) {
        setKeys(keys.filter(key => key.id !== id));
        toast.success('API key deleted successfully!');
      } else {
        toast.error('Failed to delete API key');
      }
    } catch (error) {
      console.error('Failed to delete API key:', error);
      toast.error('Failed to delete API key');
    } finally {
      setDeleteLoading(null);
    }
  };

  const handleCreateApiKey = async (data: {
    name?: string;
    environment: ApiKey['environment'];
    permissions: string[];
    expiresAt?: string;
    rateLimit?: {
      requests: number;
      window: number;
    };
    ipWhitelist?: string[];
    projectId?: string;
  }) => {
    try {
      setFormLoading(true);

      const response = await createApiKey({
        name: data.name || `API Key ${Date.now()}`,
        environment: data.environment,
        permissions: data.permissions.length > 0 ? data.permissions : ['READ', 'WRITE'],
        expiresAt: data.expiresAt || undefined,
        rateLimit: data.rateLimit,
        ipWhitelist: data.ipWhitelist,
        projectId: data.projectId,
        ...(organizationId && { organizationId }),
      });

      if (response.success && response.data) {
        const newKey = response.data as ApiKey;
        setKeys([...keys, newKey]);
        setShowCreateDialog(false);
        toast.success('API Key created successfully!');
      } else {
        toast.error('Failed to create API key');
      }
    } catch (error) {
      console.error('Failed to create API key:', error);
      toast.error('Failed to create API key');
    } finally {
      setFormLoading(false);
    }
  };

  // Filter keys based on search query
  const filteredKeys = keys.filter(
    key =>
      (key.name?.toLowerCase() || '').includes(localSearchQuery.toLowerCase()) ||
      (key.keyPrefix?.toLowerCase() || '').includes(localSearchQuery.toLowerCase()) ||
      (key.environment?.toLowerCase() || '').includes(localSearchQuery.toLowerCase()) ||
      (key.status?.toLowerCase() || '').includes(localSearchQuery.toLowerCase())
  );

  // Pagination logic
  const startItem = totalItems > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0;
  const endItem = totalItems > 0 ? Math.min(currentPage * itemsPerPage, totalItems) : 0;

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleRegenerate = async (id: string) => {
    try {
      const response = await regenerateApiKey(id);
      if (response.success && response.data) {
        setKeys(
          keys.map(key =>
            key.id === id && typeof response.data === 'object' && response.data !== null
              ? { ...key, ...(response.data as object) }
              : key
          )
        );
        toast.success('API key regenerated successfully!');
      } else {
        toast.error('Failed to regenerate API key');
      }
    } catch (error) {
      console.error('Failed to regenerate API key:', error);
      toast.error('Failed to regenerate API key');
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Content */}
      <Card className="shadow-xl">
        <CardContent className="p-6">
          {/* Search and Create Section */}
          <ApiKeySearchBar
            searchQuery={localSearchQuery}
            onSearchChange={setLocalSearchQuery}
            onCreateClick={() => setShowCreateDialog(true)}
          />

          {/* API Key Table */}
          <ApiKeyTableComponent
            keys={filteredKeys}
            loading={loading}
            onCopyKey={handleCopy}
            onRevokeKey={handleRevoke}
            onDeleteKey={handleDelete}
            onRegenerateKey={handleRegenerate}
          />

          {/* Results Summary */}
          <ApiKeyPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            startItem={startItem}
            endItem={endItem}
            onPageChange={handlePageChange}
          />
        </CardContent>
      </Card>

      {/* Create API Key Dialog */}
      <CreateApiKeyDialog
        isOpen={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onSubmit={handleCreateApiKey}
        loading={formLoading}
      />

      {/* Delete Key Confirmation Dialog */}
      <DeleteApiKeyDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={async () => {
          if (keyToDelete) {
            await handleDelete(keyToDelete.id);
            setShowDeleteDialog(false);
            setKeyToDelete(null);
          }
        }}
        loading={deleteLoading !== null}
        apiKeyName={keyToDelete?.name}
        apiKeyPrefix={keyToDelete?.keyPrefix}
        actionType="delete"
      />
    </div>
  );
}
