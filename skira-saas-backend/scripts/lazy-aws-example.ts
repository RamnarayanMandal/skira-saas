// Example: Lazy load AWS SDK for better bundle size
import { systemLogger } from '../lib/logger';

class LazyAWSSecretsManager {
  private client: any = null;

  async getSecret(secretName: string): Promise<string> {
    if (!this.client) {
      systemLogger.debug('Initializing AWS Secrets Manager client', {
        event: 'aws_client_init'
      });

      // Lazy import - only loaded when needed
      const { SecretsManagerClient, GetSecretValueCommand } = await import('@aws-sdk/client-secrets-manager');

      this.client = new SecretsManagerClient({
        region: process.env.AWS_REGION || 'us-east-1'
      });

      this.GetSecretValueCommand = GetSecretValueCommand;
    }

    // Use the client...
    return 'secret-value';
  }
}

export const lazySecretsManager = new LazyAWSSecretsManager();
