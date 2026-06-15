#!/bin/bash

# AWS App Runner Deployment Script for Skira Backend
# Usage: ./deploy-apprunner.sh [service-name]

set -e

# Configuration
ECR_URI="891377146865.dkr.ecr.ap-south-1.amazonaws.com/skira/sass-webapp"
AWS_REGION="ap-south-1"
SERVICE_NAME="${1:-skira-sass-backend-v2}"
ACCESS_ROLE_ARN="arn:aws:iam::891377146865:role/service-role/AppRunnerECRAccessRole"

echo "=== AWS App Runner Deployment ==="
echo "Service Name: $SERVICE_NAME"
echo "ECR URI: $ECR_URI"
echo "Region: $AWS_REGION"
echo ""

# Function to wait for operation completion
wait_for_operation() {
    local service_arn=$1
    local operation_id=$2
    
    echo "Waiting for operation $operation_id to complete..."
    while true; do
        status=$(aws apprunner list-operations \
            --service-arn "$service_arn" \
            --region "$AWS_REGION" \
            --query "OperationSummaryList[?Id=='$operation_id'].Status" \
            --output text)
        
        if [ "$status" = "SUCCEEDED" ]; then
            echo "✓ Operation completed successfully"
            break
        elif [ "$status" = "FAILED" ]; then
            echo "✗ Operation failed"
            exit 1
        else
            echo "Status: $status - waiting..."
            sleep 10
        fi
    done
}

# Check if service already exists
echo "Checking if service already exists..."
existing_service=$(aws apprunner list-services \
    --region "$AWS_REGION" \
    --query "ServiceSummaryList[?ServiceName=='$SERVICE_NAME'].ServiceArn" \
    --output text)

if [ ! -z "$existing_service" ]; then
    echo "Service $SERVICE_NAME already exists: $existing_service"
    echo "Do you want to update it? (y/N)"
    read -r response
    if [[ "$response" =~ ^[Yy]$ ]]; then
        echo "Updating existing service..."
        operation_id=$(aws apprunner update-service \
            --service-arn "$existing_service" \
            --region "$AWS_REGION" \
            --source-configuration '{
                "ImageRepository": {
                    "ImageIdentifier": "'$ECR_URI':latest",
                    "ImageConfiguration": {
                        "Port": "8080",
                        "RuntimeEnvironmentVariables": {
                            "NODE_ENV": "production",
                            "PORT": "8080",
                            "BUN_ENV": "production"
                        }
                    },
                    "ImageRepositoryType": "ECR"
                },
                "AutoDeploymentsEnabled": true,
                "AuthenticationConfiguration": {
                    "AccessRoleArn": "'$ACCESS_ROLE_ARN'"
                }
            }' \
            --query 'OperationId' \
            --output text)
        
        wait_for_operation "$existing_service" "$operation_id"
        
        echo "✓ Service updated successfully!"
        echo "Service URL: $(aws apprunner describe-service --service-arn "$existing_service" --region "$AWS_REGION" --query 'Service.ServiceUrl' --output text)"
        exit 0
    else
        echo "Deployment cancelled."
        exit 0
    fi
fi

# Create new service
echo "Creating new App Runner service..."
result=$(aws apprunner create-service \
    --service-name "$SERVICE_NAME" \
    --region "$AWS_REGION" \
    --source-configuration '{
        "ImageRepository": {
            "ImageIdentifier": "'$ECR_URI':latest",
            "ImageConfiguration": {
                "Port": "8080",
                "RuntimeEnvironmentVariables": {
                    "NODE_ENV": "production",
                    "PORT": "8080",
                    "BUN_ENV": "production"
                }
            },
            "ImageRepositoryType": "ECR"
        },
        "AutoDeploymentsEnabled": true,
        "AuthenticationConfiguration": {
            "AccessRoleArn": "'$ACCESS_ROLE_ARN'"
        }
    }' \
    --instance-configuration '{
        "Cpu": "512",
        "Memory": "1024"
    }' \
    --health-check-configuration '{
        "Protocol": "HTTP",
        "Path": "/health",
        "Interval": 10,
        "Timeout": 5,
        "HealthyThreshold": 1,
        "UnhealthyThreshold": 5
    }' \
    --auto-scaling-configuration-arn "arn:aws:apprunner:$AWS_REGION:891377146865:autoscalingconfiguration/DefaultConfiguration/1/00000000000000000000000000000001")

service_arn=$(echo "$result" | jq -r '.Service.ServiceArn')
operation_id=$(echo "$result" | jq -r '.OperationId')

echo "Service ARN: $service_arn"
echo "Operation ID: $operation_id"

# Wait for service creation
wait_for_operation "$service_arn" "$operation_id"

# Get service URL
service_url=$(aws apprunner describe-service \
    --service-arn "$service_arn" \
    --region "$AWS_REGION" \
    --query 'Service.ServiceUrl' \
    --output text)

echo ""
echo "🎉 App Runner Deployment Successful!"
echo "Service Name: $SERVICE_NAME"
echo "Service ARN: $service_arn"
echo "Service URL: https://$service_url"
echo ""
echo "You can access your API at: https://$service_url"
echo "Health check: https://$service_url/health"
echo "API docs: https://$service_url/api-docs"
echo ""
echo "To monitor the service:"
echo "aws apprunner describe-service --service-arn \"$service_arn\" --region $AWS_REGION"
