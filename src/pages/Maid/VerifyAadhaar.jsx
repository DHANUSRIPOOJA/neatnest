import React, { useState } from 'react';
import { UploadCloud, CheckCircle, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAppContext } from '../../store/AppContext';
import { useNavigate } from 'react-router-dom';

export default function VerifyAadhaar() {
  const { verifyAadhaar, currentUser, logout } = useAppContext();
  const navigate = useNavigate();
  const [status, setStatus] = useState('idle'); // idle -> uploading -> verified

  const handleUpload = () => {
    setStatus('uploading');
    
    // Simulate upload delay
    setTimeout(() => {
      verifyAadhaar();
      setStatus('verified');
      
      // Navigate to dashboard after short delay
      setTimeout(() => navigate('/maid/dashboard'), 1500);
    }, 2000);
  };

  return (
    <div className="page-wrapper" style={{ justifyContent: 'center' }}>
      
      {currentUser?.isSuspended && status === 'idle' && (
         <div style={{ background: 'var(--color-danger)', color: '#fff', padding: '16px', borderRadius: 'var(--radius-md)', marginBottom: '24px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
            <AlertCircle size={24} />
            <div>
               <h4 style={{ marginBottom: '4px' }}>Account Suspended</h4>
               <p style={{ fontSize: '0.9rem', opacity: 0.9 }}>You have received 3 reports from users. To reactivate your account, please re-verify your identity with a fresh Aadhaar upload.</p>
            </div>
         </div>
      )}

      <div className="glass" style={{ borderRadius: 'var(--radius-lg)', padding: '32px', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', padding: '16px', background: 'var(--color-primary-light)', borderRadius: '50%', color: '#fff', marginBottom: '24px' }}>
          <ShieldCheck size={48} />
        </div>
        
        <h2 style={{ marginBottom: '12px' }}>Identity Verification</h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '32px' }}>
          Please upload your Aadhaar card for instant verification to start receiving jobs.
        </p>

        {status === 'idle' && (
          <button 
            onClick={handleUpload}
            style={{ 
              width: '100%', padding: '24px', borderRadius: 'var(--radius-md)', 
              border: '2px dashed var(--color-primary)', background: 'var(--color-bg-light)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px',
              cursor: 'pointer', transition: 'var(--transition-fast)'
            }}>
            <UploadCloud size={32} color="var(--color-primary)" />
            <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>Tap to Upload Aadhaar</span>
          </button>
        )}

        {status === 'uploading' && (
          <div className="animate-fade-in" style={{ padding: '24px' }}>
            <div style={{ 
              width: '40px', height: '40px', border: '4px solid var(--color-border-light)', 
              borderTopColor: 'var(--color-primary)', borderRadius: '50%', 
              animation: 'spin 1s linear infinite', margin: '0 auto 16px' 
            }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            <p style={{ fontWeight: 500, color: 'var(--color-primary)' }}>Verifying Document...</p>
          </div>
        )}

        {status === 'verified' && (
          <div className="animate-fade-in" style={{ padding: '24px' }}>
            <CheckCircle size={48} color="var(--color-success)" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ color: 'var(--color-success)', marginBottom: '8px' }}>Verified!</h3>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#d1fae5', color: 'var(--color-success)', padding: '6px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600 }}>
              <CheckCircle size={16} /> Auto Verified
            </div>
          </div>
        )}
      </div>

      <button onClick={logout} style={{ marginTop: '24px', width: '100%', padding: '16px', color: 'var(--color-text-muted)', fontWeight: 500 }}>
        Cancel & Logout
      </button>

    </div>
  );
}
