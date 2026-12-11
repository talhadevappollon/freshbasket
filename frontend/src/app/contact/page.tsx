'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Mail, MapPin, Pencil, Phone, User } from 'lucide-react';
import PageShell from '@/components/PageShell';
import VendorForm, { IconField, fieldClass, submitClass } from '@/components/VendorForm';
import { useAuth } from '@/context/AuthContext';
import { submitContactInquiry } from '@/lib/api';

type Field = 'name' | 'email' | 'phone' | 'message';
const EMPTY: Record<Field, string> = { name: '', email: '', phone: '', message: '' };

const DIRECTIONS = 'https://www.google.com/maps/search/?api=1&query=Fresh+House+DHA+Karachi';
const card = 'rounded-2xl bg-white p-5 sm:p-7';

export default function ContactPage() {
  const { account } = useAuth();
  const [form, setForm] = useState<Record<Field, string>>(EMPTY);
  const [trap, setTrap] = useState('');
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState('');

  useEffect(() => {
    document.title = 'Contact us — Fresh House';
  }, []);

  // Signed-in customers start with their details filled in
  useEffect(() => {
    if (!account) return;
    setForm(f => ({ ...f, name: f.name || account.name || '', phone: f.phone || account.phone || '', email: f.email || account.email || '' }));
  }, [account]);

  const bind = (field: Field) => ({
    id: `contact-${field}`,
    value: form[field],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm(f => ({ ...f, [field]: e.target.value }));
      if (errors[field]) setErrors(er => ({ ...er, [field]: undefined }));
    },
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': errors[field] ? `contact-${field}-error` : undefined,
  });

  const errorText = (field: Field) =>
    errors[field] ? (
      <p id={`contact-${field}-error`} className="mt-1 text-xs text-brand-700">
        {errors[field]}
      </p>
    ) : null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const found: Partial<Record<Field, string>> = {};
    if (!form.name.trim()) found.name = 'Enter your name.';
    if (form.phone.replace(/\D/g, '').length < 10) found.phone = 'Enter your mobile number, for example 0300 1234567.';
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) found.email = 'Enter a valid email address, or leave it empty.';
    if (form.message.trim().length < 10) found.message = 'Tell us a little more (at least 10 characters).';
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }

    setSending(true);
    const res = await submitContactInquiry({
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || undefined,
      subject: 'Feedback',
      message: form.message.trim(),
      website: trap,
    });
    setSending(false);

    if (res.ok) {
      setSent(res.message || 'Our support team will get in touch with you shortly.');
      setForm(f => ({ ...f, message: '' }));
      return;
    }
    if (res.error === 'validation' && res.fields) {
      const fromServer: Partial<Record<Field, string>> = {};
      (Object.keys(EMPTY) as Field[]).forEach(k => {
        if (res.fields?.[k]?.[0]) fromServer[k] = res.fields[k][0];
      });
      setErrors(fromServer);
      setFormError(Object.keys(fromServer).length ? 'Please check the highlighted fields.' : 'We could not send your message. Please try again.');
      return;
    }
    setFormError(
      res.error === 'rate_limited'
        ? 'Too many messages in a short time. Please wait a minute and try again.'
        : res.error === 'network'
          ? 'We could not reach the store. Check your connection and try again.'
          : 'Something went wrong on our side. Please try again, or message us on WhatsApp.'
    );
  };

  return (
    <PageShell crumb="Contact" surface="bg-[#faf8f3]" className="max-w-[1000px]">
      <h1 className="sr-only">Contact us</h1>

      <a
        href={DIRECTIONS}
        target="_blank"
        rel="noreferrer"
        className="group block mx-auto max-w-xs rounded-2xl bg-white p-7 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-2xl hover:ring-1 hover:ring-gold focus-visible:ring-1 focus-visible:ring-gold focus-visible:-translate-y-2 focus-visible:shadow-2xl"
      >
        <MapPin className="w-14 h-14 mx-auto text-gold" strokeWidth={1.4} aria-hidden="true" />
        <h2 className="mt-3 text-xl font-bold text-forest">DHA Branch</h2>
        <p className="mt-1 text-sm text-charcoal">DHA, Karachi, Pakistan</p>
        <span className="mt-3 inline-block text-sm font-bold text-forest uppercase tracking-wide group-hover:underline underline-offset-4">Get directions</span>
      </a>

      <div className="mt-8 mb-6 grid md:grid-cols-[1fr_1px_1fr] gap-6 items-start">
        <section className={card} aria-labelledby="feedback-title">
          <h2 id="feedback-title" className="mb-4 text-xl font-bold text-forest">
            We&apos;re all ears for your feedback!
          </h2>
          {sent ? (
            <div role="status" className="space-y-3">
              <p className="flex items-start gap-3 text-sm text-forest">
                <CheckCircle2 className="w-5 h-5 shrink-0" /> {sent}
              </p>
              <button type="button" onClick={() => setSent('')} className="text-sm font-bold text-forest underline underline-offset-4 cursor-pointer">
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <IconField icon={User} label="Name" maxLength={191} autoComplete="name" {...bind('name')} />
                  {errorText('name')}
                </div>
                <div>
                  <IconField icon={Mail} label="Email" type="email" maxLength={191} autoComplete="email" {...bind('email')} />
                  {errorText('email')}
                </div>
              </div>
              <div>
                <IconField icon={Phone} label="Phone" type="tel" maxLength={50} autoComplete="tel" {...bind('phone')} />
                {errorText('phone')}
              </div>
              <div>
                <label className="relative block">
                  <span className="sr-only">What&apos;s on your mind?</span>
                  <textarea placeholder="What's on your mind?" rows={4} maxLength={5000} className={`${fieldClass} h-auto py-2.5`} {...bind('message')} />
                  <Pencil className="pointer-events-none absolute right-3 top-3 w-4 h-4 text-[#a8892c]" />
                </label>
                {errorText('message')}
              </div>
              {/* Honeypot for bots: hidden from people and screen readers */}
              <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={e => setTrap(e.target.value)} className="absolute -left-[9999px] w-px h-px" />
              {formError && (
                <p role="alert" className="text-sm text-brand-700">
                  {formError}
                </p>
              )}
              <button type="submit" disabled={sending} className={submitClass}>
                {sending && <Loader2 className="w-4 h-4 animate-spin" />}
                Submit
              </button>
            </form>
          )}
        </section>

        <div aria-hidden="true" className="hidden md:block self-stretch my-4 bg-gold/50" />

        <section className={card} aria-labelledby="vendor-title">
          <h2 id="vendor-title" className="mb-4 text-xl font-bold text-forest">
            Become a Vendor
          </h2>
          <VendorForm />
        </section>
      </div>
    </PageShell>
  );
}
