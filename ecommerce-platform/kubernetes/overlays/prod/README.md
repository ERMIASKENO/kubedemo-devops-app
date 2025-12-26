# Production Environment Deployment Guide

## Overview
This overlay provides a production environment with:
- 3+ pod replicas per service
- Full resource requests/limits
- Production logging level
- Pod affinity for high availability
- Full HPA configuration
- PDB (Pod Disruption Budget) enabled
- Versioned image tags

## Prerequisites

### 1. Setup Production Namespace
```bash
kubectl apply -f namespace.yaml
```

### 2. Configure Secrets
Before deploying, update the secrets:
```bash
kubectl create secret generic api-server-secret \
  -n ecommerce-prod \
  --from-literal=JWT_SECRET='your-real-jwt-secret' \
  --from-literal=DATABASE_URL='postgresql://...'
```

### 3. Setup Image Pull Secrets (for private registry)
```bash
kubectl create secret docker-registry registry-secret \
  -n ecommerce-prod \
  --docker-server=your-registry.com \
  --docker-username=username \
  --docker-password=password \
  --docker-email=email@example.com
```

## Deploy to Production
```bash
kubectl apply -k kubernetes/overlays/prod
```

## Verify Production Deployment
```bash
# Check all resources
kubectl get all -n ecommerce-prod

# Check deployment status
kubectl rollout status deployment/prod-api-server -n ecommerce-prod

# View pod distribution
kubectl get pods -n ecommerce-prod -o wide

# Check HPA status
kubectl get hpa -n ecommerce-prod

# View recent events
kubectl get events -n ecommerce-prod --sort-by='.lastTimestamp'
```

## Monitoring

### CPU and Memory Usage
```bash
kubectl top nodes
kubectl top pods -n ecommerce-prod --containers
```

### Pod Disruption Budgets
```bash
kubectl get pdb -n ecommerce-prod
```

### Check Node Distribution
```bash
kubectl describe nodes | grep -A 5 "Allocated resources"
```

## Scaling

### Manual Scaling
```bash
# Scale API server
kubectl scale deployment prod-api-server -n ecommerce-prod --replicas=5

# Scale worker service
kubectl scale deployment prod-worker-service -n ecommerce-prod --replicas=10
```

### HPA Status
```bash
kubectl describe hpa prod-api-server-hpa -n ecommerce-prod
```

## Database Backup
```bash
# Create backup
kubectl exec -n ecommerce-prod deployment/prod-postgres -- \
  pg_dump -U ecommerce ecommerce_db > backup.sql

# Restore from backup
kubectl exec -i -n ecommerce-prod deployment/prod-postgres -- \
  psql -U ecommerce ecommerce_db < backup.sql
```

## Logs and Debugging

### View logs
```bash
# API Server
kubectl logs -n ecommerce-prod deployment/prod-api-server --tail=100 -f

# Worker Service
kubectl logs -n ecommerce-prod deployment/prod-worker-service --tail=100 -f

# All services
kubectl logs -n ecommerce-prod -l app=api-server --tail=50 -f
```

### Port Forwarding (for debugging only)
```bash
kubectl port-forward -n ecommerce-prod svc/prod-api-server 3000:3000
```

## Upgrading

### Rolling Update
```bash
# Update image tag in kustomization.yaml
kubectl apply -k kubernetes/overlays/prod

# Monitor rollout
kubectl rollout status deployment/prod-api-server -n ecommerce-prod
```

### Rollback
```bash
kubectl rollout undo deployment/prod-api-server -n ecommerce-prod
kubectl rollout history deployment/prod-api-server -n ecommerce-prod
```

## Cleanup (destructive)
```bash
kubectl delete -k kubernetes/overlays/prod
```

## Production Checklist

- [ ] Secrets configured in HashiCorp Vault or AWS Secrets Manager
- [ ] Image pull secrets configured for private registry
- [ ] Network policies verified and tested
- [ ] Backup strategy implemented (Velero recommended)
- [ ] Monitoring and alerting configured (Prometheus/Grafana)
- [ ] Log aggregation setup (ELK/Loki)
- [ ] Resource quotas and limits verified
- [ ] RBAC roles and bindings reviewed
- [ ] Ingress TLS certificates valid
- [ ] Health checks and probes tested
- [ ] Load testing completed
- [ ] Incident response plan documented
