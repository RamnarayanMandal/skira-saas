/**
 * Test Page for Theme System and Debug Components
 */

import { SubscriptionCancelTest } from '@/components/debug/SubscriptionCancelTest';

export function TestPage() {
  return (
    <div className="min-h-screen bg-background text-foreground p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Test Page</h1>
          <p className="text-muted-foreground">Testing components and debugging tools</p>
        </div>

        <div className="p-6 border border-border rounded-lg bg-card">
          <h2 className="text-xl font-semibold mb-4">Basic Test</h2>
          <p>If you can see this, the basic theme system is working!</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-primary text-primary-foreground rounded">Primary</div>
          <div className="p-4 bg-secondary text-secondary-foreground rounded">Secondary</div>
          <div className="p-4 bg-muted text-muted-foreground rounded">Muted</div>
          <div className="p-4 bg-accent text-accent-foreground rounded">Accent</div>
        </div>

        {/* Debug Components */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">Debug Tools</h2>
          <SubscriptionCancelTest />
        </div>
      </div>
    </div>
  );
}
