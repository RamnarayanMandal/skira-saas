import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function OrganizationSettings() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Organization Settings</CardTitle>
        <CardDescription>
          Manage your organization preferences and configuration
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">
          Organization settings configuration will be implemented here.
        </p>
      </CardContent>
    </Card>
  );
}
