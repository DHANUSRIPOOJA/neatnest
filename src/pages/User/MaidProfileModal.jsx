import React from 'react';
import { X, Star, Calendar, CheckCircle } from 'lucide-react';
import { useAppContext } from '../../store/AppContext';

export default function MaidProfileModal({ maid, onBook, onClose }) {
  const { bookings } = useAppContext();
  
  // Expose public history only
  const maidHistory = bookings.filter(b => b.maidId === maid.id && b.status === 'confirmed');

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 40, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }} />
      
      <div className="animate-fade-in" style={{ position: 'relative', width: '100%', maxWidth: '600px', background: 'var(--color-surface-light)', borderRadius: '24px 24px 0 0', padding: '32px', boxShadow: 'var(--shadow-lg)', maxHeight: '85vh', overflowY: 'auto' }}>
         <button onClick={onClose} style={{ position: 'absolute', top: '24px', right: '24px', color: 'var(--color-text-muted)', background: 'transparent' }}><X size={24} /></button>
         
         <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '24px' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--color-primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '1.5rem', fontWeight: 600 }}>
               {maid.name ? maid.name.charAt(0).toUpperCase() : 'M'}
            </div>
            <div>
               <h3 style={{ fontSize: '1.4rem' }}>{maid.name || 'Helper'}</h3>
               <p style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                  <Star size={14} fill="#eab308" color="#eab308" /> 4.8 User Rating
               </p>
            </div>
         </div>

         <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr)', gap: '12px', marginBottom: '32px' }}>
            <div style={{ background: 'var(--color-bg-light)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
               <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: '4px' }}>Scope</span>
               <p style={{ fontWeight: 500, fontSize: '0.9rem' }}>{maid.workType || 'Flexible'}</p>
            </div>
            <div style={{ background: 'var(--color-bg-light)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
               <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: '4px' }}>Operating Zone</span>
               <p style={{ fontWeight: 500, fontSize: '0.9rem' }}>{maid.zone || 'Anywhere'}</p>
            </div>
            <div style={{ background: 'var(--color-bg-light)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
               <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: '4px' }}>Total Jobs</span>
               <p style={{ fontWeight: 500, fontSize: '0.9rem' }}>{maidHistory.length}</p>
            </div>
         </div>

         <h4 style={{ marginBottom: '16px' }}>Services Provided</h4>
         <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '32px' }}>
            {maid.services?.map(s => (
               <span key={s} style={{ padding: '6px 12px', background: 'rgba(108, 92, 231, 0.1)', color: 'var(--color-primary-dark)', borderRadius: '16px', fontSize: '0.85rem', fontWeight: 500 }}>{s}</span>
            ))}
         </div>

         <h4 style={{ marginBottom: '16px' }}>Public Work History</h4>
         <div style={{ marginBottom: '32px' }}>
            {maidHistory.length === 0 ? (
               <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>No public booking records currently available.</p>
            ) : (
               <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {maidHistory.map(h => (
                     <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', border: '1px solid var(--color-border-light)', borderRadius: 'var(--radius-md)' }}>
                        <span style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle size={14} color="var(--color-success)"/> {h.type.toUpperCase()}</span>
                        <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>{h.date || 'Monthly'}</span>
                     </div>
                  ))}
               </div>
            )}
         </div>

         <button onClick={onBook} style={{ width: '100%', padding: '16px', background: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--radius-md)', fontWeight: 600, fontSize: '1.05rem' }}>
            Proceed to Request Booking
         </button>
      </div>
    </div>
  );
}
