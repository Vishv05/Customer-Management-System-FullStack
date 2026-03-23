// ============================================
// NOTIFICATION POPUP COMPONENT
// ============================================
// Attractive notification popup for activities

import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const NotificationPopup = ({ 
  notification, 
  onClose, 
  autoCloseSeconds = 6 
}) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onClose();
    }, autoCloseSeconds * 1000);

    return () => clearTimeout(timer);
  }, [autoCloseSeconds, onClose]);

  if (!isVisible) return null;

  const getIcon = (type) => {
    switch (type) {
      case 'complaint_created':
        return '✏️';
      case 'complaint_assigned':
        return '👤';
      case 'complaint_updated':
        return '🔄';
      case 'complaint_status_changed':
        return '✅';
      case 'complaint_resolved':
        return '🎉';
      case 'user_registered':
        return '👋';
      case 'message':
        return '💬';
      case 'alert':
        return '⚠️';
      default:
        return '📢';
    }
  };

  const getColors = (type) => {
    switch (type) {
      case 'complaint_created':
        return { bg: '#e3f2fd', border: '#2196f3' };
      case 'complaint_assigned':
        return { bg: '#f3e5f5', border: '#9c27b0' };
      case 'complaint_updated':
        return { bg: '#fff3e0', border: '#ff9800' };
      case 'complaint_status_changed':
        return { bg: '#e8f5e9', border: '#4caf50' };
      case 'complaint_resolved':
        return { bg: '#e8f5e9', border: '#4caf50' };
      case 'user_registered':
        return { bg: '#f1f8e9', border: '#8bc34a' };
      case 'alert':
        return { bg: '#ffebee', border: '#f44336' };
      default:
        return { bg: '#eceff1', border: '#607d8b' };
    }
  };

  const colors = getColors(notification.type);

  return (
    <div
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 10000,
        animation: 'slideIn 0.4s ease-out',
      }}
      className="notification-popup"
    >
      <div
        style={{
          background: colors.bg,
          borderLeft: `5px solid ${colors.border}`,
          borderRadius: '8px',
          padding: '1.2rem',
          boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
          maxWidth: '400px',
          minWidth: '300px',
          display: 'flex',
          gap: '1rem',
          alignItems: 'flex-start',
          backdropFilter: 'blur(10px)',
        }}
      >
        <div style={{ fontSize: '2rem', lineHeight: '1' }}>
          {getIcon(notification.type)}
        </div>
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: '1rem',
              fontWeight: '700',
              color: '#333',
              marginBottom: '0.3rem',
            }}
          >
            {notification.title}
          </div>
          <div
            style={{
              fontSize: '0.9rem',
              color: '#666',
              lineHeight: '1.4',
              marginBottom: '0.5rem',
            }}
          >
            {notification.message}
          </div>
          {notification.userName && (
            <div
              style={{
                fontSize: '0.8rem',
                color: '#999',
                fontStyle: 'italic',
              }}
            >
              Hello, {notification.userName}! 👋
            </div>
          )}
        </div>
        <button
          onClick={() => {
            setIsVisible(false);
            onClose();
          }}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '1.3rem',
            cursor: 'pointer',
            color: '#999',
            padding: '0',
            lineHeight: '1',
          }}
        >
          ✕
        </button>
      </div>

      <style jsx>{`
        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        @keyframes slideOut {
          from {
            transform: translateX(0);
            opacity: 1;
          }
          to {
            transform: translateX(400px);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default NotificationPopup;
