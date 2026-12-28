import { create } from 'zustand';
import { api, setUnauthorizedHandler } from '../api/client.js';
import { queryClient } from '../lib/queryClient.js';

// status: 'loading' | 'guest' | 'authed' | 'error'
// The token lives in an httpOnly cookie, so JavaScript only ever keeps the user object.
export const useAuthStore = create((set) => {
  const signedIn = ({ data }) => {
    set({ user: data.user, status: 'authed' });
    return data.user;
  };
  const signedOut = () => {
    queryClient.clear(); // drop cached orders, cart, etc. of the previous user
    set({ user: null, status: 'guest' });
  };

  return {
    user: null,
    status: 'loading',

    async fetchMe() {
      set({ status: 'loading' });
      try {
        signedIn(await api('/auth/me'));
      } catch (err) {
        // only a 401 means "not logged in"; anything else is the server having trouble
        set({ user: null, status: err.status === 401 ? 'guest' : 'error' });
      }
    },
    login: async (credentials) => signedIn(await api('/auth/login', { method: 'POST', body: credentials })),
    register: async (details) => signedIn(await api('/auth/register', { method: 'POST', body: details })),
    async logout() {
      await api('/auth/logout', { method: 'POST' });
      signedOut();
    },
    signedOut,
  };
});

setUnauthorizedHandler(() => useAuthStore.getState().signedOut());
