import React, { useState } from 'react';
import { useAppContext } from '../../store/AppContext';
import { LogOut, Calendar, Clock, DollarSign, AlertTriangle, Briefcase, CheckCircle, XCircle } from 'lucide-react';

export default function MaidDashboard() {
  const { currentUser, bookings, logout, setMaids, maids, setBookings, updateMaidProfile, users, leaveNotices, setLeaveNotices } = useAppContext();
  const [leaveDate, setLeaveDate] = useState('');
  
  const rating = 4.8;
  const leavesTaken = currentUser?.leavesTaken || 0;
  const basePrice = currentUser?.price || 12000;
  
  const dailyRate = Math.round(basePrice / 30);
  const penaltyLeaves = Math.max(0, leavesTaken - 2);
  const deduction = penaltyLeaves * dailyRate;
  const netEarnings = basePrice - deduction;

  const myJobs = bookings.filter(b => b.maidId === currentUser?.id);
  const pendingJobs = myJobs.filter(b => b.status === 'pending');
  const activeJobs = myJobs.filter(b => b.status === 'confirmed');

  const requestLeave = () => {
    if (!leaveDate) return alert('Select a date');
    const selected = new Date(leaveDate);
    const today = new Date();
    today.setHours(0,0,0,0);
    
    // Day before notice validation
    const diffTime = selected - today;
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 0) {
      alert("Invalid Request: Leave requires at least 1 day prior notice! You cannot ask for leave today.");
      return;
    }

    if (leavesTaken >= 2) {
      if(!window.confirm("You have exhausted 2 leaves this month. Taking this leave will trigger an automatic salary deduction. Proceed?")) return;
    }

    const newLeaves = leavesTaken + 1;
    const updatedMaids = maids.map(m => m.id === currentUser.id ? { ...m, leavesTaken: newLeaves } : m);
    setMaids(updatedMaids);

    // Dynamic Leave Notification Bridge
    // Strictly restrict to ACTIVE bookings (Maid confirmed + User paid half upfront)
    const activeBookingList = bookings.filter(b => b.maidId === currentUser.id && b.status === 'active');
    
    if(activeBookingList.length === 0) {
       alert("You cannot schedule formal leaves unless you have a fully confirmed & paid Active Job schedule.");
       return;
    }

    const connectedUserIds = [...new Set(activeBookingList.map(b => b.userId))];
    const newNotices = connectedUserIds.map((uid, index) => ({
        id: Date.now().toString() + index,
        userId: uid,
        maidName: currentUser.name || 'Your Maid',
        date: leaveDate,
        acknowledged: false
    }));
    setLeaveNotices([...leaveNotices, ...newNotices]);

    alert(`Leave approved for ${leaveDate}. Alerts securely pushed to connected Users. Remaining paid leaves: ${Math.max(0, 2 - newLeaves)}`);
    setLeaveDate('');
  };

  const handleBookingAction = (bookingId, action) => {
    // Payment deferred block
    const finalState = action === 'confirmed' ? 'awaiting_payment' : action;
    const updated = bookings.map(b => b.id === bookingId ? { ...b, status: finalState } : b);
    setBookings(updated);
    if(action === 'confirmed') alert("Accepted! Awaiting final upfront payment lock-in from User.");
  };

  const toggleExtraJobs = () => {
     updateMaidProfile({ openForExtra: !currentUser.openForExtra });
  };

  return (
    <div className="page-wrapper">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--color-text-dark)' }}>Hi, {currentUser?.name || 'Maid'}</h2>
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <span style={{ background: '#d1fae5', color: 'var(--color-success)', padding: '4px 12px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600 }}>
              Auto Verified
            </span>
            {rating > 4.5 && (
              <span style={{ background: '#fef08a', color: '#854d0e', padding: '4px 12px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600 }}>
                Top Rated ⭐
              </span>
            )}
          </div>
        </div>
        <button onClick={logout} style={{ padding: '8px', background: 'var(--color-bg-light)', borderRadius: '50%', color: 'var(--color-text-muted)' }}>
          <LogOut size={20} />
        </button>
      </header>

      {/* Extra Jobs Toggle */}
      <div className="glass" style={{ padding: '16px', borderRadius: 'var(--radius-md)', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
         <div>
           <h4 style={{ fontSize: '1.1rem', marginBottom: '2px' }}>Open for extra jobs?</h4>
           <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Get notified for flexible ad-hoc bookings.</p>
         </div>
         <button onClick={toggleExtraJobs} style={{ width: '56px', height: '32px', borderRadius: '16px', background: currentUser?.openForExtra ? 'var(--color-success)' : 'var(--color-border-light)', display: 'flex', alignItems: 'center', padding: '4px', transition: 'var(--transition-fast)' }}>
            <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#fff', transform: currentUser?.openForExtra ? 'translateX(24px)' : 'translateX(0)', transition: 'var(--transition-fast)' }} />
         </button>
      </div>

      {/* Earnings & Leaves Ledger */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <div className="glass" style={{ padding: '20px', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-muted)' }}>
              <DollarSign size={18} /> <span style={{fontWeight: 500}}>Expected Earnings</span>
            </div>
            <h3 style={{ fontSize: '1.6rem', color: 'var(--color-primary-dark)' }}>₹{netEarnings.toLocaleString()}</h3>
          </div>
          
          <div style={{ background: 'var(--color-bg-light)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
               <span style={{ color: 'var(--color-text-muted)' }}>Base Monthly</span>
               <span>₹{basePrice.toLocaleString()}</span>
             </div>
             <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: penaltyLeaves > 0 ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
               <span>Deductions ({penaltyLeaves} extra leaves × ₹{dailyRate})</span>
               <span>- ₹{deduction.toLocaleString()}</span>
             </div>
             <div style={{ display: 'flex', justifyContent: 'space-between', margin: '8px 0', borderTop: '1px solid var(--color-border-light)', paddingTop: '8px', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Leaves Taken This Month</span>
                 <span style={{ color: leavesTaken >= 2 ? 'var(--color-danger)' : 'var(--color-primary)' }}>{leavesTaken} / 2 (Paid remaining: {Math.max(0, 2-leavesTaken)})</span>
             </div>
          </div>
        </div>
      </div>

      {/* Pending Approvals */}
      {pendingJobs.length > 0 && (
        <div className="glass" style={{ padding: '20px', borderRadius: 'var(--radius-lg)', marginBottom: '24px', border: '2px solid var(--color-warning)' }}>
          <h4 style={{ marginBottom: '16px', color: '#b45309', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Briefcase size={20} /> Booking Requests ({pendingJobs.length})
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {pendingJobs.map(job => {
              const uStats = users.find(u => u.id === job.userId);
              const userHistory = bookings.filter(b => b.userId === job.userId && b.status === 'confirmed');
              return (
              <div key={job.id} style={{ padding: '16px', background: 'var(--color-bg-light)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <h5 style={{ fontSize: '1.05rem' }}>{job.type.toUpperCase()} Booking</h5>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>{job.timeSlot}</span>
                </div>
                
                {/* Privacy Guard Override (Only visible here) */}
                <div style={{ background: '#fff', padding: '12px', borderRadius: '8px', marginBottom: '12px', border: '1px solid var(--color-border-light)' }}>
                   <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text-dark)' }}>👤 {uStats?.name || 'User'}</p>
                   <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>📞 {uStats?.mobile || 'No Mobile Available'}</p>
                   <p style={{ fontSize: '0.8rem', marginTop: '8px', color: 'var(--color-primary-dark)', fontWeight: 500 }}>Track Record: {userHistory.length} successful system bookings.</p>
                </div>

                {job.requestNote && <p style={{ fontSize: '0.85rem', padding: '8px', background: 'rgba(108, 92, 231, 0.1)', borderRadius: '4px', marginBottom: '12px', color: 'var(--color-primary-dark)' }}>"{job.requestNote}"</p>}
                
                <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                   <button onClick={() => handleBookingAction(job.id, 'confirmed')} style={{ flex: 1, padding: '10px', background: 'var(--color-success)', color: '#fff', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: 500 }}>
                     <CheckCircle size={18}/> Accept
                   </button>
                   <button onClick={() => handleBookingAction(job.id, 'rejected')} style={{ flex: 1, padding: '10px', background: 'transparent', border: '1px solid var(--color-danger)', color: 'var(--color-danger)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: 500 }}>
                     <XCircle size={18}/> Reject
                   </button>
                </div>
              </div>
            )})}
          </div>
        </div>
      )}

      {/* Schedule */}
      <div className="glass" style={{ padding: '20px', borderRadius: 'var(--radius-lg)', marginBottom: '24px' }}>
        <h4 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={20} color="var(--color-primary)" /> Today's Active Jobs
        </h4>
        
        {myJobs.filter(b => b.status === 'active' || b.status === 'confirmed').length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '24px 0' }}>No confirmed jobs scheduled for today.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {myJobs.filter(b => b.status === 'active' || b.status === 'confirmed').map(job => (
              <div key={job.id} style={{ padding: '16px', background: 'var(--color-bg-light)', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--color-primary)' }}>
                <h5 style={{ marginBottom: '4px' }}>{job.type} Booking</h5>
                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>{job.timeSlot}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Leave Request Action */}
      {myJobs.some(b => b.status === 'active') && (
        <div className="glass" style={{ padding: '20px', borderRadius: 'var(--radius-lg)', marginBottom: '32px' }}>
           <h4 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>Request Leave</h4>
           {leavesTaken >= 2 && (
               <div className="animate-fade-in" style={{ background: 'rgba(214, 48, 49, 0.1)', color: 'var(--color-danger-dark)', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: '0.9rem', marginBottom: '16px', display: 'flex', gap: '8px' }}>
                  <AlertTriangle size={16} style={{flexShrink: 0}} />
                  <span>Notice: Additional leaves will dynamically deduct from salary.</span>
               </div>
           )}
           <div style={{ display: 'flex', gap: '12px' }}>
              <input 
                type="date" 
                value={leaveDate}
                onChange={(e) => setLeaveDate(e.target.value)}
                style={{ flex: 1, padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-light)' }} 
              />
              <button 
                onClick={requestLeave}
                style={{ padding: '12px 24px', background: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--radius-md)', fontWeight: 600 }}>
                Apply
              </button>
           </div>
        </div>
      )}

      {/* Reviews Tab Stub */}
      <div className="glass" style={{ padding: '20px', borderRadius: 'var(--radius-lg)' }}>
         <h4 style={{ marginBottom: '16px' }}>My Reviews</h4>
         <div style={{ background: 'var(--color-bg-light)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
           <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
             <p style={{ fontWeight: 600 }}>"Amazing work!"</p>
             <span style={{ color: '#854d0e', fontWeight: 600 }}>⭐ 5.0</span>
           </div>
           <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>She always shows up on time and is very polite. - User 91xx</p>
         </div>
      </div>

    </div>
  );
}
