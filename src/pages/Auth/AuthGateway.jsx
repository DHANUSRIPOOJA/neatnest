import React, { useState } from 'react';
import { Shield, Sparkles, Phone, ArrowRight, UserCircle, Briefcase, User as UserIcon, Lock, Key } from 'lucide-react';
import { useAppContext } from '../../store/AppContext';

export default function AuthGateway() {
  const { login, signUp, resetPassword } = useAppContext();
  const [role, setRole] = useState('user'); 
  const [mode, setMode] = useState('signIn'); // 'signIn', 'signUp', 'forgot'
  
  // Form State
  const [mobile, setMobile] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  // Forgot Password specific
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1 = phone, 2 = otp & new password

  const handleSignIn = (e) => {
    e.preventDefault();
    const success = login(username, password, role);
    if (!success) alert("Invalid username or password for the selected role.");
  };

  const handleSignUp = (e) => {
    e.preventDefault();
    if(mobile && username && password && name) {
       signUp({ mobile, username, password, name }, role);
    }
  };

  const handleForgotTrigger = (e) => {
    e.preventDefault();
    if (mobile.length >= 10) setStep(2);
  };

  const handleReset = (e) => {
    e.preventDefault();
    if (otp && password) {
       const success = resetPassword(mobile, password, role);
       if (success) {
          alert("Password successfully reset! Please sign in.");
          setMode('signIn');
          setStep(1);
          setPassword('');
       } else {
          alert("Phone number not found in our records.");
       }
    }
  };

  return (
    <div className="page-wrapper" style={{ justifyContent: 'center' }}>
      <div className="animate-fade-in" style={{ textAlign: 'center', marginBottom: '32px' }}>
         <div style={{ display: 'inline-flex', padding: '16px', background: 'var(--color-primary-light)', borderRadius: '24px', color: '#fff', marginBottom: '16px' }}>
           <Sparkles size={32} />
         </div>
         <h1 style={{ color: 'var(--color-primary-dark)' }}>NeatNest</h1>
      </div>

      <div className="glass" style={{ borderRadius: 'var(--radius-lg)', padding: '24px' }}>
        
        {/* Role Selection */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '32px' }}>
          <button 
            type="button"
            onClick={() => setRole('user')}
            style={{ 
              flex: 1, padding: '16px', borderRadius: 'var(--radius-md)', 
              border: role === 'user' ? '2px solid var(--color-primary)' : '2px solid transparent',
              background: role === 'user' ? '#fff' : 'var(--color-bg-light)',
              boxShadow: role === 'user' ? 'var(--shadow-sm)' : 'none',
              transition: 'var(--transition-fast)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px'
            }}>
            <UserCircle size={24} color={role === 'user' ? 'var(--color-primary)' : 'var(--color-text-muted)'} />
            <span style={{ fontWeight: 500, color: role === 'user' ? 'var(--color-primary-dark)' : 'var(--color-text-muted)' }}>User</span>
          </button>
          <button 
            type="button"
            onClick={() => setRole('maid')}
            style={{ 
              flex: 1, padding: '16px', borderRadius: 'var(--radius-md)', 
              border: role === 'maid' ? '2px solid var(--color-primary)' : '2px solid transparent',
              background: role === 'maid' ? '#fff' : 'var(--color-bg-light)',
              boxShadow: role === 'maid' ? 'var(--shadow-sm)' : 'none',
              transition: 'var(--transition-fast)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px'
            }}>
            <Briefcase size={24} color={role === 'maid' ? 'var(--color-primary)' : 'var(--color-text-muted)'} />
            <span style={{ fontWeight: 500, color: role === 'maid' ? 'var(--color-primary-dark)' : 'var(--color-text-muted)' }}>Maid</span>
          </button>
        </div>

        {/* Tab Selection */}
        <div style={{ display: 'flex', marginBottom: '24px', borderBottom: '1px solid var(--color-border-light)' }}>
           <button onClick={() => {setMode('signIn'); setStep(1);}} style={{ flex: 1, padding: '12px', borderBottom: mode === 'signIn' ? '2px solid var(--color-primary)' : 'none', fontWeight: mode === 'signIn' ? 600 : 400, color: mode === 'signIn' ? 'var(--color-primary-dark)' : 'var(--color-text-muted)' }}>Sign In</button>
           <button onClick={() => {setMode('signUp'); setStep(1);}} style={{ flex: 1, padding: '12px', borderBottom: mode === 'signUp' ? '2px solid var(--color-primary)' : 'none', fontWeight: mode === 'signUp' ? 600 : 400, color: mode === 'signUp' ? 'var(--color-primary-dark)' : 'var(--color-text-muted)' }}>Sign Up</button>
        </div>


        {/* Sign In Form */}
        {mode === 'signIn' && (
          <form onSubmit={handleSignIn} className="animate-fade-in">
            <div style={{ position: 'relative', marginBottom: '16px' }}>
              <UserIcon size={20} color="var(--color-text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
              <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '100%', padding: '16px 16px 16px 48px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-light)' }} required />
            </div>
            <div style={{ position: 'relative', marginBottom: '8px' }}>
              <Lock size={20} color="var(--color-text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
              <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '100%', padding: '16px 16px 16px 48px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-light)' }} required />
            </div>
            <button type="button" onClick={() => setMode('forgot')} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: '0.85rem', fontWeight: 500, padding: '8px 0', marginBottom: '16px', cursor: 'pointer' }}>Forgot Password?</button>

            <button type="submit" style={{ width: '100%', padding: '16px', borderRadius: 'var(--radius-md)', background: 'var(--color-primary)', color: '#fff', fontSize: '1.1rem', fontWeight: 600, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
              Log In <ArrowRight size={20} />
            </button>
          </form>
        )}

        {/* Sign Up Form */}
        {mode === 'signUp' && (
          <form onSubmit={handleSignUp} className="animate-fade-in">
            <div style={{ position: 'relative', marginBottom: '16px' }}>
              <UserIcon size={20} color="var(--color-text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
              <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} style={{ width: '100%', padding: '16px 16px 16px 48px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-light)' }} required />
            </div>
            <div style={{ position: 'relative', marginBottom: '16px' }}>
              <Phone size={20} color="var(--color-text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
              <input type="tel" placeholder="Mobile Number" value={mobile} onChange={(e) => setMobile(e.target.value)} style={{ width: '100%', padding: '16px 16px 16px 48px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-light)' }} required />
            </div>
            <div style={{ position: 'relative', marginBottom: '16px' }}>
              <UserIcon size={20} color="var(--color-text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
              <input type="text" placeholder="Choose Username" value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '100%', padding: '16px 16px 16px 48px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-light)' }} required />
            </div>
            <div style={{ position: 'relative', marginBottom: '24px' }}>
              <Key size={20} color="var(--color-text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
              <input type="password" placeholder="Create Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '100%', padding: '16px 16px 16px 48px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-light)' }} required />
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '16px', textAlign: 'center' }}>
               {role === 'maid' ? '*You will be prompted for Aadhaar Verification on the next screen.' : '*By creating an account, you agree to NeatNest terms.'}
            </p>
            <button type="submit" style={{ width: '100%', padding: '16px', borderRadius: 'var(--radius-md)', background: 'var(--color-primary)', color: '#fff', fontSize: '1.1rem', fontWeight: 600 }}>
              Create Account
            </button>
          </form>
        )}

        {/* Forgot Password Form */}
        {mode === 'forgot' && (
          <div className="animate-fade-in">
            <h3 style={{ marginBottom: '16px', textAlign: 'center' }}>Reset Password</h3>
            
            {step === 1 ? (
              <form onSubmit={handleForgotTrigger}>
                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '16px', textAlign: 'center' }}>Enter your registered mobile number to receive an OTP.</p>
                <div style={{ position: 'relative', marginBottom: '16px' }}>
                  <Phone size={20} color="var(--color-text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input type="tel" placeholder="Mobile Number" value={mobile} onChange={(e) => setMobile(e.target.value)} style={{ width: '100%', padding: '16px 16px 16px 48px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-light)' }} required />
                </div>
                <button type="submit" style={{ width: '100%', padding: '16px', borderRadius: 'var(--radius-md)', background: 'var(--color-text-dark)', color: '#fff', fontWeight: 600 }}>Send Reset OTP</button>
                <button type="button" onClick={() => setMode('signIn')} style={{ width: '100%', padding: '16px', color: 'var(--color-text-muted)', fontWeight: 500, marginTop: '8px' }}>Cancel</button>
              </form>
            ) : (
              <form onSubmit={handleReset}>
                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '24px', textAlign: 'center' }}>Enter the 4-digit OTP sent to {mobile} and set your new password.</p>
                <div style={{ position: 'relative', marginBottom: '16px' }}>
                  <Shield size={20} color="var(--color-text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input type="text" placeholder="0 0 0 0" maxLength={4} value={otp} onChange={(e) => setOtp(e.target.value)} style={{ width: '100%', padding: '16px 16px 16px 48px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-light)', letterSpacing: '8px' }} required />
                </div>
                <div style={{ position: 'relative', marginBottom: '24px' }}>
                  <Lock size={20} color="var(--color-text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input type="password" placeholder="New Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '100%', padding: '16px 16px 16px 48px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-light)' }} required />
                </div>
                <button type="submit" style={{ width: '100%', padding: '16px', borderRadius: 'var(--radius-md)', background: 'var(--color-primary)', color: '#fff', fontWeight: 600 }}>Save New Password</button>
              </form>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
