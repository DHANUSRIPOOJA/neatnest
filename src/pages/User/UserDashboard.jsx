import React, { useState } from 'react';
import { useAppContext } from '../../store/AppContext';
import { LogOut, Search, MapPin, CheckCircle, Clock, Map, List, Star, AlertCircle, X, CreditCard } from 'lucide-react';
import BookingModal from './BookingModal';
import MaidProfileModal from './MaidProfileModal';

const ZONES = ['North Area', 'South Area', 'Downtown', 'West End', 'East Side'];

export default function UserDashboard() {
  const { currentUser, maids, logout, bookings, setMaids, setBookings, leaveNotices, setLeaveNotices } = useAppContext();
  const [searchJobs, setSearchJobs] = useState([]);
  const [searchZone, setSearchZone] = useState('');
  const [searchWorkType, setSearchWorkType] = useState('');
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'
  const [selectedMaid, setSelectedMaid] = useState(null); // For booking modal
  const [selectedProfile, setSelectedProfile] = useState(null); // For profile modal

  const activeNotices = leaveNotices.filter(n => n.userId === currentUser.id && !n.acknowledged);
  const dismissNotice = (id) => setLeaveNotices(leaveNotices.map(n => n.id === id ? {...n, acknowledged: true} : n));

  const handlePayment = (bookingId) => {
     alert("Processing mock 50% upfront transaction... Payment successful! Booking is now fully locked & active.");
     const updated = bookings.map(b => b.id === bookingId ? { ...b, status: 'active' } : b);
     setBookings(updated);
  };

  const availableMaids = maids.filter(m => 
     m.isVerified && 
     !m.isSuspended && 
     m.setupComplete && 
     (searchZone && !searchZone.includes('GPS Tagged') ? m.zone === searchZone : true) &&
     (searchWorkType ? m.workType === searchWorkType : true) &&
     (searchJobs.length > 0 ? searchJobs.some(sj => m.services?.includes(sj)) : true)
  );

  const toggleJob = (job) => {
    if (searchJobs.includes(job)) setSearchJobs(searchJobs.filter(j => j !== job));
    else setSearchJobs([...searchJobs, job]);
  };

  const handleReport = (maidId) => {
     // Categorical picker simulation
     const reasons = ["Didn't show up", "Rude behavior", "Theft", "Poor work quality"];
     const reasonText = reasons.map((r, i) => `${i+1}. ${r}`).join('\n');
     const input = window.prompt(`Select report reason (enter number):\n${reasonText}`);
     
     if (input && parseInt(input) >= 1 && parseInt(input) <= 4) {
       const maid = maids.find(m => m.id === maidId);
       if (maid) {
         const strikes = (maid.reports || 0) + 1;
         const isSuspended = strikes >= 3;
         const updatedMaids = maids.map(m => m.id === maid.id ? { ...m, reports: strikes, isSuspended } : m);
         setMaids(updatedMaids);
         alert(isSuspended ? "Action Taken: Maid automatically suspended due to 3 active reports." : "Report submitted. Strike logged.");
       }
     }
  };

  return (
    <div className="page-wrapper">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--color-text-dark)' }}>Hi, {currentUser?.name || 'User'}</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Find your perfect helper</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
           <div style={{ textAlign: 'right' }}>
              <span style={{ display: 'block', fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-primary-dark)' }}>{bookings.filter(b => b.userId === currentUser.id).length}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Lifetime Bookings</span>
           </div>
           <button onClick={logout} style={{ padding: '8px', background: 'var(--color-bg-light)', borderRadius: '50%', color: 'var(--color-text-muted)' }}>
             <LogOut size={20} />
           </button>
        </div>
      </header>
      
      {/* Leave Notices Alert Banners */}
      {activeNotices.length > 0 && (
         <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
            {activeNotices.map(n => (
               <div key={n.id} className="animate-fade-in" style={{ background: 'var(--color-warning)', color: '#854d0e', padding: '16px', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 500 }}>
                  <span><AlertCircle size={16} style={{display: 'inline', marginRight: '4px'}}/> <b>Notice:</b> Your helper <b>{n.maidName}</b> has scheduled leave for <b>{n.date}</b>.</span>
                  <button onClick={() => dismissNotice(n.id)} style={{ color: '#854d0e', background: 'rgba(255,255,255,0.3)', padding: '4px', borderRadius: '4px' }}><X size={16} /></button>
               </div>
            ))}
         </div>
      )}

      {/* Dynamic Search Filters */}
      <div className="glass" style={{ padding: '20px', borderRadius: 'var(--radius-lg)', marginBottom: '24px' }}>
         <h4 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}><Search size={20}/> What do you need?</h4>
         
         <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
            {['Sweeping & Moping', 'Cooking', 'Washing Clothes', 'Babysitting', 'Deep Cleaning'].map(job => (
              <button 
                key={job}
                onClick={() => toggleJob(job)}
                style={{ 
                  padding: '8px 16px', borderRadius: '20px', fontSize: '0.9rem',
                  border: searchJobs.includes(job) ? 'none' : '1px solid var(--color-border-light)',
                  background: searchJobs.includes(job) ? 'var(--color-primary)' : 'transparent',
                  color: searchJobs.includes(job) ? '#fff' : 'var(--color-text-dark)',
                  transition: 'var(--transition-fast)'
                }}>
                {job}
              </button>
            ))}
         </div>

         <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1 }}>
               <MapPin size={18} color="var(--color-text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
               <select 
                  value={searchZone}
                  onChange={(e) => setSearchZone(e.target.value)}
                  style={{ width: '100%', padding: '12px 12px 12px 36px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-light)', WebkitAppearance: 'none', background: '#fff' }}>
                  <option value="">Any Zone (or GPS tracked)</option>
                  {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
               </select>
            </div>
            <div style={{ position: 'relative', flex: 1 }}>
               <select 
                  value={searchWorkType}
                  onChange={(e) => setSearchWorkType(e.target.value)}
                  style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-light)', WebkitAppearance: 'none', background: '#fff' }}>
                  <option value="">Any Commitment Filter</option>
                  <option value="Full Time">Full Time</option>
                  <option value="Part Time">Part Time</option>
                  <option value="Festival/Event Only">Festival Days Only</option>
               </select>
            </div>
            
            <button 
               onClick={() => {
                  if(navigator.geolocation) {
                     navigator.geolocation.getCurrentPosition((pos) => {
                        setSearchZone(`GPS Tagged (Lat: ${pos.coords.latitude.toFixed(4)})`);
                        alert("Mock: Mapped accurate GPS to nearest zone automatically.");
                     }, () => alert('Location blocked or unavailable.'));
                  }
               }}
               style={{ padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'var(--color-bg-light)', color: 'var(--color-primary-dark)', fontWeight: 600, border: '1px solid var(--color-border-light)' }}>
               Use GPS Location
            </button>
         </div>
      </div>

      {/* Tracking My Bookings (With Ratings Prompt logic simulation) */}
      {bookings.filter(b => b.userId === currentUser.id).length > 0 && (
         <div style={{ marginBottom: '32px' }}>
           <h4 style={{ marginBottom: '16px' }}>My Active Jobs</h4>
           <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px' }}>
              {bookings.filter(b => b.userId === currentUser.id).map(b => {
                 const maid = maids.find(m => m.id === b.maidId);
                 const dateObj = new Date();
                 const isEndofMonth = dateObj.getDate() > 25; // Fake end of month rating prompt
                 
                 return (
                   <div key={b.id} style={{ minWidth: '240px', background: 'var(--color-bg-light)', padding: '16px', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                         <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>{b.type.toUpperCase()}</p>
                         <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '10px', background: b.status === 'active' || b.status === 'confirmed' ? 'var(--color-success)' : b.status === 'awaiting_payment' ? '#fef08a' : 'var(--color-border-light)', color: b.status === 'active' || b.status === 'confirmed' ? '#fff' : '#854d0e' }}>
                           {b.status === 'awaiting_payment' ? 'Awaiting Payment' : b.status}
                         </span>
                      </div>
                      
                      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', margin: '4px 0 12px' }}>{maid?.name || 'Maid'} • {b.timeSlot}</p>
                      
                      {b.status === 'awaiting_payment' && (
                         <button onClick={() => handlePayment(b.id)} className="animate-fade-in" style={{ padding: '8px', background: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--radius-md)', fontWeight: 600, marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                            <CreditCard size={14}/> Pay Upfront to Lock
                         </button>
                      )}

                      {isEndofMonth && (b.status === 'confirmed' || b.status === 'active') && (
                         <button style={{ background: '#fef08a', color: '#854d0e', padding: '8px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, border: 'none', marginBottom: '8px' }} onClick={() => alert("Mock: Rating modal opens...")}>⭐ Review Monthly Work</button>
                      )}

                      <div style={{ marginTop: 'auto', display: 'flex', gap: '8px' }}>
                        <button 
                             onClick={() => handleReport(b.maidId)}
                             style={{ flex: 1, padding: '8px', fontSize: '0.8rem', color: 'var(--color-danger)', border: '1px solid var(--color-danger)', borderRadius: '4px', background: 'transparent' }}>
                             <AlertCircle size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }}/> Report
                        </button>
                      </div>
                   </div>
                 )
              })}
           </div>
         </div>
      )}

      {/* View Toggles & Results */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
         <h4 style={{ m: 0 }}>Available Maids ({availableMaids.length})</h4>
         <div style={{ display: 'flex', background: 'var(--color-bg-light)', borderRadius: '8px', padding: '4px' }}>
            <button onClick={() => setViewMode('list')} style={{ padding: '6px 12px', borderRadius: '6px', background: viewMode === 'list' ? '#fff' : 'transparent', boxShadow: viewMode === 'list' ? 'var(--shadow-sm)' : 'none', color: viewMode === 'list' ? 'var(--color-primary)' : 'var(--color-text-muted)' }}><List size={18}/></button>
            <button onClick={() => setViewMode('map')} style={{ padding: '6px 12px', borderRadius: '6px', background: viewMode === 'map' ? '#fff' : 'transparent', boxShadow: viewMode === 'map' ? 'var(--shadow-sm)' : 'none', color: viewMode === 'map' ? 'var(--color-primary)' : 'var(--color-text-muted)' }}><Map size={18}/></button>
         </div>
      </div>

      {viewMode === 'map' && (
         <div className="animate-fade-in" style={{ width: '100%', height: '300px', background: '#e2e8f0', borderRadius: 'var(--radius-lg)', position: 'relative', overflow: 'hidden', marginBottom: '32px' }}>
            {/* Extremely simple CSS grid simulating a map */}
            <div style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gridTemplateRows: 'repeat(5, 1fr)', opacity: 0.3, backgroundSize: '20px 20px', backgroundImage: 'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)' }} />
            
            {availableMaids.map((maid, i) => {
               // Assign random grid coordinates for mockup
               const top = 20 + (i * 15) % 60;
               const left = 20 + (i * 25) % 60;
               return (
                 <div key={maid.id} 
                      onClick={() => setSelectedProfile(maid)}
                      style={{ position: 'absolute', top: `${top}%`, left: `${left}%`, background: 'var(--color-primary)', color: '#fff', padding: '4px 8px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', boxShadow: 'var(--shadow-sm)', zIndex: 10 }}>
                    <MapPin size={12} /> {maid.price}/mo
                 </div>
               )
            })}
         </div>
      )}

      {viewMode === 'list' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingBottom: '32px' }}>
          {availableMaids.length === 0 ? (
             <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '24px' }}>No matches found in this zone.</p>
          ) : (
             availableMaids.map(maid => (
               <div key={maid.id} className="animate-fade-in glass" style={{ padding: '20px', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                     <div>
                        <h5 style={{ fontSize: '1.15rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {maid.name || 'Helper'} {maid.openForExtra && <span style={{fontSize: '0.7rem', background: 'var(--color-warning)', padding: '2px 6px', borderRadius: '8px', color: '#fff'}}>Open Now</span>}
                        </h5>
                        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                           <Star size={12} fill="#eab308" color="#eab308" /> 4.8 Rating
                        </p>
                     </div>
                     <div style={{ textAlign: 'right' }}>
                        <span style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--color-primary-dark)' }}>₹{maid.price}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', display: 'block' }}>/month</span>
                     </div>
                  </div>

                  {/* Enriched Profile Data */}
                  <div style={{ background: 'var(--color-bg-light)', padding: '12px', borderRadius: '8px' }}>
                     <p style={{ fontSize: '0.85rem', color: 'var(--color-text-dark)', marginBottom: '8px' }}><span style={{fontWeight: 600}}>Services:</span> {maid.services?.join(', ') || 'General'}</p>
                     <p style={{ fontSize: '0.85rem', color: 'var(--color-text-dark)' }}><span style={{fontWeight: 600}}>Availability:</span> {maid.availability?.join(' • ') || 'Anytime'}</p>
                  </div>
                  
                  <button 
                     onClick={() => setSelectedProfile(maid)}
                     style={{ width: '100%', padding: '12px', background: 'var(--color-primary-dark)', color: '#fff', borderRadius: 'var(--radius-md)', fontWeight: 600 }}>
                     View Profile & Book
                  </button>
               </div>
             ))
          )}
        </div>
      )}

      {selectedProfile && (
         <MaidProfileModal 
            maid={selectedProfile} 
            onClose={() => setSelectedProfile(null)} 
            onBook={() => { setSelectedMaid(selectedProfile); setSelectedProfile(null); }} 
         />
      )}
      {selectedMaid && <BookingModal maid={selectedMaid} onClose={() => setSelectedMaid(null)} />}
    </div>
  );
}
