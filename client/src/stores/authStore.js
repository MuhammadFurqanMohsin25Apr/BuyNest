import { create } from 'zustand';
import { api, setUnauthorizedHandler } from '../api/client.js';
import { queryClient } from '../lib/queryClient.js';
import { useGuestCartStore } from './guestCartStore.js';

// status: 'loading' | 'guest' | 'authed' | 'error'
// The token lives in an httpOnly cookie, so JavaScript only ever keeps the user object.
export const useAuthStore = create((set) => {
  const signedIn = ({ data }) => {
    set({ user: data.user, status: 'authed' });
    return data.user;
  };
  // Move the guest cart into the account before the app switches to "logged in",
  // so the first cart request already includes it.
  const mergeGuestCart = async () => {
    const { items, clear } = useGuestCartStore.getState();
    if (!items.length) return;
    try {
      await api('/cart/merge', { method: 'POST', body: { items: items.slice(0, 30) } });
      clear(); // merging twice would double the quantities
    } catch {
      // keep the guest items for the next login rather than losing them or blocking this one
    }
  };
  const authenticate = async (path, body) => {
    const res = await api(path, { method: 'POST', body });
    await mergeGuestCart();
    return signedIn(res);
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
    login: (credentials) => authenticate('/auth/login', credentials),
    register: (details) => authenticate('/auth/register', details),
    google: (credential) => authenticate('/auth/google', { credential }),
    async logout() {
      await api('/auth/logout', { method: 'POST' });
      signedOut();
    },
    signedOut,
  };
});

setUnauthorizedHandler(() => useAuthStore.getState().signedOut());
