#!/bin/bash

echo "🔍 Running health checks..."
echo "============================"

ENVIRONMENT=${1:-dev}
KUBE_NAMESPACE="ecommerce-$ENVIRONMENT"

echo "Checking $ENVIRONMENT environment health..."
echo ""

# Check pod status
echo "📦 Pod Status:"
kubectl get pods -n $KUBE_NAMESPACE --no-headers | while read pod rest; do
  if [[ ! $pod =~ "Running" ]]; then
    echo "  ⚠️  $pod is not Running"
  else
    echo "  ✅ $pod"
  fi
done

echo ""
echo "🔗 Service Status:"
kubectl get svc -n $KUBE_NAMESPACE --no-headers | while read svc rest; do
  echo "  ✅ $svc"
done

echo ""
echo "📊 Resource Usage:"
kubectl top pods -n $KUBE_NAMESPACE --no-headers || echo "  (Metrics server not available)"

echo ""
echo "🎯 Endpoints:"
kubectl get endpoints -n $KUBE_NAMESPACE --no-headers | while read ep rest; do
  echo "  $ep"
done

echo ""
echo "✅ Health check complete!"
