import React, { createContext, useState, useContext, useEffect } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Mock Database - Blank state
  const [users, setUsers] = useState([]);
  const [maids, setMaids] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [leaveNotices, setLeaveNotices] = useState([]);
  
  // Current Session
  const [currentUser, setCurrentUser] = useState(null); 
  const [role, setRole] = useState(null); // 'user' or 'maid'

  // Persistence
  useEffect(() => {
    const saved = localStorage.getItem('neatnest_state');
    if (saved) {
      const parsed = JSON.parse(saved);
      setUsers(parsed.users || []);
      setMaids(parsed.maids || []);
      setBookings(parsed.bookings || []);
      setLeaveNotices(parsed.leaveNotices || []);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('neatnest_state', JSON.stringify({ users, maids, bookings, leaveNotices }));
  }, [users, maids, bookings, leaveNotices]);

  // Auth Operations
  const signUp = (payload, roleType) => {
    let userRecord = {
       id: Date.now().toString(),
       mobile: payload.mobile,
       username: payload.username,
       password: payload.password, // mock strict plaintext for demo
       role: roleType,
       name: payload.name || `New ${roleType}`,
       isVerified: false,
       reports: 0,
       isSuspended: false
    };

    if (roleType === 'maid') {
       userRecord = {
          ...userRecord,
          setupComplete: false,
          services: [], zone: '', price: 500, openForExtra: false
       };
       setMaids([...maids, userRecord]);
    } else {
       setUsers([...users, userRecord]);
    }
    
    setCurrentUser(userRecord);
    setRole(roleType);
  };

  const login = (username, password, roleType) => {
    const table = roleType === 'maid' ? maids : users;
    const userRecord = table.find(u => u.username === username && u.password === password);
    
    if (userRecord) {
      setCurrentUser(userRecord);
      setRole(roleType);
      return true;
    }
    return false;
  };

  const resetPassword = (mobile, newPassword, roleType) => {
     if (roleType === 'maid') {
        const idx = maids.findIndex(m => m.mobile === mobile);
        if(idx > -1) {
           const modified = [...maids];
           modified[idx].password = newPassword;
           setMaids(modified);
           return true;
        }
     } else {
        const idx = users.findIndex(u => u.mobile === mobile);
        if(idx > -1) {
           const modified = [...users];
           modified[idx].password = newPassword;
           setUsers(modified);
           return true;
        }
     }
     return false;
  };

  const updateMaidProfile = (profileData) => {
     if (currentUser?.role === 'maid') {
        const updatedMaids = maids.map(m => m.id === currentUser.id ? { ...m, ...profileData, setupComplete: true } : m);
        setMaids(updatedMaids);
        setCurrentUser({ ...currentUser, ...profileData, setupComplete: true });
     }
  };

  const logout = () => {
    setCurrentUser(null);
    setRole(null);
  };

  const verifyAadhaar = () => {
    if (currentUser?.role === 'maid') {
       const updatedMaids = maids.map(m => m.id === currentUser.id ? { ...m, isVerified: true, isSuspended: false, reports: 0 } : m);
       setMaids(updatedMaids);
       setCurrentUser({ ...currentUser, isVerified: true, isSuspended: false, reports: 0 });
    }
  };

  return (
    <AppContext.Provider value={{
      users, maids, bookings, leaveNotices,
      currentUser, role,
      signUp, login, resetPassword, logout, verifyAadhaar, updateMaidProfile,
      setBookings, setMaids, setLeaveNotices
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
