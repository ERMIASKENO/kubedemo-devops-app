# E-Commerce Platform Helm Chart

This Helm chart deploys the complete E-Commerce Platform including all 4 tiers and supporting infrastructure.

## Prerequisites

- Kubernetes 1.24+
- Helm 3.x
- kubectl

## Installation

### Add Helm repository
```bash
helm repo add ecommerce https://your-registry.com/helm
helm repo update
```

### Install the chart

**Development:**
```bash
helm install ecommerce-dev ./helm/ecommerce-platform \
  -n ecommerce-dev \
  --create-namespace \
  -f helm/ecommerce-platform/values-dev.yaml
```

**Testing:**
```bash
helm install ecommerce-test ./helm/ecommerce-platform \
  -n ecommerce-test \
  --create-namespace \
  -f helm/ecommerce-platform/values-test.yaml
```

**Production:**
```bash
helm install ecommerce-prod ./helm/ecommerce-platform \
  -n ecommerce-prod \
  --create-namespace \
  -f helm/ecommerce-platform/values-prod.yaml \
  --set postgresql.auth.password=<secure-password> \
  --set apiServer.jwtSecret=<secure-jwt-key>
```

## Upgrade

```bash
helm upgrade ecommerce-prod ./helm/ecommerce-platform \
  -n ecommerce-prod \
  -f helm/ecommerce-platform/values-prod.yaml
```

## Rollback

```bash
helm rollback ecommerce-prod
helm history ecommerce-prod
```

## Uninstall

```bash
helm uninstall ecommerce-dev -n ecommerce-dev
```

## Configuration

Key values to override:

### Database
- `postgresql.auth.password`: Database password
- `postgresql.primary.persistence.size`: Database storage size

### Services
- `apiServer.replicaCount`: API Server replicas
- `workerService.replicaCount`: Worker service replicas
- `frontend.replicaCount`: Frontend replicas

### Ingress
- `ingress.hosts[0].host`: Domain name
- `ingress.tls[0].hosts`: TLS domain names

### Resources
- `apiServer.resources.requests.cpu`: CPU request
- `apiServer.resources.limits.memory`: Memory limit

## Values Schema

See `values.yaml` for complete configuration options.

## Testing the Chart

```bash
helm lint ./helm/ecommerce-platform
helm template ecommerce ./helm/ecommerce-platform -n ecommerce
helm install ecommerce ./helm/ecommerce-platform -n ecommerce --dry-run --debug
```
