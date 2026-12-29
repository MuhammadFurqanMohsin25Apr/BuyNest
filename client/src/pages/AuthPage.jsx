import { useMutation } from '@tanstack/react-query';
import { Link, Navigate, useLocation } from 'react-router';
import Field from '../components/ui/Field.jsx';
import GoogleButton from '../features/auth/GoogleButton.jsx';
import { useTitle } from '../hooks/useTitle.js';
import { useAuthStore } from '../stores/authStore.js';

// One component for both forms: they differ by a name field and the wording.
export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { status, login, register } = useAuthStore();
  const location = useLocation();
  const submit = useMutation({ mutationFn: isRegister ? register : login });
  useTitle(isRegister ? 'Create account' : 'Log in');

  // covers both "already logged in" and "just logged in": go back to where the visitor came from
  const from = location.state?.from;
  if (status === 'authed') return <Navigate to={from ? `${from.pathname}${from.search}` : '/'} replace />;

  const onSubmit = (e) => {
    e.preventDefault();
    submit.mutate(Object.fromEntries(new FormData(e.currentTarget)));
  };
  const errors = submit.error?.errors ?? {};

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="text-4xl">{isRegister ? 'Create your account' : 'Welcome back'}</h1>
      <p className="mt-2 text-sm">Anything already in your cart comes with you.</p>

      {/* the key clears typed values and old errors when switching between the two forms */}
      <form key={mode} onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
        {isRegister && <Field label="Name" name="name" autoComplete="name" error={errors.name?.[0]} />}
        <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email?.[0]} />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          hint={isRegister ? 'At least 8 characters, with a letter and a number' : undefined}
          error={errors.password?.[0]}
        />
        {submit.error && !submit.error.errors && (
          <p role="alert" className="text-sm text-rust">{submit.error.message}</p>
        )}
        <button type="submit" disabled={submit.isPending} className="btn btn-primary w-full py-3">
          {submit.isPending ? 'One moment…' : isRegister ? 'Create account' : 'Log in'}
        </button>
      </form>
      <GoogleButton />

      <p className="mt-6 border-t border-line pt-4 text-sm">
        {isRegister ? 'Already have an account? ' : 'New here? '}
        <Link to={isRegister ? '/login' : '/register'} state={location.state} className="underline underline-offset-4">
          {isRegister ? 'Log in' : 'Create one'}
        </Link>
      </p>
    </div>
  );
}
