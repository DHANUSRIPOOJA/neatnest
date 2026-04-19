import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../store/AppContext';
import { Briefcase, MapPin, Clock, ArrowRight } from 'lucide-react';

const SERVICES_LIST = ['Sweeping & Moping', 'Cooking', 'Washing Clothes', 'Babysitting', 'Elder Care', 'Deep Cleaning'];
const SHIFTS_LIST = ['Morning (8AM - 12PM)', 'Afternoon (1PM - 5PM)', 'Evening (6PM - 8PM)'];

export default function MaidSetup() {
  const { updateMaidProfile } = useAppContext();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  
  // Profile State
  const [selectedServices, setSelectedServices] = useState([]);
  const [zone, setZone] = useState('');
  const [selectedShifts, setSelectedShifts] = useState([]);
  const [price, setPrice] = useState(12000); // Base monthly price mock
  const [workType, setWorkType] = useState('Full Time');

  const toggleItem = (list, setList, item) => {
    if (list.includes(item)) setList(list.filter(i => i !== item));
    else setList([...list, item]);
  };

  const handleFinish = () => {
    if (selectedServices.length === 0 || !zone || selectedShifts.length === 0) {
      alert("Please fill all details to proceed.");
      return;
    }
    
    updateMaidProfile({
      services: selectedServices,
      zone,
      availability: selectedShifts,
      price,
      workType
    });

    navigate('/maid/dashboard');
  };

  return (
    <div className="page-wrapper" style={{ justifyContent: 'center' }}>
      <div className="glass animate-fade-in" style={{ borderRadius: 'var(--radius-lg)', padding: '32px' }}>
        <h2 style={{ marginBottom: '8px', textAlign: 'center' }}>Profile Setup</h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '32px', textAlign: 'center' }}>Step {step} of 3</p>
        
        {step === 1 && (
          <div className="animate-fade-in">
             <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}><Briefcase size={20} color="var(--color-primary)"/> Work Commitment Scope</h4>
             <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
                {['Full Time', 'Part Time', 'Festival/Event Only'].map(t => (
                   <button 
                     key={t} 
                     onClick={() => setWorkType(t)} 
                     style={{ flex: 1, padding: '12px 8px', fontSize: '0.85rem', borderRadius: 'var(--radius-md)', border: workType === t ? '2px solid var(--color-primary)' : '1px solid var(--color-border-light)', background: workType === t ? 'var(--color-primary)' : 'transparent', color: workType === t ? '#fff' : 'var(--color-text-dark)', fontWeight: 600, transition: 'var(--transition-fast)' }}>
                     {t}
                   </button>
                ))}
             </div>

             <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}><Briefcase size={20} color="var(--color-primary)"/> Select Your Services</h4>
             <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '32px' }}>
               {SERVICES_LIST.map(service => (
                  <button 
                    key={service}
                    onClick={() => toggleItem(selectedServices, setSelectedServices, service)}
                    style={{ 
                      padding: '12px 16px', borderRadius: 'var(--radius-md)', fontSize: '0.9rem',
                      border: selectedServices.includes(service) ? 'none' : '1px solid var(--color-border-light)',
                      background: selectedServices.includes(service) ? 'var(--color-primary)' : 'var(--color-bg-light)',
                      color: selectedServices.includes(service) ? '#fff' : 'var(--color-text-dark)',
                      transition: 'var(--transition-fast)'
                    }}>
                    {service}
                  </button>
               ))}
             </div>
             <button disabled={selectedServices.length === 0} onClick={() => setStep(2)} style={{ width: '100%', padding: '16px', background: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--radius-md)', fontWeight: 600, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', opacity: selectedServices.length === 0 ? 0.5 : 1 }}>
               Next <ArrowRight size={20} />
             </button>
          </div>
        )}

        {step === 2 && (
          <div className="animate-fade-in">
             <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}><MapPin size={20} color="var(--color-primary)"/> Set Operating Zone</h4>
             <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '16px' }}>What area will you be operating in?</p>
             <div style={{ position: 'relative', marginBottom: '16px' }}>
               <input 
                 type="text" 
                 placeholder="E.g. Indiranagar, Bengaluru"
                 value={zone}
                 onChange={(e) => setZone(e.target.value)}
                 style={{ width: '100%', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-light)' }}
               />
               <button 
                  onClick={() => {
                     if(navigator.geolocation) {
                        navigator.geolocation.getCurrentPosition((pos) => {
                           setZone(`GPS Tagged (Lat: ${pos.coords.latitude.toFixed(4)})`);
                        }, () => alert('Location blocked or unavailable.'));
                     }
                  }}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'var(--color-bg-light)', padding: '6px 12px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                  Use GPS
               </button>
             </div>
             <div style={{ display: 'flex', gap: '12px' }}>
                <button onClick={() => setStep(1)} style={{ padding: '16px', color: 'var(--color-text-muted)', fontWeight: 500 }}>Back</button>
                <button disabled={!zone} onClick={() => setStep(3)} style={{ flex: 1, padding: '16px', background: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--radius-md)', fontWeight: 600 }}>
                  Next
                </button>
             </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-fade-in">
             <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}><Clock size={20} color="var(--color-primary)"/> Daily Availability</h4>
             <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
               {SHIFTS_LIST.map(shift => (
                  <button 
                    key={shift}
                    onClick={() => toggleItem(selectedShifts, setSelectedShifts, shift)}
                    style={{ 
                      padding: '16px', borderRadius: 'var(--radius-md)', textAlign: 'left',
                      border: selectedShifts.includes(shift) ? '2px solid var(--color-primary)' : '2px solid var(--color-border-light)',
                      background: selectedShifts.includes(shift) ? 'rgba(108, 92, 231, 0.05)' : 'transparent',
                    }}>
                    <span style={{ fontWeight: 500, color: selectedShifts.includes(shift) ? 'var(--color-primary-dark)' : 'inherit' }}>{shift}</span>
                  </button>
               ))}
             </div>

             <div style={{ marginBottom: '32px' }}>
               <h4 style={{ marginBottom: '8px' }}>Base Monthly Rate (₹)</h4>
               <input 
                 type="number" 
                 value={price}
                 onChange={(e) => setPrice(Number(e.target.value))}
                 style={{ width: '100%', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-light)', fontWeight: 600, fontSize: '1.2rem' }}
               />
             </div>

             <div style={{ display: 'flex', gap: '12px' }}>
                <button onClick={() => setStep(2)} style={{ padding: '16px', color: 'var(--color-text-muted)', fontWeight: 500 }}>Back</button>
                <button disabled={selectedShifts.length === 0} onClick={handleFinish} style={{ flex: 1, padding: '16px', background: 'var(--color-success)', color: '#fff', borderRadius: 'var(--radius-md)', fontWeight: 600 }}>
                  Start Earning
                </button>
             </div>
          </div>
        )}

      </div>
    </div>
  );
}
