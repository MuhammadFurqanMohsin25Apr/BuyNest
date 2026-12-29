import { useEffect, useRef } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '../../api/client.js';
import { useAuthStore } from '../../stores/authStore.js';

const SCRIPT = 'https://accounts.google.com/gsi/client';

// Google's own button; nothing is shown (or downloaded) unless the server has a client id.
export default function GoogleButton() {
  const google = useAuthStore((s) => s.google);
  const signIn = useMutation({ mutationFn: google });
  const { data: clientId } = useQuery({
    queryKey: ['auth', 'config'],
    queryFn: async ({ signal }) => (await api('/auth/config', { signal })).data.googleClientId,
    staleTime: Infinity,
  });
  const box = useRef(null);
  const send = useRef(signIn.mutate);
  send.current = signIn.mutate;

  useEffect(() => {
    if (!clientId) return undefined;
    const draw = () => {
      if (!box.current) return;
      window.google.accounts.id.initialize({ client_id: clientId, callback: (r) => send.current(r.credential) });
      window.google.accounts.id.renderButton(box.current, { theme: 'outline', size: 'large', width: box.current.offsetWidth, text: 'continue_with' });
    };
    if (window.google?.accounts) {
      draw();
      return undefined;
    }
    let script = document.querySelector(`script[src="${SCRIPT}"]`);
    if (!script) {
      script = Object.assign(document.createElement('script'), { src: SCRIPT, async: true });
      document.head.append(script);
    }
    script.addEventListener('load', draw);
    return () => script.removeEventListener('load', draw);
  }, [clientId]);

  if (!clientId) return null;
  return (
    <div className="mt-4">
      <p className="mb-4 text-center text-sm text-bark/70">or</p>
      <div ref={box} className="flex min-h-11 justify-center" />
      {signIn.error && <p role="alert" className="mt-2 text-sm text-rust">{signIn.error.message}</p>}
    </div>
  );
}
