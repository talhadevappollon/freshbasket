/**
 * Fresh House social accounts for the footer's "Connect with us" row.
 * Every icon is shown; one with an empty URL is not clickable until the address is filled in here.
 */
export interface SocialLink {
  key: 'facebook' | 'instagram' | 'tiktok' | 'linkedin' | 'youtube' | 'x' | 'whatsapp';
  label: string;
  url: string;
}

export const SOCIAL_LINKS: SocialLink[] = [
  { key: 'tiktok', label: 'TikTok', url: '' },
  { key: 'instagram', label: 'Instagram', url: '' },
  { key: 'facebook', label: 'Facebook', url: '' },
  { key: 'linkedin', label: 'LinkedIn', url: '' },
  { key: 'youtube', label: 'YouTube', url: '' },
  { key: 'x', label: 'X (Twitter)', url: '' },
  { key: 'whatsapp', label: 'WhatsApp', url: 'https://wa.me/923001234567' },
];
