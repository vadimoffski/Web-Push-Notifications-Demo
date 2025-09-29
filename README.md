# Web Push Notifications System

A full-stack web push notification system built with React, NestJS, MongoDB, and RabbitMQ. This system allows users to subscribe to push notifications and manage notification campaigns with real-time delivery.

## 🏗️ Architecture

- **Frontend**: React application with service worker for push notifications
- **Backend**: NestJS API with MongoDB for data persistence
- **Message Queue**: RabbitMQ for asynchronous notification processing
- **Database**: MongoDB for storing subscriptions and campaigns
- **Containerization**: Docker Compose for easy deployment

## 📋 Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)
- ngrok (for HTTPS testing with push notifications)

## 🚀 Quick Start

### 1. Clone and Setup

```bash
git clone <repository-url>
cd test-task
```

### 2. Generate VAPID Keys

Generate VAPID keys for web push notifications:

```bash
# Install web-push globally (one-time setup)
npm install -g web-push

# Generate VAPID keys
./generate-vapid.sh
```

Copy the generated keys to your `env/backend/.env` file.

### 3. Environment Configuration

Create the required environment files in the `env/` directory:

#### `env/mongodb/.env`
```env
MONGO_INITDB_ROOT_USERNAME=admin
MONGO_INITDB_ROOT_PASSWORD=secure_password_here
MONGO_INITDB_DATABASE=web-push-db
```

#### `env/rabbitmq/.env`
```env
RABBITMQ_DEFAULT_USER=admin
RABBITMQ_DEFAULT_PASS=secure_password_here
```

#### `env/backend/.env`
```env
MONGODB_URI=mongodb://admin:secure_password_here@mongodb:27017/web-push-db?authSource=admin
RABBITMQ_URL=amqp://admin:secure_password_here@rabbitmq:5672
VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key
VAPID_EMAIL=mailto:admin@example.com
PORT=3001
FRONTEND_URL=https://localhost
```

#### `env/frontend/.env`
```env
REACT_APP_API_URL=/api
NODE_ENV=production
```

### 4. Start the Application

```bash
docker-compose up -d
```

This will start all services:
- MongoDB on port 27017
- RabbitMQ on port 5672 (management UI on 15672)
- Backend API on port 3001
- Frontend on port 3000

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **API Documentation**: http://localhost:3001/api/docs
- **RabbitMQ Management**: http://localhost:15672 (admin/secure_password_here)

## 🔧 Development Setup

### Backend Development

```bash
cd backend
npm install
npm run start:dev
```

### Frontend Development

```bash
cd frontend
npm install
npm start
```

## 📱 Push Notifications Setup

### 1. HTTPS Requirement

Push notifications require HTTPS. For local development:

1. Install ngrok: `npm install -g ngrok`
2. Start your frontend: `npm start` (in frontend directory)
3. In another terminal: `ngrok http 3000`
4. Use the ngrok HTTPS URL for testing

### 2. Browser Permissions

- Chrome/Edge: Allow notifications when prompted
- Firefox: Allow notifications in browser settings
- Safari: Enable notifications in Safari preferences

### 3. Service Worker

The application includes a service worker (`public/sw.js`) that handles:
- Push notification reception
- Notification click events
- Background sync

## 🎯 Usage Guide

### 1. Subscribe to Push Notifications

1. Open the application in your browser
2. Click the "Subscribe" button in the Push Subscription tab
3. Allow notifications when prompted by your browser
4. You'll see a success message and your subscription details

### 2. Test Notifications

1. After subscribing, click "Send Test Notification"
2. You should receive a test notification
3. Click the notification to see it handled by the service worker

### 3. Create Campaigns

1. Switch to the "Campaign Manager" tab
2. Click "Create New Campaign"
3. Fill in the campaign details:
   - **Name**: Internal campaign name
   - **Title**: Notification title
   - **Body**: Notification message
   - **Icon/Badge/Image**: Optional notification assets
   - **Data**: JSON data to send with notification
   - **Scheduled At**: Optional scheduling (ISO format)

### 4. Manage Campaigns

- **View**: See all campaigns with their status
- **Edit**: Modify existing campaigns
- **Delete**: Remove campaigns
- **Send Now**: Immediately send a campaign
- **Schedule**: Set future delivery time

## 🔌 API Endpoints

### Push Subscriptions

- `POST /api/push-subscriptions` - Create subscription
- `GET /api/push-subscriptions` - Get all subscriptions
- `DELETE /api/push-subscriptions/:id` - Delete subscription

### Campaigns

- `GET /api/campaigns` - Get all campaigns
- `POST /api/campaigns` - Create campaign
- `PUT /api/campaigns/:id` - Update campaign
- `DELETE /api/campaigns/:id` - Delete campaign
- `POST /api/campaigns/:id/send` - Send campaign immediately

### Health Check

- `GET /health` - Service health status

## 🐳 Docker Commands

### Start Services
```bash
docker-compose up -d
```

### View Logs
```bash
docker-compose logs -f [service-name]
```

### Stop Services
```bash
docker-compose down
```

### Rebuild Services
```bash
docker-compose up --build -d
```

### Clean Up
```bash
docker-compose down -v
docker system prune -a
```

## 🔍 Monitoring and Debugging

### Service Health

All services include health checks:
- MongoDB: Database connectivity
- RabbitMQ: Message broker status
- Backend: API endpoint availability
- Frontend: Web server status

### Logs

View service logs:
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb
docker-compose logs -f rabbitmq
```

### Database Access

Connect to MongoDB:
```bash
docker exec -it test-task-mongodb-1 mongosh
```

### RabbitMQ Management

Access the management UI at http://localhost:15672:
- Username: admin
- Password: secure_password_here

## 🛠️ Troubleshooting

### Common Issues

1. **"Invalid Host header" error**
   - This occurs when accessing through ngrok
   - Solution: Configure frontend to allow external hosts (see memory note)

2. **Push notifications not working**
   - Ensure HTTPS is enabled (use ngrok)
   - Check browser notification permissions
   - Verify VAPID keys are correctly set

3. **Services not starting**
   - Check environment files exist and are properly formatted
   - Ensure ports 3000, 3001, 27017, 5672, 15672 are available
   - Check Docker logs for specific errors

4. **Database connection issues**
   - Verify MongoDB credentials in environment files
   - Check if MongoDB container is healthy
   - Ensure network connectivity between services

### Reset Everything

```bash
# Stop and remove all containers, networks, and volumes
docker-compose down -v

# Remove all Docker images
docker system prune -a

# Start fresh
docker-compose up --build -d
```

## 📚 Additional Resources

- [Web Push Protocol](https://tools.ietf.org/html/rfc8030)
- [Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [NestJS Documentation](https://docs.nestjs.com/)
- [React Documentation](https://reactjs.org/docs)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [RabbitMQ Documentation](https://www.rabbitmq.com/documentation.html)

## 🔒 Security Notes

- Change default passwords in production
- Use environment variables for sensitive data
- Enable HTTPS in production
- Regularly update dependencies
- Monitor for security vulnerabilities

## 📄 License

This project is for demonstration purposes. Please ensure you comply with all applicable laws and regulations when implementing push notifications in production.
