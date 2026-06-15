import { Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface OrganizationNotFoundProps {
  onRefresh: () => void;
}

export function OrganizationNotFound({ onRefresh }: OrganizationNotFoundProps) {
  return (
    <Card>
      <CardContent className="text-center py-12">
        <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
          <Users className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2">No Organization Found</h3>
        <p className="text-muted-foreground mb-4">
          You don't have access to any organization. Please contact your administrator.
        </p>
        <Button onClick={onRefresh} variant="outline">
          Refresh
        </Button>
      </CardContent>
    </Card>
  );
}
