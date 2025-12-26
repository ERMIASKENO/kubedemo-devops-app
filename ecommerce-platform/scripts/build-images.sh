#!/bin/bash

set -e

echo "🐳 Building Docker images..."
echo "============================"

REGISTRY=${REGISTRY:-"localhost:5000"}
VERSION=${VERSION:-"latest"}

services=("frontend" "api-server" "admin-panel" "worker-service")

for service in "${services[@]}"; do
  echo ""
  echo "Building $service..."
  
  image_name=$(echo $service | tr '-' '_')
  image_tag="$REGISTRY/ecommerce-$image_name:$VERSION"
  
  docker build \
    -t "$image_tag" \
    -f "$service/Dockerfile" \
    "$service"
  
  echo "✅ Built: $image_tag"
done

echo ""
echo "✅ All images built successfully!"
echo ""
echo "Push images with:"
for service in "${services[@]}"; do
  image_name=$(echo $service | tr '-' '_')
  echo "docker push $REGISTRY/ecommerce-$image_name:$VERSION"
done
