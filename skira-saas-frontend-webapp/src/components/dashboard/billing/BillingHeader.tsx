import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BillingHeaderProps {
  loading: boolean;
  onRefresh: () => void;
}

export function BillingHeader({ loading, onRefresh }: BillingHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      
      <Button variant="outline" onClick={onRefresh} disabled={loading}>
        <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
        Refresh
      </Button>
    </div>
  );
}
