/**
 * API Reference Documentation
 * Interactive documentation for all available API endpoints
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Copy, Code, BookOpen, Zap, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

// A reusable component for displaying code with a copy button
function CodeBlock({ code, language }: { readonly code: string; readonly language: string }) {
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    toast.success(`Copied ${language} snippet to clipboard!`);
  };

  return (
    <div className="relative mt-2 rounded-md bg-secondary p-4 font-mono text-sm">
      <pre className="overflow-x-auto">
        <code>{code}</code>
      </pre>
      <Button variant="ghost" size="icon" className="absolute right-2 top-2" onClick={handleCopy}>
        <Copy className="h-4 w-4" />
      </Button>
    </div>
  );
}

const apiEndpoints = [
  {
    method: 'GET',
    path: '/api/v1/users',
    description: 'Retrieve user information',
    parameters: [
      { name: 'id', type: 'string', required: true, description: 'User ID' },
      { name: 'include', type: 'string', required: false, description: 'Related data to include' },
    ],
    response: `{
  "id": "user_123",
  "name": "John Doe",
  "email": "john@example.com",
  "created_at": "2024-01-15T10:00:00Z"
}`,
  },
  {
    method: 'POST',
    path: '/api/v1/orders',
    description: 'Create a new order',
    parameters: [
      { name: 'items', type: 'array', required: true, description: 'Order items' },
      { name: 'customer_id', type: 'string', required: true, description: 'Customer ID' },
      { name: 'shipping_address', type: 'object', required: true, description: 'Shipping address' },
    ],
    response: `{
  "id": "order_456",
  "status": "pending",
  "total": 99.99,
  "created_at": "2024-01-15T10:00:00Z"
}`,
  },
  {
    method: 'PUT',
    path: '/api/v1/webhooks/{id}',
    description: 'Update webhook configuration',
    parameters: [
      { name: 'id', type: 'string', required: true, description: 'Webhook ID' },
      { name: 'url', type: 'string', required: true, description: 'Endpoint URL' },
      { name: 'events', type: 'array', required: true, description: 'Event types to subscribe' },
    ],
    response: `{
  "id": "webhook_789",
  "url": "https://api.example.com/webhook",
  "events": ["payment.completed", "order.shipped"],
  "status": "active"
}`,
  },
];

const codeExamples = {
  curl: `curl -X GET "https://api.skira.com/v1/users/user_123" \\
  -H "Authorization: Bearer sk_live_your_api_key" \\
  -H "Content-Type: application/json"`,

  javascript: `const response = await fetch('https://api.skira.com/v1/users/user_123', {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer sk_live_your_api_key',
    'Content-Type': 'application/json'
  }
});

const data = await response.json();
console.log(data);`,

  python: `import requests

headers = {
    'Authorization': 'Bearer sk_live_your_api_key',
    'Content-Type': 'application/json'
}

response = requests.get('https://api.skira.com/v1/users/user_123', headers=headers)
data = response.json()
print(data)`,

  node: `const axios = require('axios');

const config = {
  method: 'get',
  url: 'https://api.skira.com/v1/users/user_123',
  headers: {
    'Authorization': 'Bearer sk_live_your_api_key',
    'Content-Type': 'application/json'
  }
};

axios(config)
  .then(response => console.log(response.data))
  .catch(error => console.log(error));`,
};

export function ApiReference() {
  const [selectedEndpoint, setSelectedEndpoint] = useState(0);

  const getMethodColor = (method: string) => {
    switch (method) {
      case 'GET':
        return 'bg-green-100 text-green-800';
      case 'POST':
        return 'bg-blue-100 text-blue-800';
      case 'PUT':
        return 'bg-orange-100 text-orange-800';
      case 'DELETE':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-muted text-foreground';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <BookOpen className="h-8 w-8" />
            API Reference
          </h2>
          <p className="text-muted-foreground">
            Complete documentation for all available API endpoints and examples
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="flex items-center gap-1">
            <Zap className="h-3 w-3" />
            v1.0.0
          </Badge>
          <Badge variant="outline" className="flex items-center gap-1">
            <ShieldCheck className="h-3 w-3" />
            REST API
          </Badge>
        </div>
      </div>

      {/* Quick Start Guide */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="h-5 w-5" />
            Quick Start
          </CardTitle>
          <CardDescription>Get started with the Skira API in minutes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">1. Get your API key</h4>
              <p className="text-sm text-muted-foreground mb-2">
                Create an API key from your dashboard to authenticate requests.
              </p>
              <div className="bg-secondary p-3 rounded-md font-mono text-sm">
                Authorization: Bearer sk_live_your_api_key_here
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-2">2. Base URL</h4>
              <p className="text-sm text-muted-foreground mb-2">
                All API requests should be made to the following base URL:
              </p>
              <div className="bg-secondary p-3 rounded-md font-mono text-sm">
                https://api.skira.com/v1
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-2">3. Rate Limits</h4>
              <p className="text-sm text-muted-foreground">
                Free tier: 1,000 requests/month • Pro tier: 10,000 requests/month • Enterprise:
                Unlimited
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* API Endpoints */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Endpoints List */}
        <Card>
          <CardHeader>
            <CardTitle>Available Endpoints</CardTitle>
            <CardDescription>Click on any endpoint to view detailed documentation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {apiEndpoints.map(endpoint => (
                <button
                  key={`${endpoint.method}-${endpoint.path}`}
                  className={`w-full text-left p-3 border rounded-lg cursor-pointer transition-colors ${
                    selectedEndpoint === apiEndpoints.indexOf(endpoint)
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => setSelectedEndpoint(apiEndpoints.indexOf(endpoint))}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedEndpoint(apiEndpoints.indexOf(endpoint));
                    }
                  }}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Badge className={getMethodColor(endpoint.method)}>{endpoint.method}</Badge>
                    <code className="text-sm font-mono">{endpoint.path}</code>
                  </div>
                  <p className="text-sm text-muted-foreground">{endpoint.description}</p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Endpoint Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Badge className={getMethodColor(apiEndpoints[selectedEndpoint].method)}>
                {apiEndpoints[selectedEndpoint].method}
              </Badge>
              <code className="text-sm font-mono">{apiEndpoints[selectedEndpoint].path}</code>
            </CardTitle>
            <CardDescription>{apiEndpoints[selectedEndpoint].description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Parameters</h4>
                <div className="space-y-2">
                  {apiEndpoints[selectedEndpoint].parameters.map(param => (
                    <div
                      key={`${param.name}-${param.type}`}
                      className="flex items-center justify-between p-2 bg-secondary/50 rounded"
                    >
                      <div>
                        <code className="text-sm font-mono">{param.name}</code>
                        <span className="text-xs text-muted-foreground ml-2">{param.type}</span>
                        {param.required && (
                          <Badge variant="destructive" className="ml-2 text-xs">
                            required
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{param.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Response Example</h4>
                <CodeBlock code={apiEndpoints[selectedEndpoint].response} language="json" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Code Examples */}
      <Card>
        <CardHeader>
          <CardTitle>Code Examples</CardTitle>
          <CardDescription>
            Ready-to-use code snippets in popular programming languages
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="curl" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="curl">cURL</TabsTrigger>
              <TabsTrigger value="javascript">JavaScript</TabsTrigger>
              <TabsTrigger value="python">Python</TabsTrigger>
              <TabsTrigger value="node">Node.js</TabsTrigger>
            </TabsList>

            <TabsContent value="curl">
              <CodeBlock code={codeExamples.curl} language="bash" />
            </TabsContent>

            <TabsContent value="javascript">
              <CodeBlock code={codeExamples.javascript} language="javascript" />
            </TabsContent>

            <TabsContent value="python">
              <CodeBlock code={codeExamples.python} language="python" />
            </TabsContent>

            <TabsContent value="node">
              <CodeBlock code={codeExamples.node} language="javascript" />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Error Codes */}
      <Card>
        <CardHeader>
          <CardTitle>Error Codes</CardTitle>
          <CardDescription>Common HTTP status codes and their meanings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            {[
              { code: '200', status: 'OK', description: 'Request succeeded' },
              { code: '201', status: 'Created', description: 'Resource created successfully' },
              { code: '400', status: 'Bad Request', description: 'Invalid request parameters' },
              { code: '401', status: 'Unauthorized', description: 'Invalid or missing API key' },
              { code: '403', status: 'Forbidden', description: 'Access denied to resource' },
              { code: '404', status: 'Not Found', description: 'Resource not found' },
              { code: '429', status: 'Rate Limited', description: 'Too many requests' },
              { code: '500', status: 'Server Error', description: 'Internal server error' },
            ].map(error => (
              <div key={error.code} className="flex items-center gap-3 p-3 border rounded-lg">
                <Badge variant={error.code.startsWith('2') ? 'default' : 'destructive'}>
                  {error.code}
                </Badge>
                <div>
                  <div className="font-medium">{error.status}</div>
                  <div className="text-sm text-muted-foreground">{error.description}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
