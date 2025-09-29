/* eslint-disable no-restricted-globals */
// Service Worker for handling push notifications

self.addEventListener('install', (event) => {
  console.log('Service Worker installed');
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('Service Worker activated');
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  console.log('Push event received:', event);
  console.log('Event data:', event.data ? 'Present' : 'Not present');

  if (event.data) {
    console.log('Raw event data:', event.data.text());
    console.log('Raw event data length:', event.data.length);
  } else {
    console.log('No event data received');
  }

  let notificationData = {
    title: 'New Notification',
    body: 'You have received a new push notification!',
    icon: '/logo192.png',
    badge: '/favicon.ico',
    tag: 'push-notification',
    renotify: true,
    requireInteraction: false,
    data: {
      url: '/',
      timestamp: new Date().toISOString(),
    }
  };

  if (event.data) {
    try {
      const payload = event.data.json();
      console.log('Parsed payload:', payload);
      notificationData = {
        ...notificationData,
        ...payload,
      };
    } catch (error) {
      console.error('Failed to parse push payload:', error);
      console.error('Raw data:', event.data.text());
    }
  }

  console.log('Final notification data:', notificationData);

  // Check if we have permission to show notifications
  self.registration.getNotifications().then(notifications => {
    console.log('Current notifications count:', notifications.length);
  });

  const promiseChain = self.registration.showNotification(
    notificationData.title,
    {
      body: notificationData.body,
      icon: notificationData.icon,
      badge: notificationData.badge,
      tag: notificationData.tag,
      renotify: notificationData.renotify,
      requireInteraction: notificationData.requireInteraction,
      data: notificationData.data,
      actions: [
        {
          action: 'open',
          title: 'Open App',
          icon: '/logo192.png'
        },
        {
          action: 'close',
          title: 'Close',
          icon: '/favicon.ico'
        }
      ]
    }
  ).then(() => {
    console.log('Notification displayed successfully');
    return self.registration.getNotifications();
  }).then(notifications => {
    console.log('Notifications after show:', notifications.length);
  }).catch((error) => {
    console.error('Failed to show notification:', error);
    console.error('Error details:', error.message, error.stack);
  });

  event.waitUntil(promiseChain);
});

self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event);

  event.notification.close();

  if (event.action === 'close') {
    return;
  }

  const urlToOpen = event.notification.data?.url || '/';

  const promiseChain = self.clients.matchAll({
    type: 'window',
    includeUncontrolled: true
  }).then((clientList) => {
    for (let i = 0; i < clientList.length; i++) {
      const client = clientList[i];
      if (client.url.includes(self.registration.scope) && 'focus' in client) {
        client.focus();
        return client.navigate(urlToOpen);
      }
    }

    if (self.clients.openWindow) {
      return self.clients.openWindow(urlToOpen);
    }
  });

  event.waitUntil(promiseChain);

  event.waitUntil(
    self.clients.matchAll().then(clients => {
      clients.forEach(client => {
        client.postMessage({
          type: 'NOTIFICATION_CLICK',
          notification: {
            title: event.notification.title,
            body: event.notification.body,
            data: event.notification.data,
            action: event.action,
          }
        });
      });
    })
  );
});

self.addEventListener('sync', (event) => {
  console.log('Background sync event:', event);

  if (event.tag === 'background-sync') {
    event.waitUntil(
      console.log('Performing background sync')
    );
  }
});

self.addEventListener('message', (event) => {
  console.log('Service Worker received message:', event.data);

  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
