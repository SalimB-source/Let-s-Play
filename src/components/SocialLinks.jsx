import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';

// Comptes officiels de Let’s Play : accueil et pied de page.
const socials = [
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/letsplay.officiel/',
    path: <><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="18" cy="6" r="1" /></>,
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@letsplay.officiel',
    path: <><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.5 12 3.5 12 3.5s-7.505 0-9.377.55A3.016 3.016 0 0 0 .501 6.186 31.247 31.247 0 0 0 0 12a31.247 31.247 0 0 0 .501 5.814 3.016 3.016 0 0 0 2.122 2.136C4.495 20.5 12 20.5 12 20.5s7.505 0 9.376-.55a3.016 3.016 0 0 0 2.122-2.136A31.247 31.247 0 0 0 24 12a31.247 31.247 0 0 0-.502-5.814Z" /><path className="hero-social-play" d="m9.6 15.9 6.3-3.9-6.3-3.9v7.8Z" /></>,
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/letsplay.officiel/',
    path: <path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2v2.3H7.7v3.1h2.7v8h3.1Z" />,
  },
  {
    name: 'TikTok',
    href: 'https://www.tiktok.com/@letsplay.officiel',
    path: <path d="M19.6 6.5a5.4 5.4 0 0 1-3.3-3.3A6.4 6.4 0 0 1 16 1h-4v14.2a2.8 2.8 0 1 1-2-2.7V8.4a7 7 0 1 0 6 6.9V8.1a9.3 9.3 0 0 0 5.4 1.7V5.9c-.6 0-1.2-.1-1.8-.4Z" />,
  },
];

const LABELS = {
  fr: 'Réseaux sociaux de Let’s Play',
  en: 'Let’s Play social media links',
  ar: 'روابط Let’s Play على مواقع التواصل',
};

export default function SocialLinks({ className = 'hero-socials' }) {
  const { lang } = useLanguage();
  return (
    <nav className={className} aria-label={LABELS[lang] || LABELS.fr}>
      {socials.map((social) => (
        <a
          className={`hero-social-link hero-social-link--${social.name.toLowerCase()}`}
          key={social.name}
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${social.name} — Let’s Play Official`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{social.path}</svg>
        </a>
      ))}
    </nav>
  );
}
