'use client';

import React, { useState } from 'react';
import { Building2, CheckCircle2, Link2, Loader2, Mail, Pencil, Phone, User } from 'lucide-react';
import { submitContactInquiry } from '@/lib/api';

export const fieldClass =
  'w-full h-11 pl-3.5 pr-10 rounded-lg border border-[#d9cfae] bg-white text-sm text-charcoal placeholder:text-slate-500 focus:outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 aria-[invalid=true]:border-brand-500 transition';
export const submitClass =
  'h-11 px-8 rounded-lg border-[1.5px] border-forest bg-forest text-ivory text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors hover:bg-white hover:text-forest disabled:opacity-60';

type IconFieldProps = { icon: React.ComponentType<{ className?: string }>; label: string; showLabel?: boolean } & React.InputHTMLAttributes<HTMLInputElement>;

const labelText = (label: string, shown: boolean, required?: boolean) => (
  <span className={shown ? 'block mb-1 text-sm font-medium text-forest' : 'sr-only'}>
    {label}
    {shown && required && <span className="text-[#a8892c]"> *</span>}
  </span>
);

/** Input with a decorative icon on the right. `placeholder` replaces the label inside the box when the label is shown above. */
export function IconField({ icon: Icon, label, showLabel = false, placeholder, ...input }: IconFieldProps) {
  return (
    <label className="block">
      {labelText(label, showLabel, input.required)}
      <span className="relative block">
        <input placeholder={showLabel ? placeholder : `${label}${input.required ? ' *' : ''}`} className={fieldClass} {...input} />
        <Icon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a8892c]" />
      </span>
    </label>
  );
}

const EMPTY = { name: '', company: '', phone: '', email: '', links: '', description: '' };

/** "Become a Vendor": used on Contact Us and in the footer pop-up. Applications land in Admin → Leads. */
export default function VendorForm({ labelled = false }: { labelled?: boolean }) {
  const [form, setForm] = useState(EMPTY);
  const [trap, setTrap] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const bind = (key: keyof typeof EMPTY) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [key]: e.target.value })),
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSending(true);
    const res = await submitContactInquiry({
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      subject: 'Become a Vendor',
      message: `Company: ${form.company.trim()}\nWebsite / social: ${form.links.trim() || '-'}\n\n${form.description.trim() || '-'}`,
      website: trap, // honeypot, not the applicant's website
    });
    setSending(false);
    if (res.ok) {
      setSent(true);
      setForm(EMPTY);
    } else {
      setError(
        res.error === 'rate_limited'
          ? 'Too many messages in a short time. Please wait a minute and try again.'
          : res.error === 'validation'
            ? 'Please check your details, then try again.'
            : 'We could not send your application. Please try again.'
      );
    }
  };

  if (sent) {
    return (
      <p role="status" className="flex items-start gap-3 text-sm text-forest">
        <CheckCircle2 className="w-5 h-5 shrink-0" /> Thank you! Your application is with us and our team will get in touch.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <IconField icon={User} showLabel={labelled} placeholder="First and Last Name" label="Full Name" required maxLength={191} autoComplete="name" {...bind('name')} />
        <IconField icon={Building2} showLabel={labelled} placeholder="Brand or Company Name" label="Company Name" required maxLength={191} autoComplete="organization" {...bind('company')} />
        <IconField icon={Phone} showLabel={labelled} placeholder="eg. 03XX XXXXXXX" label="Phone" required type="tel" minLength={10} maxLength={50} autoComplete="tel" {...bind('phone')} />
        <IconField icon={Mail} showLabel={labelled} placeholder="Email" label="Email" required type="email" maxLength={191} autoComplete="email" {...bind('email')} />
      </div>
      <IconField icon={Link2} showLabel={labelled} placeholder='Enter URLs separated by commas ","' label="Website and/or Social Media Links" maxLength={500} {...bind('links')} />
      <label className="block">
        {labelText('Description', labelled)}
        <span className="relative block">
          <textarea
            placeholder={labelled ? 'Let us know about your brand and the products you would like to showcase on our website/store.' : 'Description'}
            rows={4}
            maxLength={4000}
            className={`${fieldClass} h-auto py-2.5`}
            {...bind('description')}
          />
          <Pencil className="pointer-events-none absolute right-3 top-3 w-4 h-4 text-[#a8892c]" />
        </span>
      </label>
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={e => setTrap(e.target.value)} className="absolute -left-[9999px] w-px h-px" />
      {error && (
        <p role="alert" className="text-sm text-brand-700">
          {error}
        </p>
      )}
      <button type="submit" disabled={sending} className={submitClass}>
        {sending && <Loader2 className="w-4 h-4 animate-spin" />}
        Submit
      </button>
    </form>
  );
}
