# Test Environment Deployment Guide

## Overview
This overlay provides a staging/test environment with:
- 2 pod replicas per service
- Medium resource requests/limits
- Standard logging level
- Test image tags
- HPA enabled (2-5 replicas)

## Prerequisites
```bash
kubectl create namespace ecommerce-test
```

## Deploy to Test
```bash
kubectl apply -k kubernetes/overlays/test
```

## Verify Deployment
```bash
kubectl get all -n ecommerce-test
kubectl logs -n ecommerce-test deployment/test-api-server
kubectl describe hpa -n ecommerce-test
```

## Test Database
```bash
kubectl exec -it -n ecommerce-test deployment/test-postgres -- psql -U ecommerce -d ecommerce_db
```

## View Metrics
```bash
kubectl top nodes
kubectl top pods -n ecommerce-test
```

## Cleanup
```bash
kubectl delete -k kubernetes/overlays/test
```
