#!/bin/bash
# Master deployment script for all environments

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Functions
print_header() {
  echo -e "${BLUE}╔═════════════════════════════════════════╗${NC}"
  echo -e "${BLUE}║ E-Commerce Platform Deployment Script  ║${NC}"
  echo -e "${BLUE}╚═════════════════════════════════════════╝${NC}"
}

print_section() {
  echo -e "\n${YELLOW}→ $1${NC}"
}

print_success() {
  echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
  echo -e "${RED}✗ $1${NC}"
}

# Usage
usage() {
  cat << EOF
Usage: $0 [COMMAND] [ENVIRONMENT]

Commands:
  deploy      Deploy to environment
  delete      Delete from environment
  status      Show deployment status
  logs        Show pod logs
  upgrade     Upgrade deployment

Environments:
  dev         Development
  test        Test/Staging
  prod        Production

Examples:
  $0 deploy dev
  $0 status test
  $0 logs prod api-server
  $0 delete dev
EOF
  exit 1
}

# Check prerequisites
check_prerequisites() {
  print_section "Checking prerequisites..."
  
  local missing=0
  
  if ! command -v kubectl &> /dev/null; then
    print_error "kubectl not installed"
    missing=1
  else
    print_success "kubectl found ($(kubectl version --client --short))"
  fi
  
  if ! command -v kustomize &> /dev/null; then
    print_error "kustomize not installed"
    missing=1
  else
    print_success "kustomize found"
  fi
  
  if ! command -v helm &> /dev/null; then
    print_error "helm not installed"
    missing=1
  else
    print_success "helm found ($(helm version --short))"
  fi
  
  if [ $missing -eq 1 ]; then
    print_error "Please install missing tools"
    exit 1
  fi
}

# Deploy function
deploy() {
  local env=$1
  print_section "Deploying to $env environment..."
  
  case $env in
    dev)
      kubectl create namespace ecommerce-dev --dry-run=client -o yaml | kubectl apply -f -
      kubectl apply -k "$PROJECT_ROOT/kubernetes/overlays/dev"
      print_success "Development deployment initiated"
      ;;
    test)
      kubectl create namespace ecommerce-test --dry-run=client -o yaml | kubectl apply -f -
      kubectl apply -k "$PROJECT_ROOT/kubernetes/overlays/test"
      print_success "Test deployment initiated"
      ;;
    prod)
      kubectl create namespace ecommerce-prod --dry-run=client -o yaml | kubectl apply -f -
      kubectl apply -k "$PROJECT_ROOT/kubernetes/overlays/prod"
      print_success "Production deployment initiated"
      ;;
    *)
      print_error "Invalid environment: $env"
      exit 1
      ;;
  esac
  
  print_section "Waiting for rollout..."
  kubectl rollout status deployment -l app=api-server -n ecommerce-$env --timeout=5m || true
}

# Status function
status_check() {
  local env=$1
  print_section "Status of $env environment..."
  
  kubectl get all -n ecommerce-$env
  echo ""
  kubectl get hpa -n ecommerce-$env || true
  echo ""
  kubectl get pdb -n ecommerce-$env || true
}

# Logs function
show_logs() {
  local env=$1
  local service=$2
  
  if [ -z "$service" ]; then
    service="api-server"
  fi
  
  print_section "Logs for $service in $env..."
  kubectl logs -n ecommerce-$env deployment/$env-$service -f --tail=50
}

# Delete function
delete_deployment() {
  local env=$1
  print_section "Deleting $env environment..."
  
  read -p "Are you sure? This will delete all resources. (yes/no): " -r
  echo
  if [[ $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
    kubectl delete -k "$PROJECT_ROOT/kubernetes/overlays/$env"
    kubectl delete namespace ecommerce-$env --ignore-not-found=true
    print_success "$env environment deleted"
  else
    print_error "Deletion cancelled"
  fi
}

# Upgrade function
upgrade_deployment() {
  local env=$1
  print_section "Upgrading $env environment..."
  
  kubectl apply -k "$PROJECT_ROOT/kubernetes/overlays/$env"
  kubectl rollout status deployment -l app=api-server -n ecommerce-$env --timeout=5m
  print_success "$env environment upgraded"
}

# Main
if [ $# -lt 1 ]; then
  usage
fi

print_header
check_prerequisites

COMMAND=$1
ENVIRONMENT=${2:-dev}

case $COMMAND in
  deploy)
    deploy "$ENVIRONMENT"
    ;;
  delete)
    delete_deployment "$ENVIRONMENT"
    ;;
  status)
    status_check "$ENVIRONMENT"
    ;;
  logs)
    show_logs "$ENVIRONMENT" "$3"
    ;;
  upgrade)
    upgrade_deployment "$ENVIRONMENT"
    ;;
  *)
    print_error "Unknown command: $COMMAND"
    usage
    ;;
esac

print_section "Done!"
