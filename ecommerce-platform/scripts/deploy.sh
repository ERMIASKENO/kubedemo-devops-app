#!/bin/bash

set -e

echo "🚀 E-Commerce Platform Deployment Script"
echo "=========================================="

ENVIRONMENT=${1:-dev}
ACTION=${2:-deploy}

case $ENVIRONMENT in
  dev)
    echo "📦 Setting up Development environment..."
    KUBE_NAMESPACE="ecommerce-dev"
    KUBE_CONTEXT="docker-desktop"
    ;;
  test)
    echo "📦 Setting up Test environment..."
    KUBE_NAMESPACE="ecommerce-test"
    KUBE_CONTEXT="your-test-cluster"
    ;;
  prod)
    echo "📦 Setting up Production environment..."
    KUBE_NAMESPACE="ecommerce-prod"
    KUBE_CONTEXT="your-prod-cluster"
    ;;
  *)
    echo "Invalid environment. Use: dev, test, or prod"
    exit 1
    ;;
esac

# Set kubectl context
kubectl config use-context $KUBE_CONTEXT

case $ACTION in
  deploy)
    echo "🔧 Deploying to $ENVIRONMENT..."
    kubectl apply -k "kubernetes/overlays/$ENVIRONMENT"
    echo "✅ Deployment started"
    ;;
  delete)
    echo "⚠️  Deleting $ENVIRONMENT environment..."
    read -p "Are you sure? (yes/no) " -n 3 -r
    echo
    if [[ $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
      kubectl delete -k "kubernetes/overlays/$ENVIRONMENT"
      echo "✅ Environment deleted"
    fi
    ;;
  status)
    echo "📊 Status of $ENVIRONMENT..."
    kubectl get all -n $KUBE_NAMESPACE
    ;;
  logs)
    SERVICE=${3:-api-server}
    echo "📝 Logs for $SERVICE in $ENVIRONMENT..."
    kubectl logs -n $KUBE_NAMESPACE deployment/$ENVIRONMENT-$SERVICE -f
    ;;
  *)
    echo "Invalid action. Use: deploy, delete, status, or logs"
    exit 1
    ;;
esac
