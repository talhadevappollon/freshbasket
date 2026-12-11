'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { AccountError } from '@/lib/account';

export type AuthFormView = 'login' | 'register';

const inputClass =
  'w-full h-12 px-4 rounded-lg border bg-white text-[15px] text-charcoal placeholder:text-slate-500 focus:outline-none focus:ring-4 transition';
const okInput = 'border-[#d9cfae] hover:border-gold focus:border-forest focus:ring-forest/15';
const badInput = 'border-brand-400 focus:border-brand-500 focus:ring-brand-500/15';

function Field({
  id,
  label,
  error,
  optional,
  hideLabel,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  /** the placeholder is the visible name (Figure 22); screen readers still get the label */
  hideLabel?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'block text-sm font-semibold text-slate-700 mb-1.5'}>
        {label} {optional && <span className="font-normal text-slate-400">(optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[13px] font-medium text-brand-700">
          {error}
        </p>
      )}
    </div>
  );
}

interface Props {
  view: AuthFormView;
  onViewChange: (view: AuthFormView) => void;
  /** Called after a successful sign-in or sign-up */
  onDone: () => void;
  /** Put the cursor in the first field when the form appears or switches tab */
  autoFocus?: boolean;
  headingTag?: 'h1' | 'h2';
  titleId?: string;
  className?: string;
}

/** The sign-in / create-account form, shared by the popup (desktop) and the /login and /register pages (phones). */
export default function AuthForm({ view, onViewChange, onDone, autoFocus = true, headingTag = 'h2', titleId = 'auth-title', className = '' }: Props) {
  const { signIn, signUp, closeAuth } = useAuth();

  const [login, setLogin] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const firstField = useRef<HTMLInputElement>(null);

  // switching between sign in and sign up clears the errors of the other form
  useEffect(() => {
    setError('');
    setFields({});
    if (!autoFocus) return;
    const t = setTimeout(() => firstField.current?.focus(), 60);
    return () => clearTimeout(t);
  }, [view, autoFocus]);

  const fail = (e: unknown) => {
    if (e instanceof AccountError) {
      setFields(e.fields);
      setError(Object.keys(e.fields).length ? '' : e.message);
    } else {
      setError('Something went wrong. Please try again.');
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFields({});

    const local: Record<string, string> = {};
    if (view === 'login') {
      if (!login.trim()) local.login = 'Enter your phone number or email.';
      if (!password) local.password = 'Enter your password.';
    } else {
      if (!name.trim()) local.name = 'Enter your name.';
      if (phone.replace(/\D/g, '').length < 10) local.phone = 'Enter your mobile number, for example 0300 1234567.';
      if (password.length < 6) local.password = 'Your password needs at least 6 characters.';
    }
    if (Object.keys(local).length) {
      setFields(local);
      return;
    }

    setBusy(true);
    try {
      if (view === 'login') await signIn(login.trim(), password);
      else await signUp({ name: name.trim(), phone: phone.trim(), email: email.trim() || undefined, password });
      setPassword('');
      onDone();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const cls = (key: string) => `${inputClass} ${fields[key] ? badInput : okInput}`;
  const describe = (key: string) => (fields[key] ? { 'aria-invalid': true as const, 'aria-describedby': `${key}-error` } : {});
  const Heading = headingTag;

  return (
    <form onSubmit={submit} noValidate className={className}>
      <Heading id={titleId} className="text-center text-2xl font-bold text-forest">
        {view === 'login' ? 'Login' : 'Create account'}
      </Heading>
      <p className="text-center text-sm text-slate-600 mt-1">
        {view === 'login' ? 'Please login using account detail below.' : 'Please fill in your details below.'}
      </p>

      {error && (
        <div role="alert" className="mt-4 flex items-start gap-2.5 rounded-xl bg-brand-50 border border-brand-200 text-brand-800 p-3 text-sm">
          <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-4 space-y-3.5">
        {view === 'login' ? (
          <Field id="login" label="Email or phone number" hideLabel error={fields.login}>
            <input
              id="login"
              ref={firstField}
              value={login}
              onChange={e => setLogin(e.target.value)}
              autoComplete="username"
              inputMode="email"
              placeholder="Email or phone number"
              className={cls('login')}
              {...describe('login')}
            />
          </Field>
        ) : (
          <>
            <Field id="name" label="Full name" error={fields.name}>
              <input id="name" ref={firstField} value={name} onChange={e => setName(e.target.value)} autoComplete="name" placeholder="Hamza Tariq" className={cls('name')} {...describe('name')} />
            </Field>
            <Field id="phone" label="Mobile number" error={fields.phone}>
              <input id="phone" type="tel" inputMode="tel" value={phone} onChange={e => setPhone(e.target.value)} autoComplete="tel" placeholder="0300 1234567" className={cls('phone')} {...describe('phone')} />
            </Field>
            <Field id="email" label="Email" optional error={fields.email}>
              <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="hamza@example.com" className={cls('email')} {...describe('email')} />
            </Field>
          </>
        )}

        <Field id="password" label="Password" hideLabel={view === 'login'} error={fields.password}>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete={view === 'login' ? 'current-password' : 'new-password'}
              placeholder={view === 'login' ? 'Password' : 'At least 6 characters'}
              className={`${cls('password')} pr-12`}
              {...describe('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword(v => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </Field>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="submit"
          disabled={busy}
          className="h-11 px-8 rounded-lg border-[1.5px] border-forest bg-forest text-ivory hover:bg-white hover:border-gold hover:text-forest disabled:opacity-70 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          {busy && <Loader2 className="w-4 h-4 animate-spin" />}
          {busy ? 'Please wait…' : view === 'login' ? 'Sign In' : 'Create account'}
        </button>
        {view === 'login' && (
          <Link
            href={`/forgot-password${login.includes('@') ? `?email=${encodeURIComponent(login.trim())}` : ''}`}
            onClick={closeAuth}
            className="inline-flex h-9 items-center text-sm text-forest hover:underline underline-offset-4"
          >
            Forgot your password?
          </Link>
        )}
      </div>

      <p className={`mt-4 text-sm text-slate-600 ${view === 'login' ? '' : 'text-center'}`}>
        {view === 'register' && 'Already have an account? '}
        <button
          type="button"
          onClick={() => onViewChange(view === 'login' ? 'register' : 'login')}
          className="h-9 font-bold text-forest underline underline-offset-4 cursor-pointer"
        >
          {view === 'login' ? 'Create account' : 'Sign in'}
        </button>
      </p>
      <p className="mt-1 text-center text-xs text-slate-500">You can still order without an account. Cash on delivery either way.</p>
    </form>
  );
}
