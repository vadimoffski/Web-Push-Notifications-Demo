import React, { useState, useEffect } from 'react';
import PushSubscription from './components/PushSubscription';
import CampaignManager from './components/CampaignManager';
import { ToastContainer } from './components/ToastProvider';

const tabs = [
  { id: 'subscription', label: 'Push Subscription' },
  { id: 'campaigns', label: 'Campaign Manager' },
];

function App() {
  const [activeTab, setActiveTab] = useState('subscription');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscription, setSubscription] = useState(null);

  useEffect(() => {
    checkSubscriptionStatus();

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleServiceWorkerMessage);
    }

    return () => {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleServiceWorkerMessage);
      }
    };
  }, []);

  const checkSubscriptionStatus = async () => {
    try {
      if ('serviceWorker' in navigator && 'PushManager' in window) {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();

        setIsSubscribed(!!subscription);
        setSubscription(subscription);
      }
    } catch (error) {
      console.error('Error checking subscription status:', error);
    }
  };

  const handleServiceWorkerMessage = (event) => {
    console.log('Received message from service worker:', event.data);

    if (event.data.type === 'NOTIFICATION_CLICK') {
      console.log('Notification clicked:', event.data.notification);

      // You can update UI state here based on the notification click
      // For example, navigate to a specific section or show a modal
    }
  };

  const handleSubscriptionChange = (newSubscription) => {
    setIsSubscribed(!!newSubscription);
    setSubscription(newSubscription);
  };

  return (
    <div className="container">
      <ToastContainer />
      <div className="header">
        <h1>Web Push Notifications Demo</h1>
        <p>Manage push notifications and campaigns with real-time delivery</p>

        <div className="status">
          {isSubscribed ? (
            <span className="status status-success">
              Push notifications enabled
            </span>
          ) : (
            <span className="status status-warning">
              Push notifications disabled
            </span>
          )}
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`btn ${activeTab === tab.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab(tab.id)}
              style={{
                background: activeTab === tab.id
                  ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                  : 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                opacity: activeTab === tab.id ? 1 : 0.7
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'subscription' && (
          <PushSubscription
            isSubscribed={isSubscribed}
            subscription={subscription}
            onSubscriptionChange={handleSubscriptionChange}
          />
        )}

        {activeTab === 'campaigns' && (
          <CampaignManager
            isSubscribed={isSubscribed}
          />
        )}
      </div>

      <div className="card" style={{ textAlign: 'center', padding: '20px' }}>
        <p style={{ color: '#666', margin: 0 }}>
          Built with React, NestJS, MongoDB, and RabbitMQ
        </p>
      </div>
    </div>
  );
}

export default App;
