import React, { useState, useEffect } from 'react';
import { campaignApi, utils } from '../services/api';
import { toast } from './ToastProvider';

const CampaignManager = ({ isSubscribed }) => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    title: '',
    body: '',
    icon: '',
    badge: '',
    image: '',
    data: '{}',
    scheduledAt: '',
  });

  useEffect(() => {
    loadCampaigns();

    // Poll for campaign updates every 10 seconds
    const interval = setInterval(loadCampaigns, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadCampaigns = async () => {
    try {
      const response = await campaignApi.getAll();
      setCampaigns(response.data.campaigns || []);
    } catch (error) {
      console.error('Failed to load campaigns:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      throw new Error('Campaign name is required');
    }
    if (!formData.title.trim()) {
      throw new Error('Notification title is required');
    }
    if (!formData.body.trim()) {
      throw new Error('Notification body is required');
    }

    // Validate JSON data if provided
    if (formData.data.trim()) {
      try {
        JSON.parse(formData.data);
      } catch (error) {
        throw new Error('Additional data must be valid JSON');
      }
    }

    // Validate scheduled date if provided
    if (formData.scheduledAt) {
      const scheduledDate = new Date(formData.scheduledAt);
      if (scheduledDate <= new Date()) {
        throw new Error('Scheduled date must be in the future');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      validateForm();

      const campaignData = {
        name: formData.name.trim(),
        title: formData.title.trim(),
        body: formData.body.trim(),
        icon: formData.icon.trim() || undefined,
        badge: formData.badge.trim() || undefined,
        image: formData.image.trim() || undefined,
        data: formData.data.trim() ? JSON.parse(formData.data) : undefined,
        // Convert local datetime input to ISO UTC for backend
        scheduledAt: utils.localInputToISOString(formData.scheduledAt),
      };

      const response = await campaignApi.create(campaignData);

      if (response.data.success) {
        toast.success(`Campaign "${campaignData.name}" created`);
        setFormData({
          name: '',
          title: '',
          body: '',
          icon: '',
          badge: '',
          image: '',
          data: '{}',
          scheduledAt: '',
        });
        setShowForm(false);
        await loadCampaigns();
      } else {
        throw new Error('Failed to create campaign');
      }

    } catch (error) {
      console.error('Campaign creation failed:', error);
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  const pauseCampaign = async (campaignId) => {
    try {
      await campaignApi.pause(campaignId);
      toast.info('Campaign paused');
      await loadCampaigns();
    } catch (error) {
      toast.error('Failed to pause campaign');
    }
  };

  const resumeCampaign = async (campaignId) => {
    try {
      await campaignApi.resume(campaignId);
      toast.info('Campaign resumed');
      await loadCampaigns();
    } catch (error) {
      toast.error('Failed to resume campaign');
    }
  };

  const deleteCampaign = async (campaignId, campaignName) => {
    if (!window.confirm(`Are you sure you want to delete campaign "${campaignName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await campaignApi.delete(campaignId);
      toast.info(`Campaign "${campaignName}" deleted`);
      await loadCampaigns();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete campaign');
    }
  };

  const editCampaign = (campaign) => {
    setEditingCampaign(campaign);
    setFormData({
      name: campaign.name,
      title: campaign.title,
      body: campaign.body,
      icon: campaign.icon || '',
      badge: campaign.badge || '',
      image: campaign.image || '',
      data: campaign.data ? JSON.stringify(campaign.data) : '{}',
      scheduledAt: utils.utcToLocalDatetimeInput(campaign.scheduledAt),
    });
    setShowForm(true);
  };

  const cancelEdit = () => {
    setEditingCampaign(null);
    setFormData({
      name: '',
      title: '',
      body: '',
      icon: '',
      badge: '',
      image: '',
      data: '{}',
      scheduledAt: '',
    });
    setShowForm(false);
  };

  const updateCampaign = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      validateForm();

      const campaignData = {
        name: formData.name.trim(),
        title: formData.title.trim(),
        body: formData.body.trim(),
        icon: formData.icon.trim() || undefined,
        badge: formData.badge.trim() || undefined,
        image: formData.image.trim() || undefined,
        data: formData.data.trim() ? JSON.parse(formData.data) : undefined,
        // Convert local datetime input to ISO UTC for backend
        scheduledAt: utils.localInputToISOString(formData.scheduledAt),
      };

      const response = await campaignApi.update(editingCampaign.id, campaignData);

      if (response.data.success) {
        toast.success(`Campaign "${campaignData.name}" updated`);
        cancelEdit();
        await loadCampaigns();
      } else {
        throw new Error('Failed to update campaign');
      }

    } catch (error) {
      console.error('Campaign update failed:', error);
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = () => '';

  const getProgressPercentage = (campaign) => {
    if (campaign.totalSubscriptions === 0) return 0;
    const total = campaign.successfulDeliveries + campaign.failedDeliveries;
    return Math.round((total / campaign.totalSubscriptions) * 100);
  };

  return (
    <div>
      <h2>Campaign Manager</h2>

      {!isSubscribed && (
        <div className="error-message">
          <strong>Note:</strong> You should subscribe to push notifications first to test campaigns on your device.
        </div>
      )}

      {!showForm && <div style={{ marginBottom: '20px' }}>
        <button
          className="btn"
          onClick={() => setShowForm(true)}
        >
          Create New Campaign
        </button>
      </div>
      }

      {showForm && (
        <div className="card" style={{ marginBottom: '30px', background: 'rgba(255,255,255,0.1)' }}>
          <h3>{editingCampaign ? 'Edit Campaign' : 'Create New Campaign'}</h3>
          <form onSubmit={editingCampaign ? updateCampaign : handleSubmit}>
            <div className="form-group">
              <label>Campaign Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Summer Sale 2024"
                required
              />
            </div>

            <div className="form-group">
              <label>Notification Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g., Special Offer Available!"
                required
              />
            </div>

            <div className="form-group">
              <label>Notification Body *</label>
              <textarea
                name="body"
                value={formData.body}
                onChange={handleInputChange}
                placeholder="e.g., Get 50% off on all items. Limited time offer!"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
              <div className="form-group">
                <label>Icon URL</label>
                <input
                  type="url"
                  name="icon"
                  value={formData.icon}
                  onChange={handleInputChange}
                  placeholder="https://example.com/icon.png"
                />
              </div>

              <div className="form-group">
                <label>Badge URL</label>
                <input
                  type="url"
                  name="badge"
                  value={formData.badge}
                  onChange={handleInputChange}
                  placeholder="https://example.com/badge.png"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Image URL</label>
              <input
                type="url"
                name="image"
                value={formData.image}
                onChange={handleInputChange}
                placeholder="https://example.com/image.jpg"
              />
            </div>

            <div className="form-group">
              <label>Additional Data (JSON)</label>
              <textarea
                name="data"
                value={formData.data}
                onChange={handleInputChange}
                placeholder='{"url": "/special-offer", "category": "sale"}'
                style={{ fontFamily: 'monospace', fontSize: '14px' }}
              />
            </div>

            <div className="form-group">
              <label>Schedule for Later (Optional)</label>
              <input
                type="datetime-local"
                name="scheduledAt"
                value={formData.scheduledAt}
                onChange={handleInputChange}
                min={utils.utcToLocalDatetimeInput(new Date().toISOString())}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="submit"
                className="btn"
                disabled={loading}
              >
                {loading
                  ? (editingCampaign ? '⏳ Updating...' : '⏳ Creating...')
                  : (editingCampaign ? '💾 Update Campaign' : '🚀 Create & Launch Campaign')
                }
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => editingCampaign ? cancelEdit() : setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div>
        <h3>Campaign History ({campaigns.length})</h3>

        {campaigns.length === 0 ? (
          <p style={{ color: '#666', fontStyle: 'italic' }}>No campaigns found. Create your first campaign!</p>
        ) : (
          <div style={{ display: 'grid', gap: '15px' }}>
            {campaigns.map((campaign) => (
              <div key={campaign.id} className="card" style={{ background: 'rgba(255,255,255,0.1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div>
                    <h4 style={{ margin: '0 0 5px 0', color: '#333' }}>
                      {getStatusIcon(campaign.status)} {campaign.name}
                    </h4>
                    <div className={`status ${utils.formatStatus(campaign.status).class}`}>
                      {utils.formatStatus(campaign.status).text}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                    {campaign.status === 'running' && (
                      <button
                        className="btn btn-secondary"
                        style={{ fontSize: '12px', padding: '6px 12px' }}
                        onClick={() => pauseCampaign(campaign.id)}
                      >
                        Pause
                      </button>
                    )}
                    {campaign.status === 'paused' && (
                      <button
                        className="btn"
                        style={{ fontSize: '12px', padding: '6px 12px' }}
                        onClick={() => resumeCampaign(campaign.id)}
                      >
                        Resume
                      </button>
                    )}
                    {(campaign.status === 'pending' || campaign.status === 'paused' || campaign.status === 'failed') && (
                      <button
                        className="btn btn-secondary"
                        style={{ fontSize: '12px', padding: '6px 12px' }}
                        onClick={() => editCampaign(campaign)}
                      >
                        Edit
                      </button>
                    )}
                    {campaign.status !== 'running' && (
                      <button
                        className="btn btn-danger"
                        style={{ fontSize: '12px', padding: '6px 12px' }}
                        onClick={() => deleteCampaign(campaign.id, campaign.name)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ marginBottom: '15px' }}>
                  <p style={{ margin: '5px 0', color: '#666' }}>
                    <strong>Title:</strong> {campaign.title}
                  </p>
                  <p style={{ margin: '5px 0', color: '#666' }}>
                    <strong>Message:</strong> {campaign.body}
                  </p>
                </div>

                {campaign.totalSubscriptions > 0 && (
                  <div style={{ marginBottom: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                      <span style={{ fontSize: '14px', color: '#666' }}>Progress</span>
                      <span style={{ fontSize: '14px', color: '#666' }}>
                        {getProgressPercentage(campaign)}%
                      </span>
                    </div>
                    <div style={{
                      background: '#eee',
                      borderRadius: '10px',
                      height: '8px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        height: '100%',
                        width: `${getProgressPercentage(campaign)}%`,
                        transition: 'width 0.3s ease'
                      }}></div>
                    </div>
                  </div>
                )}

                <div className="stats-grid">
                  <div className="stat-card">
                    <h3>{campaign.totalSubscriptions}</h3>
                    <p>Total</p>
                  </div>
                  <div className="stat-card" style={{ background: 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)' }}>
                    <h3>{campaign.successfulDeliveries}</h3>
                    <p>Success</p>
                  </div>
                  <div className="stat-card" style={{ background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)' }}>
                    <h3>{campaign.failedDeliveries}</h3>
                    <p>Failed</p>
                  </div>
                </div>

                <div style={{ fontSize: '12px', color: '#999', marginTop: '10px' }}>
                  <p>Created: {utils.utcToLocalDatetimeInput(campaign.createdAt)}</p>
                  {campaign.scheduledAt && (
                    <p>Scheduled: {utils.utcToLocalDatetimeInput(campaign.scheduledAt)}</p>
                  )}
                  {campaign.startedAt && (
                    <p>Started: {utils.utcToLocalDatetimeInput(campaign.startedAt)}</p>
                  )}
                  {campaign.completedAt && (
                    <p>Completed: {utils.utcToLocalDatetimeInput(campaign.completedAt)}</p>
                  )}
                </div>

                {campaign.errors && campaign.errors.length > 0 && (
                  <div style={{ marginTop: '10px' }}>
                    <details>
                      <summary style={{ cursor: 'pointer', color: '#d32f2f' }}>
                        View Errors ({campaign.errors.length})
                      </summary>
                      <div style={{
                        background: '#ffebee',
                        padding: '10px',
                        borderRadius: '5px',
                        marginTop: '5px',
                        fontSize: '12px',
                        maxHeight: '150px',
                        overflowY: 'auto'
                      }}>
                        {campaign.errors.map((error, index) => (
                          <p key={index} style={{ margin: '2px 0', color: '#d32f2f' }}>
                            {error}
                          </p>
                        ))}
                      </div>
                    </details>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CampaignManager;
