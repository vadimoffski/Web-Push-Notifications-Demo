import React, { useState, useEffect } from 'react';
import { subscriptionApi, utils } from '../services/api';
import { toast } from './ToastProvider';

const PushSubscription = ({ isSubscribed, subscription, onSubscriptionChange }) => {
  const [loading, setLoading] = useState(false);
  const [vapidKey, setVapidKey] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);

  useEffect(() => {
    loadVapidKey();
    loadSubscriptions();
  }, []);

  const loadVapidKey = async () => {
    try {
      const response = await subscriptionApi.getVapidKey();

      setVapidKey(response.data.publicKey);
    } catch (error) {
      toast.error('Failed to load VAPID configuration');
    }
  };

  const loadSubscriptions = async () => {
    try {
      const response = await subscriptionApi.getSubscriptions();
      setSubscriptions(response.data.subscriptions || []);
    } catch (error) {
      console.error('Failed to load subscriptions:', error);
    }
  };

  const checkSupport = () => {
    if (!('serviceWorker' in navigator)) {
      throw new Error('Service Worker not supported');
    }

    if (!('PushManager' in window)) {
      throw new Error('Push messaging not supported');
    }

    if (!('Notification' in window)) {
      throw new Error('Notifications not supported');
    }
  };

  const requestPermission = async () => {
    // Chrome requires explicit user gesture
    if (!window.isSecureContext) {
      throw new Error('Push notifications require HTTPS');
    }

    const permission = await Notification.requestPermission();

    if (permission !== 'granted') {
      throw new Error(`Notification permission ${permission}. Please enable notifications in browser settings.`);
    }

    console.log('Notification permission granted:', permission);
    return permission;
  };

  const subscribe = async () => {
    setLoading(true);

    try {
      console.log('Starting Push Subscription Process');

      checkSupport();
      console.log('Browser support check passed');

      const permission = await requestPermission();
      console.log('Notification permission:', permission);

      if (!vapidKey) {
        throw new Error('VAPID key not loaded');
      }
      console.log('VAPID key loaded:', vapidKey.substring(0, 20) + '...');

      const registration = await navigator.serviceWorker.ready;
      console.log('Service Worker ready:', registration);
      console.log('SW scope:', registration.scope);
      console.log('SW state:', registration.active?.state);

      const applicationServerKey = utils.base64ToUint8Array(vapidKey);
      console.log('Application server key converted:', applicationServerKey.length, 'bytes');

      const pushSubscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey
      });
      console.log('Push subscription created:', pushSubscription);

      const hasKeys = pushSubscription.keys && pushSubscription.keys.p256dh && pushSubscription.keys.auth;
      const hasGetKey = pushSubscription.getKey &&
        pushSubscription.getKey('p256dh') &&
        pushSubscription.getKey('auth');

      console.log('Keys check - hasKeys:', hasKeys, 'hasGetKey:', hasGetKey);

      if (!pushSubscription || (!hasKeys && !hasGetKey)) {
        throw new Error('Invalid subscription data received from browser');
      }

      const subscriptionData = utils.formatSubscription(pushSubscription);
      console.log('Subscription data formatted:', subscriptionData);

      const response = await subscriptionApi.subscribe(subscriptionData);
      console.log('Server response:', response.data);

      if (response.data.success) {
        toast.success('Subscribed to push notifications');
        onSubscriptionChange(pushSubscription);
        await loadSubscriptions();
      } else {
        throw new Error('Failed to save subscription on server');
      }

    } catch (error) {
      console.error('Push subscription failed:', error);
      console.error('Error details:', error.message, error.stack);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const unsubscribe = async () => {
    setLoading(true);

    try {
      if (subscription) {
        await subscription.unsubscribe();

        await subscriptionApi.unsubscribe(subscription.endpoint);
      }

      toast.info('Unsubscribed from push notifications');
      onSubscriptionChange(null);
      await loadSubscriptions();

    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const testNotification = async () => {
    if (!isSubscribed || !subscription) {
      toast.error('You must be subscribed to receive test notifications');
      return;
    }

    setLoading(true);

    try {
      const response = await subscriptionApi.testNotification(subscription.endpoint);

      if (response.data.success) {
        toast.success('Test notification sent');
      } else {
        throw new Error(response.data.message || 'Failed to send test notification');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  const removeSubscription = async (endpoint, subscriptionIndex) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove subscription #${subscriptionIndex + 1}?\n\nEndpoint: ${endpoint.substring(0, 60)}...`
    );

    if (!confirmed) {
      return;
    }

    setLoading(true);

    try {
      const response = await subscriptionApi.unsubscribe(endpoint);

      if (response.data.success) {
        toast.info(`Subscription #${subscriptionIndex + 1} removed`);

        const updatedSubscriptions = subscriptions.filter(sub => sub.endpoint !== endpoint);
        setSubscriptions(updatedSubscriptions);

        if (subscription && subscription.endpoint === endpoint) {
          onSubscriptionChange(null);
        }
      } else {
        throw new Error(response.data.message || 'Failed to remove subscription');
      }
    } catch (error) {
      console.error('Remove subscription failed:', error);
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  const getNotificationPermission = () => {
    if (!('Notification' in window)) return 'unsupported';
    return Notification.permission;
  };

  const permission = getNotificationPermission();

  return (
    <div>
      <h2>Push Notification Subscription</h2>

      <div style={{ marginBottom: '20px' }}>
        <h3>Browser Support Status</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
          <div className={`status ${('serviceWorker' in navigator) ? 'status-success' : 'status-error'}`}>
            Service Worker: {('serviceWorker' in navigator) ? 'Supported' : 'Not Supported'}
          </div>
          <div className={`status ${('PushManager' in window) ? 'status-success' : 'status-error'}`}>
            Push API: {('PushManager' in window) ? 'Supported' : 'Not Supported'}
          </div>
          <div className={`status ${('Notification' in window) ? 'status-success' : 'status-error'}`}>
            Notifications: {('Notification' in window) ? 'Supported' : 'Not Supported'}
          </div>
          <div className={`status ${permission === 'granted' ? 'status-success' : permission === 'denied' ? 'status-error' : 'status-warning'}`}>
            Permission: {permission === 'granted' ? 'Granted' : permission === 'denied' ? 'Denied' : 'Default'}
          </div>
        </div>
      </div>

      <div style={{ marginBottom: '30px' }}>
        <h3>Subscription Management</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {!isSubscribed ? (
            <button
              className="btn"
              onClick={subscribe}
              disabled={loading || permission === 'denied'}
            >
              {loading ? 'Subscribing…' : 'Subscribe to Push Notifications'}
            </button>
          ) : (
            <>
              <button
                className="btn btn-danger"
                onClick={unsubscribe}
                disabled={loading}
              >
                {loading ? 'Unsubscribing…' : 'Unsubscribe'}
              </button>
              <button
                className="btn btn-secondary"
                onClick={testNotification}
                disabled={loading}
              >
                {loading ? 'Sending…' : 'Send Test Notification'}
              </button>
            </>
          )}
        </div>

        {permission === 'denied' && (
          <div className="error-message" style={{ marginTop: '10px' }}>
            <strong>Permission Denied:</strong> Please enable notifications in your browser settings to subscribe.
          </div>
        )}
      </div>

      {isSubscribed && subscription && (
        <div style={{ marginBottom: '30px' }}>
          <h3>Current Subscription</h3>
          <div style={{ background: '#f5f5f5', padding: '15px', borderRadius: '8px', fontSize: '14px', fontFamily: 'monospace' }}>
            <p><strong>Endpoint:</strong> {subscription.endpoint ? subscription.endpoint.substring(0, 80) + '...' : 'N/A'}</p>
            <p><strong>P256DH Key:</strong> {subscription.keys?.p256dh ? subscription.keys.p256dh.substring(0, 20) + '...' : 'N/A'}</p>
            <p><strong>Auth Key:</strong> {subscription.keys?.auth ? subscription.keys.auth.substring(0, 20) + '...' : 'N/A'}</p>
          </div>
        </div>
      )}

      <div>
        <h3>All Active Subscriptions ({subscriptions.length})</h3>
        {subscriptions.length === 0 ? (
          <p style={{ color: '#666', fontStyle: 'italic' }}>No active subscriptions found</p>
        ) : (
          <div className="notification-list">
            {subscriptions.map((sub, index) => (
              <div key={sub.id} className="notification-item" style={{ position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <h4>Subscription #{index + 1}</h4>
                    <p><strong>Endpoint:</strong> {sub.endpoint.substring(0, 60)}...</p>
                    <p><strong>Subscribed:</strong> {utils.utcToLocalDatetimeInput(sub.subscribedAt)}</p>
                    {sub.userAgent && <p><strong>User Agent:</strong> {sub.userAgent.substring(0, 80)}...</p>}
                    {sub.ipAddress && <p><strong>IP:</strong> {sub.ipAddress}</p>}
                    {subscription && subscription.endpoint === sub.endpoint && (
                      <p style={{ color: '#28a745', fontWeight: 'bold' }}>Current Browser</p>
                    )}
                  </div>
                  <div style={{ marginLeft: '15px' }}>
                    <button
                      className="btn btn-danger btn-small"
                      onClick={() => removeSubscription(sub.endpoint, index)}
                      disabled={loading}
                      title={`Remove subscription #${index + 1}`}
                    >
                      {loading ? '...' : 'Remove'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ marginTop: '30px', padding: '20px', background: 'rgba(0,0,0,0.05)', borderRadius: '8px' }}>
        <h3>Instructions</h3>
        <ol>
          <li><strong>Subscribe:</strong> Click the subscribe button to enable push notifications</li>
          <li><strong>Test:</strong> Send a test notification to verify everything works</li>
          <li><strong>Campaigns:</strong> Go to the Campaign Manager to create notification campaigns</li>
          <li><strong>HTTPS Required:</strong> Push notifications only work over HTTPS (use ngrok for local development)</li>
        </ol>
      </div>
    </div>
  );
};

export default PushSubscription;
