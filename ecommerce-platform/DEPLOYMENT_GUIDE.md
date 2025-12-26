# Kubernetes Deployment Best Practices Guide

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Pre-Deployment Checklist](#pre-deployment-checklist)
3. [Environment Setup](#environment-setup)
4. [Deployment Procedures](#deployment-procedures)
5. [Monitoring and Observability](#monitoring-and-observability)
6. [Troubleshooting](#troubleshooting)
7. [Disaster Recovery](#disaster-recovery)

## Architecture Overview

### 4-Tier Application Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Load Balancer (Ingress)              │
├─────────────────────────────────────────────────────────┤
│ Frontend (Tier 1)    │ Admin Panel (Tier 3)              │
│ (3 replicas)         │ (3 replicas)                      │
└──────────┬───────────┴──────────┬──────────────────────┘
           │                      │
┌──────────▼──────────────────────▼──────────────────────┐
│          API Server (Tier 2) - 3 replicas              │
├──────────────────────────────────────────────────────┤
│ • RESTful APIs                                        │
│ • Authentication & Authorization                     │
│ • Business Logic Layer                               │
└──────────┬───────────────────────────────────────────┘
           │
   ┌───────┴───────────┐
   │                   │
┌──▼──────┐      ┌─────▼─────┐
│PostgreSQL│      │   Redis   │
│(DB)      │      │ (Cache)   │
└──────────┘      └─────┬─────┘
                        │
                  ┌─────▼──────────┐
                  │ Worker Service │
                  │ (5 replicas)   │
                  │ • Email Jobs   │
                  │ • Image Proc   │
                  │ • Payments     │
                  └────────────────┘
```

## Pre-Deployment Checklist

### Development
- [ ] Docker installed and running
- [ ] kubectl configured for local cluster
- [ ] Docker images built locally
- [ ] .env files configured
- [ ] Port 3000-3002 available

### Test
- [ ] Test cluster access verified
- [ ] Namespace created (ecommerce-test)
- [ ] Registry credentials configured
- [ ] Test database initialized
- [ ] Resource quotas reviewed

### Production
- [ ] Production cluster access verified
- [ ] Namespace created (ecommerce-prod)
- [ ] Private registry configured
- [ ] Secrets stored in Vault/AWS Secrets Manager
- [ ] Database backups configured
- [ ] Monitoring/alerting enabled
- [ ] Incident response plan documented
- [ ] Load testing completed
- [ ] SSL/TLS certificates installed
- [ ] Network policies tested

## Environment Setup

### Prerequisites
```bash
# Check versions
kubectl version --client
docker --version
helm version
kustomize version

# Install kustomize if needed
curl -s "https://raw.githubusercontent.com/kubernetes-sigs/kustomize/master/hack/install_kustomize.sh" | bash
sudo mv kustomize /usr/local/bin/
```

### Configure Kubernetes Cluster

```bash
# List contexts
kubectl config get-contexts

# Switch context
kubectl config use-context your-cluster

# Verify access
kubectl auth can-i get pods --all-namespaces
```

### Setup Namespaces

```bash
# Create namespaces
kubectl create namespace ecommerce-dev
kubectl create namespace ecommerce-test
kubectl create namespace ecommerce-prod

# Verify
kubectl get namespaces
```

## Deployment Procedures

### Development Deployment

```bash
# 1. Start local Docker environment
docker-compose up -d

# 2. Or deploy to k8s
kubectl apply -k kubernetes/overlays/dev

# 3. Verify
kubectl get pods -n ecommerce-dev
kubectl get svc -n ecommerce-dev

# 4. Port forward to access
kubectl port-forward -n ecommerce-dev svc/dev-api-server 3000:3000
```

### Test Deployment

```bash
# 1. Deploy using kustomize
kubectl apply -k kubernetes/overlays/test

# 2. Wait for rollout
kubectl rollout status deployment/test-api-server -n ecommerce-test -w

# 3. Run integration tests
./scripts/integration-tests.sh test

# 4. Check HPA
kubectl get hpa -n ecommerce-test
```

### Production Deployment

```bash
# 1. Create production namespace
kubectl create namespace ecommerce-prod

# 2. Configure secrets
kubectl create secret generic api-server-secret \
  -n ecommerce-prod \
  --from-literal=JWT_SECRET='your-real-secret' \
  --from-literal=DATABASE_URL='postgresql://...'

# 3. Deploy via Helm
helm install ecommerce-prod ./helm/ecommerce-platform \
  -n ecommerce-prod \
  -f helm/ecommerce-platform/values-prod.yaml

# 4. Monitor rollout
kubectl rollout status deployment/prod-api-server -n ecommerce-prod -w

# 5. Verify all components
kubectl get all -n ecommerce-prod
kubectl get hpa -n ecommerce-prod
kubectl get pdb -n ecommerce-prod
```

## Monitoring and Observability

### View Logs

```bash
# API Server logs (last 100 lines)
kubectl logs -n ecommerce-prod deployment/prod-api-server --tail=100

# Live logs
kubectl logs -n ecommerce-prod deployment/prod-api-server -f

# All pods with label
kubectl logs -n ecommerce-prod -l app=api-server -f

# Previous logs (if pod crashed)
kubectl logs -n ecommerce-prod pod/pod-name --previous
```

### Pod Events

```bash
# Get events
kubectl get events -n ecommerce-prod --sort-by='.lastTimestamp'

# Describe pod for detailed info
kubectl describe pod pod-name -n ecommerce-prod
```

### Resource Metrics

```bash
# CPU and memory usage
kubectl top nodes
kubectl top pods -n ecommerce-prod

# HPA status
kubectl get hpa -n ecommerce-prod
kubectl describe hpa prod-api-server-hpa -n ecommerce-prod
```

### Health Checks

```bash
./scripts/health-check.sh prod

# Manual health check
kubectl exec -it pod/prod-api-server-xxx -n ecommerce-prod -- curl localhost:3000/api/health
```

## Troubleshooting

### Pod Not Running

```bash
# Check pod status
kubectl describe pod pod-name -n ecommerce-prod

# Check logs
kubectl logs pod-name -n ecommerce-prod

# Check events
kubectl get events -n ecommerce-prod --field-selector involvedObject.name=pod-name

# Check resource availability
kubectl describe node node-name
```

### Database Connection Issues

```bash
# Check PostgreSQL connectivity
kubectl exec -it pod/prod-postgres-xxx -n ecommerce-prod -- \
  pg_isready -U ecommerce

# Connect to database
kubectl exec -it pod/prod-postgres-xxx -n ecommerce-prod -- \
  psql -U ecommerce -d ecommerce_db
```

### Redis Connection Issues

```bash
# Check Redis connectivity
kubectl exec -it pod/prod-redis-xxx -n ecommerce-prod -- \
  redis-cli ping

# Check Redis info
kubectl exec -it pod/prod-redis-xxx -n ecommerce-prod -- \
  redis-cli info
```

### Memory or CPU Issues

```bash
# Check resource limits
kubectl get pod pod-name -n ecommerce-prod -o yaml | grep -A 10 resources

# Increase limits
kubectl set resources deployment prod-api-server -n ecommerce-prod \
  --limits=cpu=1000m,memory=1Gi \
  --requests=cpu=500m,memory=512Mi
```

## Disaster Recovery

### Database Backup and Restore

```bash
# Backup
kubectl exec pod/prod-postgres-xxx -n ecommerce-prod -- \
  pg_dump -U ecommerce ecommerce_db > backup-$(date +%Y%m%d-%H%M%S).sql

# Restore
kubectl exec -i pod/prod-postgres-xxx -n ecommerce-prod -- \
  psql -U ecommerce ecommerce_db < backup.sql
```

### Velero Backup (if enabled)

```bash
# Create backup
velero backup create ecommerce-backup

# List backups
velero backup get

# Restore from backup
velero restore create --from-backup ecommerce-backup
```

### Rollback Deployment

```bash
# View rollout history
kubectl rollout history deployment/prod-api-server -n ecommerce-prod

# Rollback to previous version
kubectl rollout undo deployment/prod-api-server -n ecommerce-prod

# Rollback to specific revision
kubectl rollout undo deployment/prod-api-server -n ecommerce-prod --to-revision=2
```

## Emergency Procedures

### Scale Down (if needed)

```bash
# Scale deployment to 1 replica
kubectl scale deployment prod-api-server -n ecommerce-prod --replicas=1

# Disable HPA
kubectl patch hpa prod-api-server-hpa -n ecommerce-prod -p '{"spec":{"minReplicas":0}}'
```

### Emergency Restart

```bash
# Restart deployment
kubectl rollout restart deployment/prod-api-server -n ecommerce-prod

# Delete and recreate (last resort)
kubectl delete pod pod-name -n ecommerce-prod
kubectl delete pod --all -n ecommerce-prod  # Delete all pods in namespace
```

### Access Node

```bash
# SSH to node
kubectl debug node/node-name -it --image=ubuntu

# Get node name from pod
kubectl get pod pod-name -n ecommerce-prod -o wide
```

## Performance Tuning

### Database Optimization

```bash
# Connect to database
kubectl exec -it deployment/prod-postgres -n ecommerce-prod -- psql -U ecommerce

# Create indexes
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_orders_user_id ON orders(user_id);
```

### Redis Optimization

```bash
# Monitor Redis
kubectl exec -it deployment/prod-redis -n ecommerce-prod -- redis-cli --stat

# Get memory usage
kubectl exec -it deployment/prod-redis -n ecommerce-prod -- redis-cli info memory
```

## References

- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [kubectl Cheat Sheet](https://kubernetes.io/docs/reference/kubectl/cheatsheet/)
- [Best Practices](https://kubernetes.io/docs/concepts/configuration/overview/)
