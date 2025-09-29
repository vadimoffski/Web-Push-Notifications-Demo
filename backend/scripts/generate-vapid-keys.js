const webpush = require('web-push');

console.log('Generating VAPID keys for web push notifications...\n');

// Generate VAPID keys
const vapidKeys = webpush.generateVAPIDKeys();

console.log('VAPID keys generated successfully!\n');
console.log('Add these to your env/backend/.env file:\n');
console.log('VAPID_PUBLIC_KEY=' + vapidKeys.publicKey);
console.log('VAPID_PRIVATE_KEY=' + vapidKeys.privateKey);
console.log('VAPID_EMAIL=mailto:admin@example.com\n');
console.log('Keep your private key secure and never commit it to version control!');
