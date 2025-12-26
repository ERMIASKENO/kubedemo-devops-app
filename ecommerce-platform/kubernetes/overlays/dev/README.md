# Development Environment Deployment Guide

## Overview
This overlay provides a minimal development environment with:
- Single pod replicas
- Low resource requests/limits
- Debug logging enabled
- Dev image tags

## Prerequisites
```bash
kubectl create namespace ecommerce-dev
```

## Deploy to Development
```bash
kubectl apply -k kubernetes/overlays/dev
```

## Verify Deployment
```bash
kubectl get all -n ecommerce-dev
kubectl logs -n ecommerce-dev deployment/dev-api-server
```

## Port Forwarding
```bash
# API Server
kubectl port-forward -n ecommerce-dev svc/dev-api-server 3000:3000

# Frontend
kubectl port-forward -n ecommerce-dev svc/dev-frontend 3001:3000

# Admin Panel
kubectl port-forward -n ecommerce-dev svc/dev-admin-panel 3002:3000
```

## Cleanup
```bash
kubectl delete -k kubernetes/overlays/dev
```
