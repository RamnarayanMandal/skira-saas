-- Add Workflow Management Tables
-- This migration adds the necessary tables for enterprise workflow automation

-- Workflow table for automation workflows
CREATE TABLE workflows (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    organization_id TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
    trigger_type TEXT NOT NULL CHECK (trigger_type IN ('EVENT', 'SCHEDULE', 'WEBHOOK', 'MANUAL')),
    trigger_config JSONB DEFAULT '{}',
    actions JSONB NOT NULL DEFAULT '[]',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
);

-- Workflow executions for tracking automation runs
CREATE TABLE workflow_executions (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    workflow_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'RUNNING' CHECK (status IN ('SUCCESS', 'FAILED', 'RUNNING')),
    input_data JSONB DEFAULT '{}',
    output_data JSONB DEFAULT '{}',
    error_message TEXT,
    started_at TIMESTAMP NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMP,
    duration_ms INTEGER,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE
);

-- Analytics events for real-time tracking
CREATE TABLE analytics_events (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    organization_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    event_data JSONB DEFAULT '{}',
    user_id TEXT,
    api_key_id TEXT,
    ip_address TEXT,
    user_agent TEXT,
    timestamp TIMESTAMP NOT NULL DEFAULT NOW(),
    FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (api_key_id) REFERENCES api_keys(id) ON DELETE SET NULL
);

-- Create indexes for performance
CREATE INDEX idx_workflows_organization_id ON workflows(organization_id);
CREATE INDEX idx_workflows_status ON workflows(status);
CREATE INDEX idx_workflows_trigger_type ON workflows(trigger_type);
CREATE INDEX idx_workflows_created_at ON workflows(created_at);

CREATE INDEX idx_workflow_executions_workflow_id ON workflow_executions(workflow_id);
CREATE INDEX idx_workflow_executions_status ON workflow_executions(status);
CREATE INDEX idx_workflow_executions_started_at ON workflow_executions(started_at);
CREATE INDEX idx_workflow_executions_completed_at ON workflow_executions(completed_at);

CREATE INDEX idx_analytics_events_organization_id ON analytics_events(organization_id);
CREATE INDEX idx_analytics_events_event_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_events_timestamp ON analytics_events(timestamp);
CREATE INDEX idx_analytics_events_user_id ON analytics_events(user_id);
CREATE INDEX idx_analytics_events_api_key_id ON analytics_events(api_key_id);

-- Update the Prisma schema file to include these models
-- Note: This would need to be added to schema.prisma:

/*
model Workflow {
  id               String    @id @default(cuid())
  organizationId   String    @map("organization_id")
  name             String
  description      String?
  status           WorkflowStatus @default(ACTIVE)
  triggerType      WorkflowTriggerType @map("trigger_type")
  triggerConfig    Json      @default("{}") @map("trigger_config")
  actions          Json      @default("[]")
  metadata         Json      @default("{}")
  createdAt        DateTime  @default(now()) @map("created_at")
  updatedAt        DateTime  @updatedAt @map("updated_at")
  
  // Relations
  organization     Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  executions       WorkflowExecution[]
  
  @@index([organizationId])
  @@index([status])
  @@index([triggerType])
  @@map("workflows")
}

model WorkflowExecution {
  id            String    @id @default(cuid())
  workflowId    String    @map("workflow_id")
  status        WorkflowExecutionStatus @default(RUNNING)
  inputData     Json      @default("{}") @map("input_data")
  outputData    Json      @default("{}") @map("output_data")
  errorMessage  String?   @map("error_message")
  startedAt     DateTime  @default(now()) @map("started_at")
  completedAt   DateTime? @map("completed_at")
  durationMs    Int?      @map("duration_ms")
  createdAt     DateTime  @default(now()) @map("created_at")
  
  // Relations
  workflow      Workflow  @relation(fields: [workflowId], references: [id], onDelete: Cascade)
  
  @@index([workflowId])
  @@index([status])
  @@index([startedAt])
  @@map("workflow_executions")
}

model AnalyticsEvent {
  id             String    @id @default(cuid())
  organizationId String    @map("organization_id")
  eventType      String    @map("event_type")
  eventData      Json      @default("{}") @map("event_data")
  userId         String?   @map("user_id")
  apiKeyId       String?   @map("api_key_id")
  ipAddress      String?   @map("ip_address")
  userAgent      String?   @map("user_agent")
  timestamp      DateTime  @default(now())
  
  // Relations
  organization   Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  user           User?     @relation(fields: [userId], references: [id], onDelete: SetNull)
  apiKey         ApiKey?   @relation(fields: [apiKeyId], references: [id], onDelete: SetNull)
  
  @@index([organizationId])
  @@index([eventType])
  @@index([timestamp])
  @@map("analytics_events")
}

enum WorkflowStatus {
  ACTIVE
  INACTIVE
}

enum WorkflowTriggerType {
  EVENT
  SCHEDULE
  WEBHOOK
  MANUAL
}

enum WorkflowExecutionStatus {
  SUCCESS
  FAILED
  RUNNING
}
*/
