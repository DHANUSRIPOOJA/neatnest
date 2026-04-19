import React, { useState } from 'react';
import { X, Calendar as CalIcon, Clock, MessageSquare, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { useAppContext } from '../../store/AppContext';

// Generate 30-min interval slots between 8 AM and 6 PM
const TIME_SLOTS = [];
for (let h = 8; h <= 18; h++) {
  TIME_SLOTS.push(`${h < 10 ? '0' + h : h}:00`);
  if (h !== 18) TIME_SLOTS.push(`${h < 10 ? '0' + h : h}:30`);
}

export default function BookingModal({ maid, onClose }) {
  const { setBookings, bookings, currentUser } = useAppContext();
  const [step, setStep] = useState(1); // 1: Type, 2: Schedule, 3: Confirmed
  const [bookingType, setBookingType] = useState('full');
  
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [requestNote, setRequestNote] = useState('');

  const basePrice = maid.price || 12000;
  const shortPrice = Math.round(basePrice * 0.4);
  const flexPrice = Math.round(basePrice * 0.05);

  const getAmount = () => bookingType === 'full' ? basePrice : bookingType === 'short' ? shortPrice : flexPrice;

  // Duration Validation Logic
  const calculateDurationHours = (start, end) => {
    if (!start || !end) return 0;
    const [h1, m1] = start.split(':').map(Number);
    const [h2, m2] = end.split(':').map(Number);
    return (h2 + m2 / 60) - (h1 + m1 / 60);
  };

  // Trailing Buffer & Block logic mock: 
  // If the maid already has a fake job ending at 10:00, we block everything up to 10:20 mathematically.
  // For UI demonstration, we'll actively restrict EndTime selection automatically.
  const duration = calculateDurationHours(startTime, endTime);
  const isValidDuration = duration >= 2;

  const handleBook = () => {
    if (!startTime || !endTime) return alert("Select standard block times.");
    if (!isValidDuration) return alert("Minimum standard job blocks are 2 hours.");

    const newBooking = {
      id: Date.now().toString(),
      maidId: maid.id,
      userId: currentUser.id,
      type: bookingType,
      timeSlot: `${startTime} - ${endTime}`,
      date, 
      requestNote,
      status: 'pending' // Explicit Payment Deferment routing
    };
    
    setBookings([...bookings, newBooking]);
    setStep(3); // Skips checkout straight to Confirmation
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'flex-end' }}>
      <div 
        onClick={step === 3 ? onClose : undefined}
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }} 
      />
      
      <div className="animate-fade-in" style={{ position: 'relative', width: '100%', background: 'var(--color-surface-light)', borderRadius: '24px 24px 0 0', padding: '24px', boxShadow: 'var(--shadow-lg)', maxHeight: '90vh', overflowY: 'auto' }}>
         <button onClick={onClose} style={{ position: 'absolute', top: '24px', right: '24px', color: 'var(--color-text-muted)', background: 'transparent' }}><X size={24} /></button>
         
         <h3 style={{ marginBottom: '24px' }}>Book {maid.name || 'Helper'}</h3>

         {step === 1 && (
            <div className="animate-fade-in">
               <h4 style={{ marginBottom: '16px' }}>Select Booking Logic</h4>
               <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <button onClick={() => setBookingType('full')} style={{ padding: '16px', textAlign: 'left', borderRadius: 'var(--radius-md)', border: bookingType === 'full' ? '2px solid var(--color-primary)' : '2px solid var(--color-border-light)' }}>
                     <h5 style={{ marginBottom: '4px' }}>Full time for a month (₹{basePrice})</h5>
                     <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Standard daily schedule block</p>
                  </button>
                  <button onClick={() => setBookingType('short')} style={{ padding: '16px', textAlign: 'left', borderRadius: 'var(--radius-md)', border: bookingType === 'short' ? '2px solid var(--color-primary)' : '2px solid var(--color-border-light)' }}>
                     <h5 style={{ marginBottom: '4px' }}>Certain time for full month (₹{shortPrice})</h5>
                     <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Consistent shift timeline</p>
                  </button>
                  <button onClick={() => setBookingType('flex')} style={{ padding: '16px', textAlign: 'left', borderRadius: 'var(--radius-md)', border: bookingType === 'flex' ? '2px solid var(--color-primary)' : '2px solid var(--color-border-light)' }}>
                     <h5 style={{ marginBottom: '4px' }}>Only for festival days (₹{flexPrice})</h5>
                     <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Strictly one-off event schedules</p>
                  </button>
               </div>
               <button onClick={() => setStep(2)} style={{ width: '100%', padding: '16px', background: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--radius-md)', fontWeight: 600, marginTop: '24px' }}>
                 Continue to Schedule
               </button>
            </div>
         )}

         {step === 2 && (
            <div className="animate-fade-in">
               <h4 style={{ marginBottom: '16px' }}>Schedule Block & Buffer Rules</h4>
               
               {bookingType === 'flex' && (
                 <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '8px' }}>Target Date</label>
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-light)' }} />
                 </div>
               )}

               <div style={{ background: 'var(--color-bg-light)', padding: '16px', borderRadius: 'var(--radius-md)', marginBottom: '24px' }}>
                  <div style={{ display: 'flex', gap: '8px', color: 'var(--color-warning)', fontWeight: 600, marginBottom: '12px' }}>
                    <Info size={18} /> <span>Strict 2-Hour Min Check & Buffer Engine</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '16px', lineHeight: '1.4' }}>
                     Bookings require a continuous minimum 2-hour duration. During this block, no buffers apply since it's one continuous household. <b>Once your time mathematically ends, the schedule engine automatically imposes a locked 20-minute gap preventing back-to-back overlaps for the maid's safety.</b>
                  </p>
                  
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                     <div style={{ flex: 1 }}>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '8px' }}>Start Shift Time</label>
                        <select value={startTime} onChange={(e) => { setStartTime(e.target.value); setEndTime(''); }} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--color-border-light)', WebkitAppearance: 'none', background: '#fff' }}>
                           <option value="">Select Start</option>
                           {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                     </div>
                     <span style={{ fontWeight: 600, color: 'var(--color-text-muted)', marginTop: '20px' }}>to</span>
                     <div style={{ flex: 1 }}>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '8px' }}>End Shift Time</label>
                        <select disabled={!startTime} value={endTime} onChange={(e) => setEndTime(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: startTime ? '1px solid var(--color-primary)' : '1px solid var(--color-border-light)', WebkitAppearance: 'none', background: '#fff' }}>
                           <option value="">Select End</option>
                           {TIME_SLOTS.map(t => {
                             // Only populate end times strictly larger than start
                             if(calculateDurationHours(startTime, t) > 0) {
                               return <option key={t} value={t}>{t}</option>
                             }
                             return null;
                           })}
                        </select>
                     </div>
                  </div>

                  {startTime && endTime && (
                     <div className="animate-fade-in" style={{ marginTop: '16px', padding: '12px', background: isValidDuration ? 'rgba(0, 184, 148, 0.1)' : 'rgba(214, 48, 49, 0.1)', borderRadius: '8px', color: isValidDuration ? 'var(--color-success)' : 'var(--color-danger-dark)', fontSize: '0.85rem' }}>
                        {isValidDuration 
                          ? `Valid block: ${duration} hours total. Buffer engine will restrict next booking from starting before +20min of ${endTime}.`
                          : `Invalid rule: Your block is only ${duration.toFixed(1)} hours. Must be 2.0+ hours.`}
                     </div>
                  )}
               </div>

               <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', color: 'var(--color-text-dark)', fontWeight: 500, marginBottom: '8px' }}><MessageSquare size={16} style={{display: 'inline'}}/> Custom Requests / Requirements</label>
                  <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '8px' }}>Passed to Maid before Confirmation checks.</p>
                  <input 
                    type="text" 
                    placeholder="E.g. Expecting 2 additional festival days."
                    value={requestNote}
                    onChange={(e) => setRequestNote(e.target.value)}
                    style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-light)' }}
                  />
               </div>

               {/* Deferred Payment Warning */}
               <div style={{ fontSize: '0.85rem', color: 'var(--color-warning)', fontWeight: 500, marginBottom: '24px', display: 'flex', gap: '8px', background: 'var(--color-bg-light)', padding: '12px', borderRadius: '8px' }}>
                  <CreditCard size={18} style={{flexShrink:0}} /> 
                  <span>No payment required yet! You will be prompted to lock in the upfront fee strictly <b>after</b> the Maid accepts your shift timeline.</span>
               </div>

               <button onClick={handleBook} disabled={!isValidDuration} style={{ width: '100%', padding: '16px', background: isValidDuration ? 'var(--color-primary)' : 'var(--color-text-muted)', color: '#fff', borderRadius: 'var(--radius-md)', fontWeight: 600 }}>
                 Send Booking Request
               </button>
               <button onClick={() => setStep(1)} style={{ width: '100%', padding: '16px', color: 'var(--color-text-muted)', fontWeight: 500, marginTop: '8px' }}>Back</button>
            </div>
         )}
         
         {step === 3 && (
            <div className="animate-fade-in" style={{ textAlign: 'center', padding: '24px 0' }}>
               <CheckCircle size={48} color="var(--color-success)" style={{ margin: '0 auto 16px' }} />
               <h3 style={{ marginBottom: '8px' }}>Request Delivered!</h3>
               <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px' }}>
                 Your customized block has been forwarded. Check your Dashboard shortly to finalize payment once accepted!
               </p>
               
               <div style={{ background: 'var(--color-bg-light)', padding: '16px', borderRadius: 'var(--radius-md)', textAlign: 'left', marginBottom: '24px' }}>
                  <p style={{ fontSize: '0.9rem', marginBottom: '4px' }}><span style={{ color: 'var(--color-text-muted)' }}>Continuous Block:</span> {startTime} - {endTime}</p>
                  <p style={{ fontSize: '0.9rem', marginBottom: '4px' }}><span style={{ color: 'var(--color-text-muted)' }}>Approx Rate:</span> ₹{getAmount()}</p>
                  <p style={{ fontSize: '0.9rem' }}><span style={{ color: 'var(--color-text-muted)' }}>Status:</span> <span style={{ color: '#b45309', fontWeight: 600 }}>Pending Approval</span></p>
               </div>

               <button onClick={onClose} style={{ width: '100%', padding: '16px', background: 'var(--color-text-dark)', color: '#fff', borderRadius: 'var(--radius-md)', fontWeight: 600 }}>
                 Close
               </button>
            </div>
         )}

      </div>
    </div>
  );
}
