// Store all auth data after login
export const setAuthData = (token, userinfo) => {
  localStorage.setItem('token', token);
  localStorage.setItem('isAuthenticated', 'true');
  localStorage.setItem('userinfo', JSON.stringify(userinfo));
};

// Get stored user info
export const getUserInfo = () => {
  const userinfo = localStorage.getItem('userinfo');
  return userinfo ? JSON.parse(userinfo) : null;
};

// Get token
export const getToken = () => {
  return localStorage.getItem('token');
};

// Check if authenticated
export const isAuthenticated = () => {
  return localStorage.getItem('isAuthenticated') === 'true';
};

// Clear all auth data (for logout)
export const clearAuthData = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('isAuthenticated');
  localStorage.removeItem('userinfo');
};