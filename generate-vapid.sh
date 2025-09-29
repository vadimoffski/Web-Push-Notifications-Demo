#!/bin/bash

# VAPID Key Generation Script
# Generates VAPID keys for web push notifications

set -e  # Exit on any error

echo "Generating VAPID keys for web push notifications..."
echo "=================================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed. Please install Node.js and try again."
    exit 1
fi

# Check if web-push is available globally
NODE_PATH="/opt/homebrew/lib/node_modules:$NODE_PATH"
if ! NODE_PATH="$NODE_PATH" node -e "require('web-push')" 2>/dev/null; then
    echo "ERROR: web-push package not found. Please install it globally:"
    echo "npm install -g web-push"
    exit 1
fi

# Generate VAPID keys directly with Node.js
echo "Generating VAPID keys..."
NODE_PATH="/opt/homebrew/lib/node_modules:$NODE_PATH" node -e "
const webpush = require('web-push');
const vapidKeys = webpush.generateVAPIDKeys();
console.log('VAPID keys generated successfully!');
console.log('');
console.log('Add these to your env/backend/.env file:');
console.log('');
console.log('VAPID_PUBLIC_KEY=' + vapidKeys.publicKey);
console.log('VAPID_PRIVATE_KEY=' + vapidKeys.privateKey);
console.log('VAPID_EMAIL=mailto:admin@example.com');
console.log('');
console.log('Keep your private key secure and never commit it to version control!');
"

echo ""
echo "SUCCESS: VAPID keys generated successfully!"
echo "Copy the keys above to your env/backend/.env file"
