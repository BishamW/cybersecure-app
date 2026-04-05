import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [pinVerified, setPinVerified] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    const pinTime = localStorage.getItem('pinVerifiedAt');

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
    }

    // Check if PIN was verified within last 24 hours
    if (pinTime) {
      const diff = (Date.now() - parseInt(pinTime)) / (1000 * 60 * 60);
      if (diff < 24) setPinVerified(true);
    }

    setLoading(false);
  }, []);

  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', authToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setPinVerified(false);
    localStorage.clear();
  };

  const confirmPin = () => {
    setPinVerified(true);
    localStorage.setItem('pinVerifiedAt', Date.now().toString());
  };

  return (
    <AuthContext.Provider value={{
      user, token, pinVerified, loading,
      login, logout, confirmPin, setUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);