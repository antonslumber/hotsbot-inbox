import { defineFrontComponent } from 'twenty-sdk/define';
import React, { useState, useMemo, useEffect, useLayoutEffect, useCallback } from 'react';
import {
  APP_DISPLAY_NAME,
  MAIN_PAGE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';
import {
  IconSearch,
  IconSparkles,
  IconRobot,
  IconUser,
  IconSend,
  IconCheck,
  IconPlus,
  IconBuildingSkyscraper,
  IconEdit,
  IconExternalLink,
  IconArrowLeft,
  IconMessage,
  IconMail,
  IconPhone,
  IconTrash,
} from 'twenty-ui/icon';
import { Channel, CompanyFullRecord, Conversation, ConversationStatus, CurrentAgentProfile, Message, PersonFullRecord } from './types';
import { hotsbotCrm } from './crm-service';
import { INITIAL_CONVERSATIONS } from './mock-data';
import { formatTo24HourTime } from './time-utils';

// --- Dynamic Chat Date Formatter ---
function formatChatDate(dateInput?: string | Date): string {
  if (!dateInput) return 'Bugün';
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(d.getTime())) return 'Bugün';

  const now = new Date();
  const isToday =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    d.getDate() === yesterday.getDate() &&
    d.getMonth() === yesterday.getMonth() &&
    d.getFullYear() === yesterday.getFullYear();

  const monthsAz = [
    'Yanvar',
    'Fevral',
    'Mart',
    'Aprel',
    'May',
    'İyun',
    'İyul',
    'Avqust',
    'Sentyabr',
    'Oktyabr',
    'Noyabr',
    'Dekabr',
  ];

  const day = d.getDate();
  const month = monthsAz[d.getMonth()];
  const year = d.getFullYear();

  if (isToday) {
    return `Bugün, ${day} ${month} ${year}`;
  }
  if (isYesterday) {
    return `Dünən, ${day} ${month} ${year}`;
  }
  return `${day} ${month} ${year}`;
}

// --- Official Vector Logo Icons (Replaces all channel emojis) ---
export const WhatsAppLogo: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }}
  >
    <circle cx="12" cy="12" r="12" fill="#25D366" />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M17.5 14.38c-.28-.14-1.63-.8-1.88-.9-.25-.09-.44-.14-.62.14-.19.28-.72.9-.88 1.09-.16.19-.32.21-.59.07-.28-.14-1.17-.43-2.23-1.37-.82-.73-1.38-1.63-1.54-1.9-.16-.28-.02-.43.12-.57.13-.13.28-.32.42-.48.14-.16.19-.28.28-.46.09-.18.05-.35-.02-.49-.07-.14-.62-1.5-.85-2.05-.23-.55-.46-.47-.63-.48-.16-.01-.35-.01-.53-.01-.19 0-.49.07-.75.35-.26.28-.98.96-.98 2.34 0 1.38 1 2.71 1.14 2.9.14.18 1.99 3.03 4.81 4.25.67.29 1.2.46 1.61.59.68.22 1.3.19 1.79.11.55-.08 1.68-.69 1.92-1.35.24-.66.24-1.23.17-1.35-.07-.12-.26-.19-.54-.33z"
      fill="#FFFFFF"
    />
  </svg>
);

export const TelegramLogo: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }}
  >
    <circle cx="12" cy="12" r="12" fill="#24A1DE" />
    <path
      d="M5.3 11.7l11.4-4.8c.5-.2 1 .1.8.7l-2 9.4c-.1.6-.6.8-1.1.5l-3.2-2.4-1.5 1.5c-.2.2-.4.4-.8.4l.2-3.1 5.6-5.1c.2-.2 0-.4-.3-.2l-7 4.4-3-.9c-.6-.2-.6-.6.2-.9z"
      fill="#FFFFFF"
    />
  </svg>
);

export const InstagramLogo: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{
      flexShrink: 0,
      display: 'inline-block',
      verticalAlign: 'middle',
      borderRadius: Math.max(3, Math.round(size * 0.24)),
    }}
  >
    <defs>
      <linearGradient id="hotsbot-ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#f09433" />
        <stop offset="25%" stopColor="#e6683c" />
        <stop offset="50%" stopColor="#dc2743" />
        <stop offset="75%" stopColor="#cc2366" />
        <stop offset="100%" stopColor="#bc1888" />
      </linearGradient>
    </defs>
    <rect width="24" height="24" rx="6" fill="url(#hotsbot-ig-grad)" />
    <rect x="5" y="5" width="14" height="14" rx="4" stroke="#FFFFFF" strokeWidth="1.8" fill="none" />
    <circle cx="12" cy="12" r="3.4" stroke="#FFFFFF" strokeWidth="1.8" fill="none" />
    <circle cx="15.8" cy="8.2" r="1" fill="#FFFFFF" />
  </svg>
);

export const WebLogo: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }}
  >
    <circle cx="12" cy="12" r="12" fill="#0F172A" />
    <circle cx="12" cy="12" r="6.8" stroke="#FFFFFF" strokeWidth="1.4" fill="none" />
    <ellipse cx="12" cy="12" rx="3.2" ry="6.8" stroke="#FFFFFF" strokeWidth="1.3" fill="none" />
    <path d="M5.5 12h13" stroke="#FFFFFF" strokeWidth="1.4" />
  </svg>
);

export const FacebookLogo: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }}
  >
    <circle cx="12" cy="12" r="12" fill="#1877F2" />
    <path
      d="M15.1 12.6l.5-3.3h-3.2V7.2c0-.9.3-1.6 1.6-1.6h1.7V2.7c-.3 0-1.4-.1-2.6-.1-2.6 0-4.3 1.6-4.3 4.5v2.2H6v3.3h2.8v8.4c.6.1 1.1.1 1.7.1s1.2 0 1.8-.1v-8.4h2.8z"
      fill="#FFFFFF"
    />
  </svg>
);

export const LinkedInLogo: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }}
  >
    <rect width="24" height="24" rx="4" fill="#0A66C2" />
    <path
      d="M7.1 9.3H4.6V18h2.5V9.3zM5.8 5.7c-.8 0-1.5.7-1.5 1.5s.7 1.5 1.5 1.5 1.5-.7 1.5-1.5-.7-1.5-1.5-1.5zM19.4 13.4c0-2.6-1.4-3.8-3.3-3.8-1.5 0-2.2.8-2.6 1.4v-1.2h-2.5c.03.7 0 8.2 0 8.2h2.5v-4.6c0-.2 0-.5.1-.7.2-.5.7-1.1 1.5-1.1 1.1 0 1.5.8 1.5 2v4.4h2.5v-4.6z"
      fill="#FFFFFF"
    />
  </svg>
);

export const TikTokLogo: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }}
  >
    <circle cx="12" cy="12" r="12" fill="#0F172A" />
    <path
      d="M15.8 7.5a3.5 3.5 0 0 0 2.5 1.1v2.2a5.7 5.7 0 0 1-2.5-.6v4.6a4.3 4.3 0 1 1-4.3-4.3c.2 0 .5 0 .7.1v2.3a2.1 2.1 0 1 0 1.4 2V5.5h2.2v2z"
      fill="#FFFFFF"
    />
  </svg>
);

// --- Official Brand Channel Icon Component ---
const ChannelIcon: React.FC<{ channel: Channel; size?: number }> = ({ channel, size = 16 }) => {
  switch (channel) {
    case 'instagram':
      return <InstagramLogo size={size} />;
    case 'whatsapp':
      return <WhatsAppLogo size={size} />;
    case 'telegram':
      return <TelegramLogo size={size} />;
    case 'facebook':
      return <FacebookLogo size={size} />;
    case 'tiktok':
      return <TikTokLogo size={size} />;
    case 'web':
    default:
      return <WebLogo size={size} />;
  }
};

// Twenty-Style Status Chip
const StatusChip: React.FC<{ status: ConversationStatus }> = ({ status }) => {
  switch (status) {
    case 'needs_human':
      return (
        <span
          style={{
            background: '#FDF2F2',
            color: '#991B1B',
            border: '1px solid #F87171',
            fontSize: '11px',
            fontWeight: 500,
            padding: '1px 6px',
            borderRadius: '4px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#EF4444' }} />
          İnsan Gözləyir
        </span>
      );
    case 'ai_active':
      return (
        <span
          style={{
            background: '#F5F3FF',
            color: '#6D28D9',
            border: '1px solid #DDD6FE',
            fontSize: '11px',
            fontWeight: 500,
            padding: '1px 6px',
            borderRadius: '4px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#8B5CF6' }} />
          AI Aktiv
        </span>
      );
    case 'assigned':
      return (
        <span
          style={{
            background: '#F0F9FF',
            color: '#0369A1',
            border: '1px solid #BAE6FD',
            fontSize: '11px',
            fontWeight: 500,
            padding: '1px 6px',
            borderRadius: '4px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#0EA5E9' }} />
          Təhvil verilib
        </span>
      );
    case 'resolved':
      return (
        <span
          style={{
            background: '#F0FDF4',
            color: '#15803D',
            border: '1px solid #BBF7D0',
            fontSize: '11px',
            fontWeight: 500,
            padding: '1px 6px',
            borderRadius: '4px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#22C55E' }} />
          Tamamlandı
        </span>
      );
  }
};

// Twenty-Style User Avatar with Pastel Colors & Photo Support
const CustomerAvatar: React.FC<{ name: string; avatarUrl?: string; size?: number }> = ({ name, avatarUrl, size = 32 }) => {
  const [imageError, setImageError] = useState(false);

  if (avatarUrl && !imageError) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        onError={() => setImageError(true)}
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          objectFit: 'cover',
          flexShrink: 0,
        }}
      />
    );
  }

  const colors = ['#EDE9FE', '#E0F2FE', '#FCE7F3', '#FEF3C7', '#DCFCE7'];
  const textColors = ['#5B21B6', '#0369A1', '#9D174D', '#92400E', '#166534'];
  const index = Math.abs((name || 'U').charCodeAt(0) || 0) % colors.length;

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: colors[index],
        color: textColors[index],
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.42,
        fontWeight: 600,
        flexShrink: 0,
        userSelect: 'none',
      }}
    >
      {(name || 'U').slice(0, 1).toUpperCase()}
    </div>
  );
};

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleString('az-AZ', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  } catch {
    return String(dateStr);
  }
}

// Converts links, emails, @handles, and phone numbers to clickable <a> elements opening in a new tab
const RichTextWithLinks: React.FC<{
  text: string;
  isCustomer?: boolean;
  style?: React.CSSProperties;
}> = ({ text, isCustomer = false, style }) => {
  if (!text) return null;

  const regex = /((?:https?:\/\/|www\.)[^\s]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|@[a-zA-Z0-9_.]+|\+994[\s-]?[0-9]{2}[\s-]?[0-9]{3}[\s-]?[0-9]{2}[\s-]?[0-9]{2}|\+?[0-9]{1,3}[\s-][0-9]{3}[\s-][0-9]{3}[\s-][0-9]{4}|\+?[0-9]{10,13}|(?:[a-zA-Z0-9-]+\.)+(?:az|com|org|net|io|co|app|ai|me)(?:\/[^\s]*)?)/gi;

  const elements: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let loopLimit = 200;

  while ((match = regex.exec(text)) !== null) {
    if (--loopLimit <= 0) break;

    if (match.index > lastIndex) {
      elements.push(text.slice(lastIndex, match.index));
    }

    const rawMatch = match[0];
    if (!rawMatch || rawMatch.length === 0) {
      regex.lastIndex++;
      continue;
    }

    const punctuationMatch = rawMatch.match(/^(.*?)([.,;:!?)]*)$/);
    const cleanMatch = punctuationMatch ? punctuationMatch[1] : rawMatch;
    const trailingPunc = punctuationMatch ? punctuationMatch[2] : '';

    let href = '';
    if (cleanMatch.startsWith('@')) {
      href = `https://instagram.com/${cleanMatch.slice(1)}`;
    } else if (cleanMatch.includes('@')) {
      href = `mailto:${cleanMatch}`;
    } else if (cleanMatch.startsWith('http://') || cleanMatch.startsWith('https://')) {
      href = cleanMatch;
    } else if (cleanMatch.startsWith('www.')) {
      href = `https://${cleanMatch}`;
    } else if (/^[a-zA-Z0-9-]+\.(?:az|com|org|net|io|co|app|ai|me)/i.test(cleanMatch)) {
      href = `https://${cleanMatch}`;
    } else if (cleanMatch.startsWith('+') || cleanMatch.replace(/[^0-9]/g, '').length >= 9) {
      href = `tel:${cleanMatch.replace(/[^0-9+]/g, '')}`;
    }

    if (href) {
      elements.push(
        <a
          key={`${match.index}-${elements.length}`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: isCustomer ? '#2563EB' : '#93C5FD',
            textDecoration: 'underline',
            textUnderlineOffset: '2px',
            wordBreak: 'break-all',
            cursor: 'pointer',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {cleanMatch}
        </a>
      );
    } else {
      elements.push(cleanMatch);
    }

    if (trailingPunc) {
      elements.push(trailingPunc);
    }

    lastIndex = regex.lastIndex;
    if (lastIndex <= match.index) {
      regex.lastIndex = match.index + 1;
      lastIndex = regex.lastIndex;
    }
  }

  if (lastIndex < text.length) {
    elements.push(text.slice(lastIndex));
  }

  return <span style={style}>{elements}</span>;
};

// ==========================================
// MEDIA ATTACHMENT VIEWER (Audio, Image, Video)
// ==========================================
function isAudioUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const clean = url.trim().toLowerCase().split('?')[0];
  return (
    /\.(mp3|wav|ogg|oga|m4a|aac|opus|weba|flac)$/i.test(clean) ||
    url.startsWith('data:audio/') ||
    clean.includes('/audio/') ||
    clean.includes('/voice/') ||
    url.includes('audio=true') ||
    url.includes('format=audio') ||
    url.includes('type=audio') ||
    // Telegram / WhatsApp voice files from R2 (e.g. AwACAgQAAxkBAAIB...)
    (clean.includes('.r2.dev/') && /AwACAg[A-Za-z0-9_-]+/i.test(clean))
  );
}

function isVideoUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const clean = url.trim().toLowerCase().split('?')[0];
  return (
    /\.(mp4|webm|mov|m4v|mkv|avi|ogv)$/i.test(clean) ||
    url.startsWith('data:video/') ||
    clean.includes('/video/') ||
    url.includes('video=true') ||
    url.includes('format=video') ||
    url.includes('type=video')
  );
}

function isImageUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const clean = url.trim().toLowerCase().split('?')[0];
  return (
    /\.(png|jpe?g|gif|webp|svg|bmp|ico|heic)$/i.test(clean) ||
    url.startsWith('data:image/') ||
    clean.includes('/image/') ||
    clean.includes('/images/') ||
    clean.includes('/photo/') ||
    clean.includes('/photos/') ||
    url.includes('image=true') ||
    url.includes('format=image') ||
    url.includes('type=image')
  );
}

function isMediaUrlString(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return isImageUrl(trimmed) || isVideoUrl(trimmed) || isAudioUrl(trimmed);
  }
  return false;
}

function getFileNameFromUrl(url: string): string {
  try {
    const pathname = new URL(url).pathname;
    const parts = pathname.split('/').filter(Boolean);
    if (parts.length > 0) {
      return decodeURIComponent(parts[parts.length - 1]);
    }
  } catch { }
  return 'Fayl əlavəsi';
}

const MediaAttachmentViewer: React.FC<{
  url?: string;
  isCustomer?: boolean;
}> = ({ url, isCustomer = false }) => {
  const [imageError, setImageError] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [audioFallbackSrc, setAudioFallbackSrc] = useState<string | null>(null);

  if (!url || typeof url !== 'string') return null;
  const cleanUrl = url.trim();
  if (!cleanUrl) return null;

  // 1. Audio Media: Mirror directly as audio player
  if (isAudioUrl(cleanUrl)) {
    // Generate alternate URL candidate if URL ends in .oga but R2 key has no extension (or vice versa)
    const baseWithoutOga = cleanUrl.replace(/\.oga$/i, '');
    const hasOgaExt = /\.oga$/i.test(cleanUrl);
    const candidateUrls = hasOgaExt ? [cleanUrl, baseWithoutOga] : [cleanUrl, cleanUrl + '.oga'];

    const effectiveSrc = audioFallbackSrc || cleanUrl;

    return (
      <div
        style={{
          marginTop: '6px',
          background: isCustomer ? '#F1F5F9' : 'rgba(255, 255, 255, 0.15)',
          padding: '8px 10px',
          borderRadius: '8px',
          border: isCustomer ? '1px solid #E2E8F0' : '1px solid rgba(255, 255, 255, 0.25)',
          maxWidth: '320px',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', fontWeight: 600, color: isCustomer ? '#475569' : '#FFFFFF' }}>
            <span>🎙️</span>
            <span>Səsli Mesaj (Audio)</span>
          </div>
          <a
            href={effectiveSrc}
            target="_blank"
            rel="noopener noreferrer"
            download
            title="Səs faylını yüklə və ya yeni tabda aç"
            style={{
              fontSize: '10.5px',
              color: isCustomer ? '#2563EB' : '#DBEAFE',
              textDecoration: 'underline',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '2px',
            }}
          >
            <span>Yüklə</span>
            <IconExternalLink size={10} />
          </a>
        </div>

        <audio
          controls
          preload="metadata"
          key={effectiveSrc}
          onError={() => {
            // If primary URL errored and we haven't tried alternate yet, try the alternative
            if (!audioFallbackSrc && candidateUrls[1] && candidateUrls[1] !== cleanUrl) {
              setAudioFallbackSrc(candidateUrls[1]);
            } else {
              setAudioError(true);
            }
          }}
          style={{
            width: '100%',
            height: '36px',
            borderRadius: '18px',
            outline: 'none',
          }}
        >
          <source src={effectiveSrc} type="audio/ogg; codecs=opus" />
          <source src={effectiveSrc} type="audio/ogg" />
          <source src={effectiveSrc} type="audio/opus" />
          <source src={effectiveSrc} type="audio/webm" />
          <source src={effectiveSrc} />
          Brauzeriniz bu audio formatını birbaşa dəstəkləmir.
        </audio>

        {audioError && (
          <div style={{ marginTop: '4px', fontSize: '10.5px', color: isCustomer ? '#B91C1C' : '#FCA5A5' }}>
            Səs faylını oxutmaq mümkün olmadı. Zəhmət olmasa yuxarıdakı "Yüklə" linkinə klikləyin.
          </div>
        )}
      </div>
    );
  }

  // 2. Video Media: Mirror directly as video player
  if (isVideoUrl(cleanUrl) && !videoError) {
    return (
      <div style={{ marginTop: '6px', maxWidth: '380px' }}>
        <video
          controls
          preload="metadata"
          src={cleanUrl}
          onError={() => setVideoError(true)}
          style={{
            width: '100%',
            maxHeight: '300px',
            borderRadius: '8px',
            display: 'block',
            backgroundColor: '#000000',
            boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
          }}
        />
      </div>
    );
  }

  // 3. Visual / Image Media: Mirror directly as image viewer
  if (isImageUrl(cleanUrl) || (!isVideoUrl(cleanUrl) && !isAudioUrl(cleanUrl) && !imageError)) {
    return (
      <div style={{ marginTop: '6px', maxWidth: '380px' }}>
        <a
          href={cleanUrl}
          target="_blank"
          rel="noopener noreferrer"
          title="Şəkli tam ölçüdə açmaq üçün klikləyin"
          style={{ display: 'block', textDecoration: 'none' }}
        >
          <img
            src={cleanUrl}
            alt="Əlavə edilmiş şəkil"
            loading="lazy"
            onError={() => setImageError(true)}
            style={{
              maxWidth: '100%',
              maxHeight: '300px',
              borderRadius: '8px',
              objectFit: 'contain',
              display: imageError ? 'none' : 'block',
              border: isCustomer ? '1px solid #E2E8F0' : '1px solid rgba(255,255,255,0.2)',
              boxShadow: '0 2px 5px rgba(0,0,0,0.08)',
              cursor: 'zoom-in',
              transition: 'transform 0.15s ease',
            }}
          />
        </a>
      </div>
    );
  }

  // 4. Fallback: Document / General File Link
  return (
    <div
      style={{
        marginTop: '6px',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 12px',
        borderRadius: '8px',
        background: isCustomer ? '#F8FAFC' : 'rgba(255,255,255,0.15)',
        border: isCustomer ? '1px solid #E2E8F0' : '1px solid rgba(255,255,255,0.25)',
        color: isCustomer ? '#1E293B' : '#FFFFFF',
        maxWidth: '100%',
        boxSizing: 'border-box',
      }}
    >
      <span style={{ fontSize: '16px' }}>📎</span>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontSize: '12px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>
          {getFileNameFromUrl(cleanUrl)}
        </div>
        <div style={{ fontSize: '10px', opacity: 0.8 }}>Fayl əlavəsi</div>
      </div>
      <a
        href={cleanUrl}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          padding: '4px 10px',
          borderRadius: '4px',
          backgroundColor: isCustomer ? '#EFF6FF' : '#FFFFFF',
          color: isCustomer ? '#2563EB' : '#1D4ED8',
          fontSize: '11px',
          fontWeight: 600,
          textDecoration: 'none',
          flexShrink: 0,
        }}
      >
        Aç ↗
      </a>
    </div>
  );
};

// ==========================================
// DEDICATED SEPARATE CRM PERSON VIEW
// ==========================================
const PersonViewPage: React.FC<{
  person: PersonFullRecord | null;
  isLoading: boolean;
  onBack: (targetConvId?: string) => void;
  onOpenCompany: (companyId: string) => void;
  onEdit: () => void;
  isMobile?: boolean;
}> = ({ person, isLoading, onBack, onOpenCompany, onEdit, isMobile = false }) => {
  if (isLoading || !person) {
    return (
      <div style={{ padding: '32px', textAlign: 'center', color: '#6B7280', fontSize: '14px', background: '#FFFFFF', height: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <button
            onClick={() => onBack()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: isMobile ? '4px 8px' : '6px 12px',
              background: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 500,
              color: '#374151',
              cursor: 'pointer',
            }}
          >
            <IconArrowLeft size={14} color="#374151" />
            <span>{isMobile ? 'Geri' : 'İnboksa Qayıt'}</span>
          </button>
        </div>
        <div>Məlumatlar yüklənir...</div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#F9FAFB', overflowY: 'auto', overflowX: 'hidden', width: '100%', minWidth: 0 }}>
      {/* Top Navbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: isMobile ? '8px 12px' : '10px 24px',
          background: '#FFFFFF',
          borderBottom: '1px solid #E5E7EB',
          flexShrink: 0,
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '6px' : '12px', minWidth: 0, flex: 1 }}>
          <button
            onClick={() => onBack()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: isMobile ? '4px 8px' : '6px 12px',
              background: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 500,
              color: '#374151',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              flexShrink: 0,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F3F4F6')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
          >
            <IconArrowLeft size={14} color="#374151" />
            <span>{isMobile ? 'Geri' : 'İnboksa Qayıt'}</span>
          </button>
          <div style={{ height: '16px', width: '1px', background: '#E5E7EB' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: isMobile ? '12px' : '13px', minWidth: 0, overflow: 'hidden' }}>
            {!isMobile && <span style={{ color: '#6B7280' }}>CRM Şəxslər</span>}
            {!isMobile && <span style={{ color: '#9CA3AF' }}>/</span>}
            <span style={{ fontWeight: 600, color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{person.fullName}</span>
          </div>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 500,
              padding: '1px 6px',
              borderRadius: '12px',
              backgroundColor: person.deletedAt ? '#FEE2E2' : '#ECFDF5',
              color: person.deletedAt ? '#DC2626' : '#059669',
              border: person.deletedAt ? '1px solid #FECACA' : '1px solid #A7F3D0',
              flexShrink: 0,
            }}
          >
            {person.deletedAt ? 'Silinib' : 'Aktiv'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '6px' : '8px', flexShrink: 0 }}>
          <button
            onClick={onEdit}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: isMobile ? '4px 8px' : '6px 12px',
              background: '#F5F3FF',
              border: '1px solid #DDD6FE',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 500,
              color: '#6D28D9',
              cursor: 'pointer',
            }}
          >
            <IconEdit size={13} color="#6D28D9" />
            <span>{isMobile ? 'Redaktə' : 'Redaktə et'}</span>
          </button>
          {person.id && !person.id.startsWith('conv_') && (
            <a
              href={`/objects/people/${person.id}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: isMobile ? '4px 8px' : '6px 12px',
                background: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 500,
                color: '#374151',
                textDecoration: 'none',
              }}
            >
              <span>{isMobile ? 'CRM' : 'CRM-də Aç'}</span>
              <IconExternalLink size={12} color="#6B7280" />
            </a>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ padding: isMobile ? '12px 10px' : '24px', maxWidth: '1200px', width: '100%', margin: '0 auto', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: isMobile ? '12px' : '20px' }}>
        {/* Profile Header Card */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: '10px',
            padding: isMobile ? '14px' : '20px',
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            alignItems: isMobile ? 'flex-start' : 'center',
            justifyContent: 'space-between',
            gap: isMobile ? '12px' : '16px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '12px' : '16px', minWidth: 0, width: '100%' }}>
            <CustomerAvatar name={person.fullName} avatarUrl={person.avatarUrl} size={isMobile ? 48 : 64} />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: isMobile ? '16px' : '20px', fontWeight: 600, color: '#111827', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ wordBreak: 'break-word' }}>{person.fullName}</span>
                {person.jobTitle && (
                  <span style={{ fontSize: '12px', fontWeight: 400, color: '#6B7280' }}>
                    • {person.jobTitle}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '6px' : '10px', marginTop: '6px', flexWrap: 'wrap' }}>
                {person.companyName && (
                  <button
                    onClick={() => person.companyId && onOpenCompany(person.companyId)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      background: '#F3F4F6',
                      border: '1px solid #E5E7EB',
                      borderRadius: '4px',
                      padding: '3px 8px',
                      fontSize: '12px',
                      color: '#374151',
                      cursor: person.companyId ? 'pointer' : 'default',
                      fontWeight: 500,
                    }}
                  >
                    <IconBuildingSkyscraper size={13} color="#4B5563" />
                    <span>{person.companyName}</span>
                    {person.companyId && <span style={{ color: '#9CA3AF' }}>↗</span>}
                  </button>
                )}
                {person.primaryPhone && (
                  <a
                    href={`tel:${person.primaryPhone.replace(/[^0-9+]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '12px', color: '#4B5563', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <IconPhone size={13} color="#6B7280" />
                    <span style={{ textDecoration: 'underline' }}>{person.primaryPhone}</span>
                  </a>
                )}
                {person.primaryEmail && (
                  <a
                    href={`mailto:${person.primaryEmail}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '12px', color: '#4B5563', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <IconMail size={13} color="#6B7280" />
                    <span style={{ textDecoration: 'underline' }}>{person.primaryEmail}</span>
                  </a>
                )}
                {person.instagram && (
                  <a
                    href={`https://instagram.com/${person.instagram.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '12px', color: '#C13584', fontWeight: 500, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  >
                    <InstagramLogo size={13} />
                    <span style={{ textDecoration: 'underline' }}>{person.instagram}</span>
                  </a>
                )}
                {person.facebook && (
                  <a
                    href={person.facebook.startsWith('http') ? person.facebook : `https://facebook.com/${person.facebook.replace(/^fb\.com\//, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '12px', color: '#1877F2', fontWeight: 500, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  >
                    <FacebookLogo size={13} />
                    <span style={{ textDecoration: 'underline' }}>{person.facebook}</span>
                  </a>
                )}
                {person.linkedin && (
                  <a
                    href={person.linkedin.startsWith('http') ? person.linkedin : `https://linkedin.com/in/${person.linkedin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '12px', color: '#0A66C2', fontWeight: 500, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  >
                    <LinkedInLogo size={13} />
                    <span style={{ textDecoration: 'underline' }}>{person.linkedin}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '16px',
              borderLeft: isMobile ? 'none' : '1px solid #F3F4F6',
              borderTop: isMobile ? '1px solid #F3F4F6' : 'none',
              paddingLeft: isMobile ? 0 : '20px',
              paddingTop: isMobile ? '10px' : 0,
              width: isMobile ? '100%' : 'auto',
              justifyContent: isMobile ? 'space-around' : 'flex-start',
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: isMobile ? '16px' : '18px', fontWeight: 600, color: '#111827' }}>{person.conversations?.length || 0}</div>
              <div style={{ fontSize: '10px', color: '#6B7280', textTransform: 'uppercase' }}>Söhbət</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: isMobile ? '16px' : '18px', fontWeight: 600, color: '#111827' }}>{person.messages?.length || 0}</div>
              <div style={{ fontSize: '10px', color: '#6B7280', textTransform: 'uppercase' }}>Mesaj</div>
            </div>
          </div>
        </div>

        {/* 2-Column Split: Activity/Conversations on Left, Properties on Right */}
        <div style={{ display: isMobile ? 'flex' : 'grid', flexDirection: isMobile ? 'column' : undefined, gridTemplateColumns: isMobile ? undefined : 'minmax(0, 1fr) 380px', gap: isMobile ? '12px' : '20px', width: '100%', minWidth: 0, maxWidth: '100%', boxSizing: 'border-box' }}>
          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: isMobile ? '12px' : '16px', minWidth: 0, width: '100%', boxSizing: 'border-box' }}>
            {/* Conversations Card */}
            <div style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '10px', padding: isMobile ? '12px' : '16px', minWidth: 0, width: '100%', maxWidth: '100%', boxSizing: 'border-box', overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: 600, color: '#111827', minWidth: 0 }}>
                  <IconMessage size={16} color="#4B5563" />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Əlaqəli Söhbətlər ({person.conversations?.length || 0})</span>
                </div>
              </div>

              {(!person.conversations || person.conversations.length === 0) ? (
                <div style={{ padding: '24px', textAlign: 'center', color: '#9CA3AF', fontSize: '13px' }}>
                  Bu şəxs ilə hələ heç bir söhbət qeydə alınmayıb.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, width: '100%', boxSizing: 'border-box' }}>
                  {person.conversations.map((conv) => (
                    <div
                      key={conv.id}
                      style={{
                        display: 'flex',
                        flexDirection: isMobile ? 'column' : 'row',
                        alignItems: isMobile ? 'stretch' : 'center',
                        justifyContent: 'space-between',
                        padding: isMobile ? '10px' : '12px',
                        border: '1px solid #E5E7EB',
                        borderRadius: '8px',
                        backgroundColor: '#FAFAFA',
                        gap: isMobile ? '8px' : '12px',
                        minWidth: 0,
                        width: '100%',
                        maxWidth: '100%',
                        boxSizing: 'border-box',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                        <ChannelIcon channel={conv.channel} size={16} />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>
                              {conv.channel.toUpperCase()} Söhbəti
                            </span>
                            <StatusChip status={conv.status} />
                          </div>
                          <div style={{ fontSize: '12px', color: '#6B7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%', maxWidth: '100%', marginTop: '2px' }}>
                            {conv.lastMessageText || 'Mesaj yoxdur'}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: isMobile ? 'space-between' : 'flex-end', gap: '8px', flexShrink: 0, minWidth: 0 }}>
                        <span style={{ fontSize: '11px', color: '#9CA3AF' }}>{formatTo24HourTime(conv.lastMessageTime)}</span>
                        <button
                          onClick={() => onBack(conv.id)}
                          style={{
                            padding: '4px 10px',
                            background: '#111827',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '4px',
                            fontSize: '11px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            flexShrink: 0,
                          }}
                        >
                          Söhbətə keç →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Messages Card */}
            <div style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '10px', padding: isMobile ? '12px' : '16px', minWidth: 0, width: '100%', maxWidth: '100%', boxSizing: 'border-box', overflow: 'hidden' }}>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#111827', marginBottom: '12px' }}>
                Son Mesaj Tarixçəsi ({person.messages?.length || 0})
              </div>
              {(!person.messages || person.messages.length === 0) ? (
                <div style={{ padding: '20px', textAlign: 'center', color: '#9CA3AF', fontSize: '13px' }}>
                  Mesaj tapılmadı.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '320px', overflowY: 'auto', minWidth: 0, width: '100%', boxSizing: 'border-box' }}>
                  {person.messages.slice(-8).map((m) => (
                    <div
                      key={m.id}
                      style={{
                        padding: '8px 10px',
                        borderRadius: '6px',
                        background: m.senderType === 'customer' ? '#F3F4F6' : '#EFF6FF',
                        border: m.senderType === 'customer' ? '1px solid #E5E7EB' : '1px solid #BFDBFE',
                        minWidth: 0,
                        maxWidth: '100%',
                        boxSizing: 'border-box',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#6B7280', marginBottom: '3px', flexWrap: 'wrap', gap: '4px' }}>
                        <span style={{ fontWeight: 600, color: m.senderType === 'customer' ? '#374151' : '#1D4ED8', wordBreak: 'break-word' }}>
                          {m.senderName} ({m.senderType.toUpperCase()})
                        </span>
                        <span>{formatTo24HourTime(m.timestamp, m.createdAt)}</span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#1F2937', lineHeight: 1.4, wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
                        {m.text && (!m.attachmentUrl || m.text.trim() !== m.attachmentUrl.trim()) && (
                          <RichTextWithLinks text={m.text} isCustomer={true} />
                        )}
                        {(m.attachmentUrl || (m.text && isMediaUrlString(m.text))) && (
                          <MediaAttachmentViewer url={m.attachmentUrl || m.text} isCustomer={true} />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Complete Properties Table */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: isMobile ? '12px' : '16px', minWidth: 0, width: '100%', boxSizing: 'border-box' }}>
            <div style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '10px', padding: isMobile ? '12px' : '16px', minWidth: 0, width: '100%', maxWidth: '100%', boxSizing: 'border-box', overflow: 'hidden' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '12px', borderBottom: '1px solid #F3F4F6', paddingBottom: '8px' }}>
                Məlumat Vərəqəsi (Twenty CRM Fields)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: isMobile ? '8px' : '10px', fontSize: '12px', minWidth: 0, width: '100%', boxSizing: 'border-box' }}>
                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '2px' : '8px', minWidth: 0, paddingBottom: isMobile ? '4px' : '0', borderBottom: isMobile ? '1px solid #F8FAFC' : 'none' }}>
                  <span style={{ color: '#6B7280', flexShrink: 0, fontSize: isMobile ? '11px' : '12px' }}>Ad (First Name)</span>
                  <span style={{ fontWeight: 500, color: '#111827', wordBreak: 'break-word', textAlign: isMobile ? 'left' : 'right' }}>{person.firstName || '—'}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '2px' : '8px', minWidth: 0, paddingBottom: isMobile ? '4px' : '0', borderBottom: isMobile ? '1px solid #F8FAFC' : 'none' }}>
                  <span style={{ color: '#6B7280', flexShrink: 0, fontSize: isMobile ? '11px' : '12px' }}>Soyad (Last Name)</span>
                  <span style={{ fontWeight: 500, color: '#111827', wordBreak: 'break-word', textAlign: isMobile ? 'left' : 'right' }}>{person.lastName || '—'}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '2px' : '8px', minWidth: 0, paddingBottom: isMobile ? '4px' : '0', borderBottom: isMobile ? '1px solid #F8FAFC' : 'none' }}>
                  <span style={{ color: '#6B7280', flexShrink: 0, fontSize: isMobile ? '11px' : '12px' }}>Vəzifə (Job Title)</span>
                  <span style={{ fontWeight: 500, color: '#111827', wordBreak: 'break-word', textAlign: isMobile ? 'left' : 'right' }}>{person.jobTitle || '—'}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '2px' : '8px', minWidth: 0, paddingBottom: isMobile ? '4px' : '0', borderBottom: isMobile ? '1px solid #F8FAFC' : 'none' }}>
                  <span style={{ color: '#6B7280', flexShrink: 0, fontSize: isMobile ? '11px' : '12px' }}>Şirkət (Company)</span>
                  {person.companyId ? (
                    <button
                      onClick={() => onOpenCompany(person.companyId!)}
                      style={{ background: 'none', border: 'none', color: '#2563EB', fontWeight: 500, cursor: 'pointer', padding: 0, textDecoration: 'underline', wordBreak: 'break-word', textAlign: isMobile ? 'left' : 'right' }}
                    >
                      {person.companyName || 'Şirkətə bax'}
                    </button>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>{person.companyName || '—'}</span>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '2px' : '8px', minWidth: 0, paddingBottom: isMobile ? '4px' : '0', borderBottom: isMobile ? '1px solid #F8FAFC' : 'none' }}>
                  <span style={{ color: '#6B7280', flexShrink: 0, fontSize: isMobile ? '11px' : '12px' }}>Email</span>
                  {person.primaryEmail ? (
                    <a href={`mailto:${person.primaryEmail}`} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 500, color: '#2563EB', textDecoration: 'underline', wordBreak: 'break-all', textAlign: isMobile ? 'left' : 'right' }}>
                      {person.primaryEmail}
                    </a>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>—</span>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '2px' : '8px', minWidth: 0, paddingBottom: isMobile ? '4px' : '0', borderBottom: isMobile ? '1px solid #F8FAFC' : 'none' }}>
                  <span style={{ color: '#6B7280', flexShrink: 0, fontSize: isMobile ? '11px' : '12px' }}>Telefon</span>
                  {person.primaryPhone ? (
                    <a href={`tel:${person.primaryPhone.replace(/[^0-9+]/g, '')}`} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 500, color: '#2563EB', textDecoration: 'underline', wordBreak: 'break-all', textAlign: isMobile ? 'left' : 'right' }}>
                      {person.primaryPhone}
                    </a>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>—</span>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '2px' : '8px', minWidth: 0, paddingBottom: isMobile ? '4px' : '0', borderBottom: isMobile ? '1px solid #F8FAFC' : 'none' }}>
                  <span style={{ color: '#6B7280', flexShrink: 0, fontSize: isMobile ? '11px' : '12px' }}>Instagram</span>
                  {person.instagram ? (
                    <a href={`https://instagram.com/${person.instagram.replace(/^@/, '')}`} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 500, color: '#C13584', textDecoration: 'underline', wordBreak: 'break-all', textAlign: isMobile ? 'left' : 'right' }}>
                      {person.instagram}
                    </a>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>—</span>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '2px' : '8px', minWidth: 0, paddingBottom: isMobile ? '4px' : '0', borderBottom: isMobile ? '1px solid #F8FAFC' : 'none' }}>
                  <span style={{ color: '#6B7280', flexShrink: 0, fontSize: isMobile ? '11px' : '12px' }}>Facebook</span>
                  {person.facebook ? (
                    <a href={person.facebook.startsWith('http') ? person.facebook : `https://facebook.com/${person.facebook.replace(/^fb\.com\//, '')}`} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 500, color: '#1877F2', textDecoration: 'underline', wordBreak: 'break-all', textAlign: isMobile ? 'left' : 'right' }}>
                      {person.facebook}
                    </a>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>—</span>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '2px' : '8px', minWidth: 0, paddingBottom: isMobile ? '4px' : '0', borderBottom: isMobile ? '1px solid #F8FAFC' : 'none' }}>
                  <span style={{ color: '#6B7280', flexShrink: 0, fontSize: isMobile ? '11px' : '12px' }}>LinkedIn</span>
                  {person.linkedin ? (
                    <a href={person.linkedin.startsWith('http') ? person.linkedin : `https://linkedin.com/in/${person.linkedin}`} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 500, color: '#0A66C2', textDecoration: 'underline', wordBreak: 'break-all', textAlign: isMobile ? 'left' : 'right' }}>
                      {person.linkedin}
                    </a>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>—</span>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '2px' : '8px', minWidth: 0, paddingBottom: isMobile ? '4px' : '0', borderBottom: isMobile ? '1px solid #F8FAFC' : 'none' }}>
                  <span style={{ color: '#6B7280', flexShrink: 0, fontSize: isMobile ? '11px' : '12px' }}>Yaradılma Tarixi</span>
                  <span style={{ color: '#374151', wordBreak: 'break-word', textAlign: isMobile ? 'left' : 'right' }}>{formatDate(person.createdAt)}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '2px' : '8px', minWidth: 0, paddingBottom: isMobile ? '4px' : '0', borderBottom: isMobile ? '1px solid #F8FAFC' : 'none' }}>
                  <span style={{ color: '#6B7280', flexShrink: 0, fontSize: isMobile ? '11px' : '12px' }}>Son Dəyişiklik</span>
                  <span style={{ color: '#374151', wordBreak: 'break-word', textAlign: isMobile ? 'left' : 'right' }}>{formatDate(person.updatedAt)}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '2px' : '8px', minWidth: 0, paddingBottom: isMobile ? '4px' : '0', borderBottom: isMobile ? '1px solid #F8FAFC' : 'none' }}>
                  <span style={{ color: '#6B7280', flexShrink: 0, fontSize: isMobile ? '11px' : '12px' }}>Yaradan</span>
                  <span style={{ color: '#374151', wordBreak: 'break-word', textAlign: isMobile ? 'left' : 'right' }}>{person.createdBy || 'System / API'}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '2px' : '8px', minWidth: 0 }}>
                  <span style={{ color: '#6B7280', flexShrink: 0, fontSize: isMobile ? '11px' : '12px' }}>Yeniləyən</span>
                  <span style={{ color: '#374151', wordBreak: 'break-word', textAlign: isMobile ? 'left' : 'right' }}>{person.updatedBy || 'System / User'}</span>
                </div>
              </div>
            </div>

            {/* Relations Summary Card */}
            <div style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '10px', padding: isMobile ? '12px' : '16px', minWidth: 0, width: '100%', maxWidth: '100%', boxSizing: 'border-box', overflow: 'hidden' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '10px' }}>
                Əlaqəli Obyektlər (Relations)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', minWidth: 0, width: '100%', boxSizing: 'border-box' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', background: '#F9FAFB', borderRadius: '4px', minWidth: 0 }}>
                  <span style={{ color: '#4B5563', display: 'inline-flex', alignItems: 'center', gap: '5px' }}><IconMessage size={14} color="#6B7280" /> Söhbətlər</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>{person.conversations?.length || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', background: '#F9FAFB', borderRadius: '4px', minWidth: 0 }}>
                  <span style={{ color: '#4B5563', display: 'inline-flex', alignItems: 'center', gap: '5px' }}><IconMail size={14} color="#6B7280" /> Mesajlar</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>{person.messages?.length || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', background: '#F9FAFB', borderRadius: '4px', minWidth: 0 }}>
                  <span style={{ color: '#4B5563', display: 'inline-flex', alignItems: 'center', gap: '5px' }}><IconBuildingSkyscraper size={14} color="#6B7280" /> Şirkətlər</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>{person.companyId ? '1' : '0'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', background: '#F9FAFB', borderRadius: '4px', minWidth: 0 }}>
                  <span style={{ color: '#4B5563', display: 'inline-flex', alignItems: 'center', gap: '5px' }}><IconCheck size={14} color="#6B7280" /> Tapşırıqlar</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>0</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', background: '#F9FAFB', borderRadius: '4px', minWidth: 0 }}>
                  <span style={{ color: '#4B5563', display: 'inline-flex', alignItems: 'center', gap: '5px' }}><IconSparkles size={14} color="#6B7280" /> Fürsətlər</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>0</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// DEDICATED SEPARATE CRM COMPANY VIEW
// ==========================================
const CompanyViewPage: React.FC<{
  company: CompanyFullRecord | null;
  isLoading: boolean;
  onBack: (targetConvId?: string) => void;
  onOpenPerson: (personId: string) => void;
  onEdit: () => void;
  isMobile?: boolean;
}> = ({ company, isLoading, onBack, onOpenPerson, onEdit, isMobile = false }) => {
  if (isLoading || !company) {
    return (
      <div style={{ padding: '32px', textAlign: 'center', color: '#6B7280', fontSize: '14px', background: '#FFFFFF', height: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <button
            onClick={() => onBack()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: isMobile ? '4px 8px' : '6px 12px',
              background: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 500,
              color: '#374151',
              cursor: 'pointer',
            }}
          >
            <IconArrowLeft size={14} color="#374151" />
            <span>{isMobile ? 'Geri' : 'İnboksa Qayıt'}</span>
          </button>
        </div>
        <div>Məlumatlar yüklənir...</div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#F9FAFB', overflowY: 'auto', overflowX: 'hidden', width: '100%', minWidth: 0 }}>
      {/* Top Navbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: isMobile ? '8px 12px' : '10px 24px',
          background: '#FFFFFF',
          borderBottom: '1px solid #E5E7EB',
          flexShrink: 0,
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '6px' : '12px', minWidth: 0, flex: 1 }}>
          <button
            onClick={() => onBack()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: isMobile ? '4px 8px' : '6px 12px',
              background: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 500,
              color: '#374151',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              flexShrink: 0,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F3F4F6')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
          >
            <IconArrowLeft size={14} color="#374151" />
            <span>{isMobile ? 'Geri' : 'İnboksa Qayıt'}</span>
          </button>
          <div style={{ height: '16px', width: '1px', background: '#E5E7EB' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: isMobile ? '12px' : '13px', minWidth: 0, overflow: 'hidden' }}>
            {!isMobile && <span style={{ color: '#6B7280' }}>CRM Şirkətlər</span>}
            {!isMobile && <span style={{ color: '#9CA3AF' }}>/</span>}
            <span style={{ fontWeight: 600, color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{company.name}</span>
          </div>
          {company.industry && (
            <span
              style={{
                fontSize: '10px',
                fontWeight: 500,
                padding: '1px 6px',
                borderRadius: '12px',
                backgroundColor: '#EFF6FF',
                color: '#2563EB',
                border: '1px solid #BFDBFE',
                flexShrink: 0,
              }}
            >
              {company.industry}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '6px' : '8px', flexShrink: 0 }}>
          <button
            onClick={onEdit}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: isMobile ? '4px 8px' : '6px 12px',
              background: '#F5F3FF',
              border: '1px solid #DDD6FE',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 500,
              color: '#6D28D9',
              cursor: 'pointer',
            }}
          >
            <IconEdit size={13} color="#6D28D9" />
            <span>{isMobile ? 'Redaktə' : 'Redaktə et'}</span>
          </button>
          {company.id && !company.id.startsWith('comp-') && (
            <a
              href={`/objects/companies/${company.id}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: isMobile ? '4px 8px' : '6px 12px',
                background: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 500,
                color: '#374151',
                textDecoration: 'none',
              }}
            >
              <span>{isMobile ? 'CRM' : 'CRM-də Aç'}</span>
              <IconExternalLink size={12} color="#6B7280" />
            </a>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ padding: isMobile ? '12px 10px' : '24px', maxWidth: '1200px', width: '100%', margin: '0 auto', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: isMobile ? '12px' : '20px' }}>
        {/* Company Header Card */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: '10px',
            padding: isMobile ? '14px' : '20px',
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            alignItems: isMobile ? 'flex-start' : 'center',
            justifyContent: 'space-between',
            gap: isMobile ? '12px' : '16px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '12px' : '16px', minWidth: 0, width: '100%' }}>
            <div
              style={{
                width: isMobile ? 48 : 64,
                height: isMobile ? 48 : 64,
                borderRadius: '12px',
                backgroundColor: '#ECFDF5',
                border: '1px solid #A7F3D0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#059669',
                flexShrink: 0,
              }}
            >
              <IconBuildingSkyscraper size={isMobile ? 24 : 32} color="#059669" />
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: isMobile ? '16px' : '20px', fontWeight: 600, color: '#111827', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ wordBreak: 'break-word' }}>{company.name}</span>
                {company.domainName && (
                  <a
                    href={company.domainName.startsWith('http') ? company.domainName : `https://${company.domainName}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '13px', fontWeight: 400, color: '#2563EB', textDecoration: 'underline', wordBreak: 'break-all' }}
                  >
                    ({company.domainName})
                  </a>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '6px' : '10px', marginTop: '6px', flexWrap: 'wrap' }}>
                {company.industry && (
                  <span style={{ fontSize: '12px', background: '#F3F4F6', color: '#374151', padding: '2px 8px', borderRadius: '4px', fontWeight: 500 }}>
                    {company.industry}
                  </span>
                )}
                {company.companySize && (
                  <span style={{ fontSize: '12px', background: '#F3F4F6', color: '#374151', padding: '2px 8px', borderRadius: '4px' }}>
                    👥 {company.companySize}
                  </span>
                )}
                {company.whatsappNumber && (
                  <a
                    href={`https://wa.me/${company.whatsappNumber.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '12px', color: '#059669', fontWeight: 500, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  >
                    <WhatsAppLogo size={13} />
                    <span>WhatsApp: <span style={{ textDecoration: 'underline' }}>{company.whatsappNumber}</span></span>
                  </a>
                )}
                {company.businessPhone && (
                  <a
                    href={`tel:${company.businessPhone.replace(/[^0-9+]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '12px', color: '#4B5563', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <IconPhone size={13} color="#6B7280" />
                    <span style={{ textDecoration: 'underline' }}>{company.businessPhone}</span>
                  </a>
                )}
                {company.businessEmail && (
                  <a
                    href={`mailto:${company.businessEmail}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '12px', color: '#4B5563', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <IconMail size={13} color="#6B7280" />
                    <span style={{ textDecoration: 'underline' }}>{company.businessEmail}</span>
                  </a>
                )}
                {company.instagram && (
                  <a
                    href={`https://instagram.com/${company.instagram.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '12px', color: '#C13584', fontWeight: 500, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  >
                    <InstagramLogo size={13} />
                    <span style={{ textDecoration: 'underline' }}>{company.instagram}</span>
                  </a>
                )}
                {company.facebook && (
                  <a
                    href={company.facebook.startsWith('http') ? company.facebook : `https://facebook.com/${company.facebook.replace(/^fb\.com\//, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '12px', color: '#1877F2', fontWeight: 500, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  >
                    <FacebookLogo size={13} />
                    <span style={{ textDecoration: 'underline' }}>{company.facebook}</span>
                  </a>
                )}
                {company.linkedin && (
                  <a
                    href={company.linkedin.startsWith('http') ? company.linkedin : `https://linkedin.com/in/${company.linkedin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '12px', color: '#0A66C2', fontWeight: 500, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  >
                    <LinkedInLogo size={13} />
                    <span style={{ textDecoration: 'underline' }}>{company.linkedin}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '16px',
              borderLeft: isMobile ? 'none' : '1px solid #F3F4F6',
              borderTop: isMobile ? '1px solid #F3F4F6' : 'none',
              paddingLeft: isMobile ? 0 : '20px',
              paddingTop: isMobile ? '10px' : 0,
              width: isMobile ? '100%' : 'auto',
              justifyContent: isMobile ? 'space-around' : 'flex-start',
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: isMobile ? '16px' : '18px', fontWeight: 600, color: '#111827' }}>{company.people?.length || 0}</div>
              <div style={{ fontSize: '10px', color: '#6B7280', textTransform: 'uppercase' }}>Əməkdaş</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: isMobile ? '16px' : '18px', fontWeight: 600, color: '#111827' }}>{company.conversations?.length || 0}</div>
              <div style={{ fontSize: '10px', color: '#6B7280', textTransform: 'uppercase' }}>Söhbət</div>
            </div>
          </div>
        </div>

        {/* 2-Column Split: Team/Conversations on Left, Properties on Right */}
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 380px', gap: isMobile ? '12px' : '20px' }}>
          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Team Members Card */}
            <div style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '10px', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: 600, color: '#111827' }}>
                  <IconUser size={16} color="#4B5563" />
                  <span>Əməkdaşlar və Kontaktlar ({company.people?.length || 0})</span>
                </div>
              </div>

              {(!company.people || company.people.length === 0) ? (
                <div style={{ padding: '24px', textAlign: 'center', color: '#9CA3AF', fontSize: '13px' }}>
                  Bu şirkətə bağlı heç bir əməkdaş tapılmadı.
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '10px' }}>
                  {company.people.map((p) => (
                    <div
                      key={p.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px',
                        border: '1px solid #E5E7EB',
                        borderRadius: '8px',
                        backgroundColor: '#FAFAFA',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                        <CustomerAvatar name={p.name} avatarUrl={p.avatarUrl} size={36} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {p.name}
                          </div>
                          <div style={{ fontSize: '11px', color: '#6B7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {p.jobTitle || 'Əməkdaş'}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => onOpenPerson(p.id)}
                        style={{
                          padding: '4px 8px',
                          background: '#EFF6FF',
                          border: '1px solid #BFDBFE',
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontWeight: 500,
                          color: '#2563EB',
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      >
                        Bax →
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Company Conversations */}
            <div style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '10px', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: 600, color: '#111827', marginBottom: '12px' }}>
                <IconMessage size={16} color="#4B5563" />
                <span>Şirkətin Söhbətləri ({company.conversations?.length || 0})</span>
              </div>
              {(!company.conversations || company.conversations.length === 0) ? (
                <div style={{ padding: '20px', textAlign: 'center', color: '#9CA3AF', fontSize: '13px' }}>
                  Bu şirkətlə əlaqəli aktiv söhbət yoxdur.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {company.conversations.map((conv) => (
                    <div
                      key={conv.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        border: '1px solid #E5E7EB',
                        borderRadius: '6px',
                        backgroundColor: '#FAFAFA',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        <ChannelIcon channel={conv.channel} size={15} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '12px', fontWeight: 600, color: '#111827' }}>
                            {conv.customer.name} · {conv.channel.toUpperCase()}
                          </div>
                          <div style={{ fontSize: '11px', color: '#6B7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '360px' }}>
                            {conv.lastMessageText}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => onBack(conv.id)}
                        style={{
                          padding: '4px 8px',
                          background: '#111827',
                          color: '#FFFFFF',
                          border: 'none',
                          borderRadius: '4px',
                          fontSize: '11px',
                          cursor: 'pointer',
                        }}
                      >
                        Söhbətə keç →
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Complete Properties Table */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '10px', padding: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '12px', borderBottom: '1px solid #F3F4F6', paddingBottom: '8px' }}>
                Şirkət Parametrləri (Company Fields)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Şirkət Adı</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>{company.name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Domen Adı</span>
                  {company.domainName ? (
                    <a
                      href={company.domainName.startsWith('http') ? company.domainName : `https://${company.domainName}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontWeight: 500, color: '#2563EB', textDecoration: 'underline' }}
                    >
                      {company.domainName}
                    </a>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>—</span>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Sənaye</span>
                  <span style={{ fontWeight: 500, color: '#111827' }}>{company.industry || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Şirkət Ölçüsü</span>
                  <span style={{ fontWeight: 500, color: '#111827' }}>{company.companySize || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>İllik Gəlir</span>
                  <span style={{ fontWeight: 500, color: '#111827' }}>{company.annualRevenue || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Ünvan</span>
                  <span style={{ fontWeight: 500, color: '#111827' }}>{company.address || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Biznes Email</span>
                  {company.businessEmail ? (
                    <a
                      href={`mailto:${company.businessEmail}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontWeight: 500, color: '#2563EB', textDecoration: 'underline' }}
                    >
                      {company.businessEmail}
                    </a>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>—</span>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Biznes Telefon</span>
                  {company.businessPhone ? (
                    <a
                      href={`tel:${company.businessPhone.replace(/[^0-9+]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontWeight: 500, color: '#2563EB', textDecoration: 'underline' }}
                    >
                      {company.businessPhone}
                    </a>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>—</span>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>WhatsApp Nömrəsi</span>
                  {company.whatsappNumber ? (
                    <a
                      href={`https://wa.me/${company.whatsappNumber.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontWeight: 500, color: '#059669', textDecoration: 'underline' }}
                    >
                      {company.whatsappNumber}
                    </a>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>—</span>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Instagram</span>
                  {company.instagram ? (
                    <a
                      href={`https://instagram.com/${company.instagram.replace(/^@/, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontWeight: 500, color: '#C13584', textDecoration: 'underline' }}
                    >
                      {company.instagram}
                    </a>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>—</span>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Facebook</span>
                  {company.facebook ? (
                    <a
                      href={company.facebook.startsWith('http') ? company.facebook : `https://facebook.com/${company.facebook.replace(/^fb\.com\//, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontWeight: 500, color: '#1877F2', textDecoration: 'underline' }}
                    >
                      {company.facebook}
                    </a>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>—</span>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>LinkedIn</span>
                  {company.linkedin ? (
                    <a
                      href={company.linkedin.startsWith('http') ? company.linkedin : `https://linkedin.com/in/${company.linkedin}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontWeight: 500, color: '#0A66C2', textDecoration: 'underline' }}
                    >
                      {company.linkedin}
                    </a>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>—</span>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Xam Məlumat (Raw)</span>
                  <span style={{ color: '#374151' }}>{company.raw || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Lidlər (Leads)</span>
                  <span style={{ color: '#374151' }}>{company.leads || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Yaradılma Tarixi</span>
                  <span style={{ color: '#374151' }}>{formatDate(company.createdAt)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Son Yenilənmə</span>
                  <span style={{ color: '#374151' }}>{formatDate(company.updatedAt)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Yaradan</span>
                  <span style={{ color: '#374151' }}>{company.createdBy || 'System / API'}</span>
                </div>
              </div>
            </div>

            {/* Relations Summary Card */}
            <div style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '10px', padding: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '10px' }}>
                Əlaqəli Obyektlər (Relations)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', background: '#F9FAFB', borderRadius: '4px' }}>
                  <span style={{ color: '#4B5563', display: 'inline-flex', alignItems: 'center', gap: '5px' }}><IconUser size={14} color="#6B7280" /> Şəxslər (People)</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>{company.people?.length || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', background: '#F9FAFB', borderRadius: '4px' }}>
                  <span style={{ color: '#4B5563', display: 'inline-flex', alignItems: 'center', gap: '5px' }}><IconMessage size={14} color="#6B7280" /> Söhbətlər</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>{company.conversations?.length || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', background: '#F9FAFB', borderRadius: '4px' }}>
                  <span style={{ color: '#4B5563', display: 'inline-flex', alignItems: 'center', gap: '5px' }}><IconSparkles size={14} color="#6B7280" /> Fürsətlər</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>0</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', background: '#F9FAFB', borderRadius: '4px' }}>
                  <span style={{ color: '#4B5563', display: 'inline-flex', alignItems: 'center', gap: '5px' }}><IconUser size={14} color="#6B7280" /> Lidlər (Leads)</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>Aktiv</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const MainPage: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConvId, setSelectedConvId] = useState<string>('');
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 768;
    }
    return false;
  });
  const [mobileView, setMobileView] = useState<'conversations' | 'messages' | 'customer'>('conversations');
  const [currentAgent, setCurrentAgent] = useState<CurrentAgentProfile | null>(null);

  useEffect(() => {
    // Resolve current logged-in Twenty workspace member
    hotsbotCrm.getCurrentWorkspaceMember().then((member) => {
      if (member) {
        setCurrentAgent(member);
      }
    }).catch(console.warn);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [isLiveCrm, setIsLiveCrm] = useState<boolean>(false);
  const [isLoadingCrm, setIsLoadingCrm] = useState<boolean>(false);
  const [isSyncingBg, setIsSyncingBg] = useState<boolean>(false);
  const [hasMoreConvs, setHasMoreConvs] = useState<boolean>(true);
  const [isLoadingMoreConvs, setIsLoadingMoreConvs] = useState<boolean>(false);
  const [isLoadingOlderMsgs, setIsLoadingOlderMsgs] = useState<boolean>(false);
  const [serverCounts, setServerCounts] = useState<{
    total: number;
    needsHuman: number;
    aiActive: number;
    resolved: number;
  } | null>(null);
  const [filteredTotalCount, setFilteredTotalCount] = useState<number | null>(null);
  const [showEditContactModal, setShowEditContactModal] = useState<boolean>(false);
  const [isSavingContact, setIsSavingContact] = useState<boolean>(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    jobTitle: '',
    avatarUrl: '',
    email: '',
    phone: '',
    instagram: '',
    facebook: '',
    linkedin: '',
    companyName: '',
    industry: '',
    companySize: '',
    businessEmail: '',
    businessPhone: '',
    whatsappNumber: '',
  });

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'alpha_asc' | 'alpha_desc'>('newest');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [messageInput, setMessageInput] = useState<string>('');
  const [attachmentUrlInput, setAttachmentUrlInput] = useState<string>('');
  const [showAttachmentInput, setShowAttachmentInput] = useState<boolean>(false);
  const [showRightSidebar, setShowRightSidebar] = useState<boolean>(true);
  const [newNoteInput, setNewNoteInput] = useState<string>('');

  const [activeView, setActiveView] = useState<
    { type: 'inbox' } | { type: 'person'; personId: string } | { type: 'company'; companyId: string }
  >({ type: 'inbox' });
  const [viewPerson, setViewPerson] = useState<PersonFullRecord | null>(null);
  const [viewCompany, setViewCompany] = useState<CompanyFullRecord | null>(null);
  const [isLoadingEntity, setIsLoadingEntity] = useState<boolean>(false);

  const convListRef = React.useRef<HTMLDivElement>(null);
  const messageListRef = React.useRef<HTMLDivElement>(null);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const [isInputFocused, setIsInputFocused] = useState<boolean>(false);
  const [isNoteInputFocused, setIsNoteInputFocused] = useState<boolean>(false);

  // Pagination & buffer tracking refs
  const convCursorRef = React.useRef<string | undefined>(undefined);
  const hasMoreConvsRef = React.useRef<boolean>(true);
  const isLoadingMoreConvsRef = React.useRef<boolean>(false);
  const loadGenerationRef = React.useRef<number>(0);
  const msgPaginationRef = React.useRef<
    Record<string, { hasMore: boolean; endCursor?: string; isLoadingMore?: boolean; initialized?: boolean }>
  >({});
  const pendingScrollRestoreRef = React.useRef<{ prevScrollHeight: number; prevScrollTop: number } | null>(null);
  const lastSelectedConvIdRef = React.useRef<string>('');

  // Calculate viewport-aware page size + pre-fetch buffer so user never waits while scrolling
  const getConvPageSize = useCallback(() => {
    if (typeof window === 'undefined') return 25;
    const visibleRows = Math.ceil(Math.max(400, window.innerHeight - 220) / 48);
    return Math.max(25, visibleRows + 15);
  }, []);

  const getMsgPageSize = useCallback(() => {
    if (typeof window === 'undefined') return 35;
    const visibleMsgs = Math.ceil(Math.max(400, window.innerHeight - 180) / 52);
    return Math.max(35, visibleMsgs + 20);
  }, []);

  // Debounce search input to automatically fetch matching conversations from server
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const mergeConversationsPreservingMessages = (existing: Conversation[], incoming: Conversation[], replaceOrder = false) => {
    const existingMap = new Map(existing.map((c) => [c.id, c]));
    const mergeConv = (prevConv: Conversation | undefined, nextConv: Conversation): Conversation => {
      if (!prevConv) return nextConv;
      const msgMap = new Map<string, Message>();
      for (const m of [...prevConv.messages, ...nextConv.messages]) {
        msgMap.set(m.id, m);
      }
      const mergedMsgs = Array.from(msgMap.values()).sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        if (timeA && timeB && timeA !== timeB) return timeA - timeB;
        return (a.id || '').localeCompare(b.id || '');
      });
      const allNotes = mergedMsgs.filter((m) => m.isInternalNote && m.text?.trim()).map((m) => m.text.trim());
      return {
        ...nextConv,
        messages: mergedMsgs,
        customer: {
          ...nextConv.customer,
          notes: allNotes.length > 0 ? Array.from(new Set(allNotes)) : prevConv.customer.notes,
        },
      };
    };

    if (replaceOrder) {
      return incoming.map((c) => mergeConv(existingMap.get(c.id), c));
    }

    const resultMap = new Map<string, Conversation>();
    for (const c of existing) {
      resultMap.set(c.id, c);
    }
    for (const c of incoming) {
      resultMap.set(c.id, mergeConv(resultMap.get(c.id), c));
    }
    return Array.from(resultMap.values());
  };

  const loadInitialConversations = useCallback(
    async (silent = false) => {
      const gen = silent ? loadGenerationRef.current : ++loadGenerationRef.current;
      if (!silent) {
        setIsLoadingCrm(true);
        convCursorRef.current = undefined;
        hasMoreConvsRef.current = true;
        setHasMoreConvs(true);
      } else {
        setIsSyncingBg(true);
      }

      try {
        await hotsbotCrm.ensureAuthToken();
        // Refresh global status counts in parallel without blocking paginated conversation loading
        hotsbotCrm.fetchConversationStatusCounts().then((sc) => {
          if (sc) setServerCounts(sc);
        }).catch(() => {});

        const page = await hotsbotCrm.fetchConversationsPage({
          first: getConvPageSize(),
          sortBy,
          channelFilter,
          statusFilter,
          searchQuery: debouncedSearch,
        });

        if (gen !== loadGenerationRef.current) return;

        if (typeof page.totalCount === 'number') {
          setFilteredTotalCount(page.totalCount);
        }
        if (!silent) {
          convCursorRef.current = page.endCursor;
          hasMoreConvsRef.current = page.hasNextPage;
          setHasMoreConvs(page.hasNextPage);
        }

        if (page.conversations.length > 0) {
          setConversations((prev) => mergeConversationsPreservingMessages(prev, page.conversations, !silent));
          setIsLiveCrm(true);
          setSelectedConvId((prev) => (prev && (silent || page.conversations.some((c) => c.id === prev)) ? prev : page.conversations[0].id));
        } else if (!silent) {
          setConversations([]);
        }
      } catch (e: any) {
        console.warn('[Hotsbot] Automatic CRM fetch fallback:', e?.message || e);
      } finally {
        if (!silent) {
          setIsLoadingCrm(false);
        } else {
          setIsSyncingBg(false);
        }
      }
    },
    [sortBy, channelFilter, statusFilter, debouncedSearch, getConvPageSize]
  );

  const loadMoreConversations = useCallback(async () => {
    if (isLoadingMoreConvsRef.current || !hasMoreConvsRef.current || !convCursorRef.current) return;
    const gen = loadGenerationRef.current;
    isLoadingMoreConvsRef.current = true;
    setIsLoadingMoreConvs(true);

    try {
      const page = await hotsbotCrm.fetchConversationsPage({
        first: getConvPageSize(),
        after: convCursorRef.current,
        sortBy,
        channelFilter,
        statusFilter,
        searchQuery: debouncedSearch,
      });

      if (gen !== loadGenerationRef.current) return;

      convCursorRef.current = page.endCursor;
      hasMoreConvsRef.current = page.hasNextPage;
      setHasMoreConvs(page.hasNextPage);

      if (page.conversations.length > 0) {
        setConversations((prev) => mergeConversationsPreservingMessages(prev, page.conversations, false));
      }
    } catch (e) {
      console.warn('[Hotsbot] Failed to load next conversation page:', e);
    } finally {
      isLoadingMoreConvsRef.current = false;
      setIsLoadingMoreConvs(false);
    }
  }, [sortBy, channelFilter, statusFilter, debouncedSearch, getConvPageSize]);

  // Trigger automatic load whenever sort, channel, status, or debounced search changes
  useEffect(() => {
    loadInitialConversations(false);
  }, [loadInitialConversations]);

  // If loaded items don't fill the scroll viewport + buffer yet, automatically pre-fetch next page
  useEffect(() => {
    const el = convListRef.current;
    if (!el || isLoadingCrm || isLoadingMoreConvs || !hasMoreConvs) return;
    if (el.scrollHeight <= el.clientHeight + 180) {
      loadMoreConversations();
    }
  }, [conversations.length, isLoadingCrm, isLoadingMoreConvs, hasMoreConvs, loadMoreConversations]);

  const handleConversationListScroll = useCallback(() => {
    const el = convListRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    // Pre-fetch next page 350px before user reaches bottom so scrolling has zero wait
    if (distanceFromBottom < 350) {
      loadMoreConversations();
    }
  }, [loadMoreConversations]);

  // Automatic background sync on interval (30s) & user tab/window focus
  useEffect(() => {
    const syncActiveContext = () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      loadInitialConversations(true).catch(console.error);
      if (selectedConvId) {
        const target = conversations.find((c) => c.id === selectedConvId);
        if (target) {
          hotsbotCrm
            .fetchMessagesPage(selectedConvId, target.conversationId, { first: getMsgPageSize() })
            .then((res) => {
              if (!res.messages.length) return;
              setConversations((prev) =>
                prev.map((item) => {
                  if (item.id !== selectedConvId && !(target.conversationId && item.conversationId === target.conversationId)) {
                    return item;
                  }
                  const map = new Map<string, Message>();
                  for (const m of [...item.messages, ...res.messages]) map.set(m.id, m);
                  const merged = Array.from(map.values()).sort((a, b) => {
                    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
                    if (timeA && timeB && timeA !== timeB) return timeA - timeB;
                    return (a.id || '').localeCompare(b.id || '');
                  });
                  return { ...item, messages: merged };
                })
              );
            })
            .catch(() => { });
        }
      }
    };

    const interval = setInterval(syncActiveContext, 30000);
    const handleVisibilityOrFocus = () => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        syncActiveContext();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, [loadInitialConversations, selectedConvId, getMsgPageSize]);

  const selectedConversation = useMemo(() => {
    if (conversations.length === 0) return null;
    return conversations.find((c) => c.id === selectedConvId) || conversations[0] || null;
  }, [conversations, selectedConvId]);

  // Chronological flow: Oldest at top, newest at bottom
  const sortedMessages = useMemo(() => {
    if (!selectedConversation?.messages) return [];
    return [...selectedConversation.messages].sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      if (timeA && timeB && timeA !== timeB) {
        return timeA - timeB;
      }
      return 0;
    });
  }, [selectedConversation?.messages]);

  // Preserve scroll position when older messages are prepended; otherwise scroll to bottom on conv switch or new message near bottom
  useLayoutEffect(() => {
    const el = messageListRef.current;
    if (!el) return;

    if (pendingScrollRestoreRef.current) {
      const { prevScrollHeight, prevScrollTop } = pendingScrollRestoreRef.current;
      const heightDiff = el.scrollHeight - prevScrollHeight;
      el.scrollTop = prevScrollTop + Math.max(0, heightDiff);
      pendingScrollRestoreRef.current = null;
      return;
    }

    const convChanged = lastSelectedConvIdRef.current !== (selectedConversation?.id || '');
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 220;

    if (convChanged || nearBottom) {
      lastSelectedConvIdRef.current = selectedConversation?.id || '';
      el.scrollTop = el.scrollHeight;
      const timer = setTimeout(() => {
        if (messageListRef.current && !pendingScrollRestoreRef.current) {
          messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
        }
      }, 40);
      return () => clearTimeout(timer);
    }
  }, [selectedConversation?.id, sortedMessages.length]);

  const loadOlderMessages = useCallback(async () => {
    if (!selectedConvId) return;
    const pg = msgPaginationRef.current[selectedConvId];
    if (!pg || !pg.hasMore || pg.isLoadingMore || !pg.endCursor) return;

    const target = conversations.find((c) => c.id === selectedConvId);
    if (!target) return;
    const busId = target.conversationId;

    pg.isLoadingMore = true;
    setIsLoadingOlderMsgs(true);

    try {
      const res = await hotsbotCrm.fetchMessagesPage(selectedConvId, busId, {
        first: getMsgPageSize(),
        after: pg.endCursor,
      });

      pg.hasMore = res.hasMore;
      pg.endCursor = res.endCursor;

      if (res.messages.length > 0) {
        const el = messageListRef.current;
        if (el) {
          pendingScrollRestoreRef.current = {
            prevScrollHeight: el.scrollHeight,
            prevScrollTop: el.scrollTop,
          };
        }

        setConversations((prev) =>
          prev.map((item) => {
            if (item.id === selectedConvId || (busId && item.conversationId === busId)) {
              const map = new Map<string, Message>();
              for (const m of [...res.messages, ...item.messages]) {
                map.set(m.id, m);
              }
              const merged = Array.from(map.values()).sort((a, b) => {
                const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
                if (timeA && timeB && timeA !== timeB) return timeA - timeB;
                return (a.id || '').localeCompare(b.id || '');
              });
              const allNotes = merged
                .filter((m) => m.isInternalNote && m.text && m.text.trim())
                .map((m) => m.text.trim());
              return {
                ...item,
                messages: merged,
                customer: {
                  ...item.customer,
                  notes: allNotes.length > 0 ? Array.from(new Set(allNotes)) : item.customer.notes,
                },
              };
            }
            return item;
          })
        );
      }
    } catch (err) {
      console.warn('[Hotsbot] Failed to load older messages:', err);
    } finally {
      pg.isLoadingMore = false;
      setIsLoadingOlderMsgs(false);
    }
  }, [selectedConvId, conversations, getMsgPageSize]);

  const handleMessageListScroll = useCallback(() => {
    const el = messageListRef.current;
    if (!el) return;
    // Pre-fetch older messages when scrolling up within 250px of top
    if (el.scrollTop < 250) {
      loadOlderMessages();
    }
  }, [loadOlderMessages]);

  // Automatically load initial viewport + buffer of newest messages for the selected conversation
  React.useEffect(() => {
    if (!selectedConvId) return;
    const target = conversations.find((c) => c.id === selectedConvId);
    if (!target) return;
    const busId = target.conversationId;

    const existingPg = msgPaginationRef.current[selectedConvId];
    if (existingPg?.initialized) return;

    msgPaginationRef.current[selectedConvId] = {
      hasMore: true,
      isLoadingMore: true,
      initialized: true,
    };

    hotsbotCrm
      .fetchMessagesPage(selectedConvId, busId, { first: getMsgPageSize() })
      .then((res) => {
        msgPaginationRef.current[selectedConvId] = {
          hasMore: res.hasMore,
          endCursor: res.endCursor,
          isLoadingMore: false,
          initialized: true,
        };

        if (res.messages.length > 0) {
          setConversations((prev) => {
            const currentItem = prev.find((c) => c.id === selectedConvId || (busId && c.conversationId === busId));
            if (!currentItem) return prev;

            const map = new Map<string, Message>();
            for (const m of [...currentItem.messages, ...res.messages]) {
              map.set(m.id, m);
            }
            const merged = Array.from(map.values()).sort((a, b) => {
              const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
              const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
              if (timeA && timeB && timeA !== timeB) return timeA - timeB;
              return (a.id || '').localeCompare(b.id || '');
            });

            const allNotes = merged
              .filter((m) => m.isInternalNote && m.text && m.text.trim())
              .map((m) => m.text.trim());

            return prev.map((item) => {
              if (item.id === selectedConvId || (busId && item.conversationId === busId)) {
                return {
                  ...item,
                  messages: merged,
                  customer: {
                    ...item.customer,
                    notes: allNotes.length > 0 ? Array.from(new Set(allNotes)) : item.customer.notes,
                  },
                };
              }
              return item;
            });
          });
        }
      })
      .catch((err) => {
        console.warn('[Hotsbot] Failed to fetch initial message page:', err);
        if (msgPaginationRef.current[selectedConvId]) {
          msgPaginationRef.current[selectedConvId].isLoadingMore = false;
        }
      });
  }, [selectedConvId, getMsgPageSize]);

  // Helper to reliably extract the latest message or conversation activity timestamp
  const getLastMessageTimestamp = (conv: Conversation): number => {
    if (conv.messages && Array.isArray(conv.messages) && conv.messages.length > 0) {
      for (let i = conv.messages.length - 1; i >= 0; i--) {
        const m = conv.messages[i];
        if (m?.createdAt) {
          const t = new Date(m.createdAt).getTime();
          if (!isNaN(t) && t > 0) return t;
        }
        if (m?.timestamp) {
          const t = new Date(m.timestamp).getTime();
          if (!isNaN(t) && t > 0) return t;
          const match = m.timestamp.match(/^(\d{1,2}):(\d{2})$/);
          if (match) {
            const d = new Date();
            d.setHours(parseInt(match[1], 10), parseInt(match[2], 10), 0, 0);
            return d.getTime();
          }
        }
      }
    }
    if (conv.lastMessageDate) {
      const t = new Date(conv.lastMessageDate).getTime();
      if (!isNaN(t) && t > 0) return t;
    }
    if (conv.updatedAt) {
      const t = new Date(conv.updatedAt).getTime();
      if (!isNaN(t) && t > 0) return t;
    }
    if (conv.createdAt) {
      const t = new Date(conv.createdAt).getTime();
      if (!isNaN(t) && t > 0) return t;
    }
    if (conv.lastMessageTime) {
      const match = conv.lastMessageTime.match(/^(\d{1,2}):(\d{2})$/);
      if (match) {
        const d = new Date();
        d.setHours(parseInt(match[1], 10), parseInt(match[2], 10), 0, 0);
        return d.getTime();
      }
    }
    return 0;
  };

  // Filters & Sorting
  const filteredConversations = useMemo(() => {
    const list = conversations.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (channelFilter !== 'all' && c.channel !== channelFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = c.customer.name.toLowerCase().includes(q);
        const matchHandle = c.customer.handleOrPhone.toLowerCase().includes(q);
        const matchLastMsg = c.lastMessageText.toLowerCase().includes(q);
        return matchName || matchHandle || matchLastMsg;
      }
      return true;
    });

    const sorted = [...list].sort((a, b) => {
      if (sortBy === 'alpha_asc') {
        return (a.customer.name || '').localeCompare(b.customer.name || '', 'az', { sensitivity: 'base' });
      }
      if (sortBy === 'alpha_desc') {
        return (b.customer.name || '').localeCompare(a.customer.name || '', 'az', { sensitivity: 'base' });
      }

      // History sorting (newest vs oldest based on last message sent/received)
      const timeA = getLastMessageTimestamp(a);
      const timeB = getLastMessageTimestamp(b);

      if (sortBy === 'oldest') {
        if (timeA && timeB && timeA !== timeB) return timeA - timeB;
        if (timeA && !timeB) return -1;
        if (!timeA && timeB) return 1;
        return (a.id || '').localeCompare(b.id || '');
      }

      // Default: 'newest' (latest message at top)
      if (timeA && timeB && timeA !== timeB) return timeB - timeA;
      if (timeA && !timeB) return -1;
      if (!timeA && timeB) return 1;
      return (b.id || '').localeCompare(a.id || '');
    });

    return sorted;
  }, [conversations, statusFilter, channelFilter, searchQuery, sortBy]);

  // Counts (always reflects full server totals when available)
  const counts = useMemo(() => {
    if (serverCounts) {
      return serverCounts;
    }
    const total = conversations.length;
    const needsHuman = conversations.filter((c) => c.status === 'needs_human').length;
    const aiActive = conversations.filter((c) => c.status === 'ai_active').length;
    const resolved = conversations.filter((c) => c.status === 'resolved').length;
    return { total, needsHuman, aiActive, resolved };
  }, [serverCounts, conversations]);

  // Actions
  const handleToggleAi = () => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === selectedConvId) {
          const nextPaused = !c.isAiPaused;
          hotsbotCrm.setAiPaused(c.id, nextPaused).catch(console.error);
          const systemText = nextPaused
            ? '👤 Live Agent took over this thread (Hotsbot AI paused).'
            : '🤖 Hotsbot AI chatbot resumed automatic responses.';
          const nowIso = new Date().toISOString();
          const systemMsg: Message = {
            id: 'sys-' + Date.now(),
            senderType: 'system',
            senderName: 'System',
            text: systemText,
            timestamp: formatTo24HourTime(new Date()),
            createdAt: nowIso,
            channel: c.channel,
          };
          // Persist the system action to Twenty CRM so it survives refreshes
          hotsbotCrm.sendMessage({
            conversationId: c.id,
            text: systemText,
            senderType: 'system',
            senderName: 'System',
            channel: c.channel,
            isInternalNote: false,
          }).catch((err) => console.error('[Hotsbot] Failed to persist system action message:', err));

          return {
            ...c,
            isAiPaused: nextPaused,
            status: nextPaused ? 'assigned' : 'ai_active',
            messages: [...c.messages, systemMsg],
          };
        }
        return c;
      })
    );
  };

  const handleSendMessage = () => {
    const textToSend = (messageInput || textareaRef.current?.value || '').trim();
    const attachmentToSend = (attachmentUrlInput || '').trim();
    if ((!textToSend && !attachmentToSend) || !selectedConversation) return;

    // Immediately reset React state and directly clear the DOM textarea
    setMessageInput('');
    setAttachmentUrlInput('');
    setShowAttachmentInput(false);
    if (textareaRef.current) {
      textareaRef.current.value = '';
    }
    // Safety timeout in case browser event or composition keeps text
    setTimeout(() => {
      setMessageInput('');
      if (textareaRef.current) {
        textareaRef.current.value = '';
      }
    }, 0);

    const nowStr = formatTo24HourTime(new Date());
    const nowIso = new Date().toISOString();

    // Use existing conversationId (e.g. platform user id 1113142259). Never create dynamic IDs like UUIDs.
    const businessConvId = selectedConversation.conversationId || selectedConversation.customer.id || selectedConversation.id;
    // 8-digit message id to not overlap with incoming API message ids (format: userid-messageid, e.g. 1113142259-84729104)
    const random8Digits = Math.floor(10000000 + Math.random() * 90000000).toString();
    const agentMessageId = `${businessConvId}-${random8Digits}`;

    const activeAgentName = currentAgent?.fullName?.trim() || 'Agent';

    const newMsg: Message = {
      id: agentMessageId,
      messageId: agentMessageId,
      conversationId: businessConvId,
      senderType: 'human',
      senderName: activeAgentName,
      text: textToSend,
      attachmentUrl: attachmentToSend || undefined,
      timestamp: nowStr,
      createdAt: nowIso,
      channel: selectedConversation.channel,
      isUnread: false,
    };

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === selectedConvId) {
          hotsbotCrm.sendMessage({
            conversationId: businessConvId,
            messageId: agentMessageId,
            text: textToSend,
            senderName: activeAgentName,
            channel: c.channel,
            personId: c.customer.personId,
            attachmentUrl: attachmentToSend || undefined,
          }).catch(console.error);

          return {
            ...c,
            lastMessageTime: nowStr,
            lastMessageDate: nowIso,
            updatedAt: nowIso,
            lastMessageText: textToSend || (attachmentToSend ? '📎 Fayl əlavəsi' : ''),
            status: c.status === 'needs_human' ? 'assigned' : c.status,
            messages: [...c.messages, newMsg],
          };
        }
        return c;
      })
    );
  };

  const handleOpenPersonView = async (personId: string) => {
    setIsLoadingEntity(true);
    setActiveView({ type: 'person', personId });
    try {
      const fullP = await hotsbotCrm.fetchFullPerson(personId);
      if (fullP) {
        setViewPerson(fullP);
      } else {
        const cust = conversations.find((c) => c.customer.personId === personId)?.customer || selectedConversation?.customer;
        if (!cust) return;
        setViewPerson({
          id: personId,
          firstName: cust.name.split(' ')[0] || 'Customer',
          lastName: cust.name.split(' ').slice(1).join(' ') || '',
          fullName: cust.name,
          jobTitle: cust.jobTitle,
          avatarUrl: cust.avatarUrl,
          primaryEmail: cust.primaryEmail || cust.email,
          primaryPhone: cust.primaryPhone || cust.handleOrPhone,
          instagram: cust.instagram,
          facebook: cust.facebook,
          linkedin: cust.linkedin,
          companyId: cust.companyId,
          companyName: cust.company,
          companyDetails: cust.companyDetails,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdBy: 'Twenty CRM',
          updatedBy: 'Twenty CRM',
          conversations: conversations.filter((c) => c.customer.personId === personId || c.customer.name === cust.name),
          messages: selectedConversation?.messages || [],
        });
      }
    } catch (err) {
      console.error('[Hotsbot] Failed to open person view:', err);
    } finally {
      setIsLoadingEntity(false);
    }
  };

  const handleOpenCompanyView = async (companyId: string) => {
    setIsLoadingEntity(true);
    setActiveView({ type: 'company', companyId });
    try {
      const fullC = await hotsbotCrm.fetchFullCompany(companyId);
      if (fullC) {
        setViewCompany(fullC);
      } else {
        const cust = conversations.find((c) => c.customer.companyId === companyId)?.customer || selectedConversation?.customer;
        if (!cust) return;
        setViewCompany({
          id: companyId,
          name: cust.company || 'Company',
          domainName: cust.companyDetails?.domainName || '',
          industry: cust.companyDetails?.industry || 'Ümumi Biznes',
          companySize: cust.companyDetails?.companySize || '1-10',
          businessEmail: cust.companyDetails?.businessEmail || '',
          businessPhone: cust.companyDetails?.businessPhone || '',
          whatsappNumber: cust.companyDetails?.whatsappNumber || '',
          instagram: cust.companyDetails?.instagram || '',
          facebook: cust.companyDetails?.facebook || '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdBy: 'Twenty CRM',
          updatedBy: 'Twenty CRM',
          people: [
            {
              id: cust.personId || cust.id,
              name: cust.name,
              jobTitle: cust.jobTitle,
              avatarUrl: cust.avatarUrl,
              email: cust.primaryEmail,
              phone: cust.primaryPhone,
              instagram: cust.instagram,
              facebook: cust.facebook,
            },
          ],
          conversations: conversations.filter((c) => c.customer.companyId === companyId || c.customer.company === cust.company),
        });
      }
    } catch (err) {
      console.error('[Hotsbot] Failed to open company view:', err);
    } finally {
      setIsLoadingEntity(false);
    }
  };

  const handleBackToInbox = (targetConvId?: string) => {
    setActiveView({ type: 'inbox' });
    if (targetConvId) {
      handleSelectConversation(targetConvId);
    } else if (isMobile) {
      setMobileView('conversations');
    }
  };

  const handleOpenEditContact = () => {
    if (activeView.type === 'person' && viewPerson) {
      setContactForm({
        name: viewPerson.fullName || '',
        jobTitle: viewPerson.jobTitle || '',
        avatarUrl: viewPerson.avatarUrl || '',
        email: viewPerson.primaryEmail || '',
        phone: viewPerson.primaryPhone || '',
        instagram: viewPerson.instagram || '',
        facebook: viewPerson.facebook || '',
        linkedin: viewPerson.linkedin || '',
        companyName: viewPerson.companyName || '',
        industry: viewPerson.companyDetails?.industry || '',
        companySize: viewPerson.companyDetails?.companySize || '',
        businessEmail: viewPerson.companyDetails?.businessEmail || '',
        businessPhone: viewPerson.companyDetails?.businessPhone || '',
        whatsappNumber: viewPerson.companyDetails?.whatsappNumber || '',
      });
    } else if (activeView.type === 'company' && viewCompany) {
      setContactForm({
        name: selectedConversation?.customer.name || '',
        jobTitle: selectedConversation?.customer.jobTitle || '',
        avatarUrl: selectedConversation?.customer.avatarUrl || '',
        email: selectedConversation?.customer.primaryEmail || '',
        phone: selectedConversation?.customer.primaryPhone || '',
        instagram: viewCompany.instagram || '',
        facebook: viewCompany.facebook || '',
        linkedin: viewCompany.linkedin || '',
        companyName: viewCompany.name || '',
        industry: viewCompany.industry || '',
        companySize: viewCompany.companySize || '',
        businessEmail: viewCompany.businessEmail || '',
        businessPhone: viewCompany.businessPhone || '',
        whatsappNumber: viewCompany.whatsappNumber || '',
      });
    } else if (selectedConversation) {
      const cust = selectedConversation.customer;
      const comp = cust.companyDetails;
      setContactForm({
        name: cust.name || '',
        jobTitle: cust.jobTitle || '',
        avatarUrl: cust.avatarUrl || '',
        email: cust.primaryEmail || cust.email || '',
        phone: cust.primaryPhone || cust.handleOrPhone || '',
        instagram: cust.instagram || '',
        facebook: cust.facebook || '',
        linkedin: cust.linkedin || '',
        companyName: comp?.name || cust.company || '',
        industry: comp?.industry || '',
        companySize: comp?.companySize || '',
        businessEmail: comp?.businessEmail || '',
        businessPhone: comp?.businessPhone || '',
        whatsappNumber: comp?.whatsappNumber || '',
      });
    }
    setShowEditContactModal(true);
  };

  const handleSaveContact = async () => {
    if (!contactForm.name.trim() || !selectedConversation) return;
    setIsSavingContact(true);
    try {
      const cust = selectedConversation.customer;
      let personId = cust.personId;
      let companyId = cust.companyId;

      if (personId) {
        const nameParts = contactForm.name.trim().split(' ');
        await hotsbotCrm.updatePersonProfile(personId, {
          firstName: nameParts[0] || 'Customer',
          lastName: nameParts.slice(1).join(' ') || '',
          jobTitle: contactForm.jobTitle,
          avatarUrl: contactForm.avatarUrl,
          primaryEmail: contactForm.email,
          primaryPhone: contactForm.phone,
          instagram: contactForm.instagram,
          facebook: contactForm.facebook,
        });

        if (companyId) {
          await hotsbotCrm.updateCompanyProfile(companyId, {
            name: contactForm.companyName,
            industry: contactForm.industry,
            companySize: contactForm.companySize,
            businessEmail: contactForm.businessEmail,
            businessPhone: contactForm.businessPhone,
            whatsappNumber: contactForm.whatsappNumber,
          });
        }
      } else {
        const res = await hotsbotCrm.ensurePersonAndCompanyForContact({
          name: contactForm.name,
          phone: contactForm.phone,
          email: contactForm.email,
          jobTitle: contactForm.jobTitle,
          avatarUrl: contactForm.avatarUrl,
          instagram: contactForm.instagram,
          facebook: contactForm.facebook,
          companyName: contactForm.companyName,
          industry: contactForm.industry,
          conversationId: selectedConversation.id,
        });
        personId = res.personId;
        companyId = res.companyId;
      }

      setConversations((prev) =>
        prev.map((c) => {
          if (c.id === selectedConversation.id) {
            return {
              ...c,
              customer: {
                ...c.customer,
                name: contactForm.name,
                jobTitle: contactForm.jobTitle,
                avatarUrl: contactForm.avatarUrl,
                email: contactForm.email,
                primaryEmail: contactForm.email,
                handleOrPhone: contactForm.phone,
                primaryPhone: contactForm.phone,
                instagram: contactForm.instagram,
                facebook: contactForm.facebook,
                linkedin: contactForm.linkedin,
                company: contactForm.companyName,
                personId: personId || c.customer.personId,
                companyId: companyId || c.customer.companyId,
                companyDetails: {
                  ...c.customer.companyDetails,
                  id: companyId || c.customer.companyDetails?.id,
                  name: contactForm.companyName,
                  industry: contactForm.industry,
                  companySize: contactForm.companySize,
                  businessEmail: contactForm.businessEmail,
                  businessPhone: contactForm.businessPhone,
                  whatsappNumber: contactForm.whatsappNumber,
                },
              },
            };
          }
          return c;
        })
      );
      setShowEditContactModal(false);
      if (personId) {
        hotsbotCrm.fetchFullPerson(personId).then((p) => p && setViewPerson(p));
      }
      if (companyId) {
        hotsbotCrm.fetchFullCompany(companyId).then((c) => c && setViewCompany(c));
      }
    } catch (err) {
      console.error('[Hotsbot] Failed to save contact/company:', err);
    } finally {
      setIsSavingContact(false);
    }
  };

  const handleApplyDraft = (text: string) => {
    setMessageInput(text);
  };

  const handleAddNote = () => {
    const noteText = newNoteInput.trim();
    if (!noteText || !selectedConvId) return;

    const currentConv = conversations.find((c) => c.id === selectedConvId);
    const convChannel = currentConv?.channel || 'whatsapp';

    const noteMsgId = 'note-' + Date.now();
    const nowIso = new Date().toISOString();
    const activeAgentName = currentAgent?.fullName?.trim() || 'Agent';
    const noteMessage: Message = {
      id: noteMsgId,
      senderType: 'human',
      senderName: activeAgentName,
      text: noteText,
      timestamp: formatTo24HourTime(new Date()),
      createdAt: nowIso,
      channel: convChannel,
      isInternalNote: true,
    };

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === selectedConvId) {
          return {
            ...c,
            customer: {
              ...c.customer,
              notes: [...c.customer.notes, noteText],
            },
            messages: [...c.messages, noteMessage],
          };
        }
        return c;
      })
    );
    setNewNoteInput('');

    // Persist internal note to Twenty CRM
    hotsbotCrm.sendMessage({
      conversationId: selectedConvId,
      text: noteText,
      senderType: 'human',
      senderName: activeAgentName,
      channel: convChannel,
      isInternalNote: true,
    }).then((createdMsg) => {
      if (createdMsg?.id) {
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id === selectedConvId) {
              return {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === noteMsgId
                    ? {
                      ...m,
                      id: createdMsg.id,
                      createdById: currentAgent?.id || currentAgent?.userId,
                      createdByName: activeAgentName,
                    }
                    : m
                ),
              };
            }
            return c;
          })
        );
      }
    }).catch((err) => console.error('[Hotsbot] Failed to persist internal note:', err));
  };

  const handleDeleteNote = async (noteMessageId: string) => {
    if (!noteMessageId || !selectedConvId) return;

    // Immediately remove from local state
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === selectedConvId) {
          const targetMsg = c.messages.find((m) => m.id === noteMessageId);
          const remainingMessages = c.messages.filter((m) => m.id !== noteMessageId);
          const remainingNotes = targetMsg?.text
            ? c.customer.notes.filter((n) => n.trim() !== targetMsg.text.trim())
            : c.customer.notes;

          return {
            ...c,
            customer: {
              ...c.customer,
              notes: remainingNotes,
            },
            messages: remainingMessages,
          };
        }
        return c;
      })
    );

    // Delete in Twenty CRM database
    try {
      await hotsbotCrm.deleteMessage(noteMessageId);
    } catch (err) {
      console.error('[Hotsbot] Failed to delete note from CRM:', err);
    }
  };

  const handleGenerateAiReply = () => {
    if (!selectedConversation) return;
    if (selectedConversation.id === 'conv-1') {
      setMessageInput('Salam Aysel xanım! Bəli, buketin lentinə qızılı xüsusi şriftlə istədiyiniz mətni yaza bilərik. Mətni bura göndərə bilərsiniz? Çatdırılma üçün isə Birbank QR ödəniş linkini dərhal təqdim edirəm.');
    } else if (selectedConversation.id === 'conv-3') {
      setMessageInput('Salam Kamran bəy! Mən şirkətin korporativ satış meneceriyəm. Əlaqə nömrənizi qeyd etdiniz (+994 55 311 00 22), 15 dəqiqə ərzində sizinlə əlaqə saxlayıb xüsusi B2B demo və tarif təklifini təqdim edəcəyəm.');
    } else {
      setMessageInput('Salam! Zəhmət olmasa təfərrüatları qeyd edin, dərhal köməklik göstərək.');
    }
  };

  const handleSelectConversation = (convId: string) => {
    setSelectedConvId(convId);
    if (isMobile) {
      setMobileView('messages');
    }
    const target = conversations.find((c) => c.id === convId);
    const busId = target?.conversationId;

    // If initial message page hasn't been fetched yet, fetch newest viewport + buffer immediately
    if (convId && !msgPaginationRef.current[convId]?.initialized) {
      msgPaginationRef.current[convId] = {
        hasMore: true,
        isLoadingMore: true,
        initialized: true,
      };
      hotsbotCrm
        .fetchMessagesPage(convId, busId, { first: getMsgPageSize() })
        .then((res) => {
          msgPaginationRef.current[convId] = {
            hasMore: res.hasMore,
            endCursor: res.endCursor,
            isLoadingMore: false,
            initialized: true,
          };
          if (res.messages.length > 0) {
            setConversations((prev) =>
              prev.map((item) => {
                if (item.id === convId || (busId && item.conversationId === busId)) {
                  const map = new Map<string, Message>();
                  for (const m of [...item.messages, ...res.messages]) {
                    map.set(m.id, m);
                  }
                  const merged = Array.from(map.values()).sort((a, b) => {
                    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
                    if (timeA && timeB && timeA !== timeB) return timeA - timeB;
                    return (a.id || '').localeCompare(b.id || '');
                  });
                  const allNotes = merged
                    .filter((m) => m.isInternalNote && m.text && m.text.trim())
                    .map((m) => m.text.trim());

                  return {
                    ...item,
                    messages: merged,
                    customer: {
                      ...item.customer,
                      notes: allNotes.length > 0 ? Array.from(new Set(allNotes)) : item.customer.notes,
                    },
                  };
                }
                return item;
              })
            );
          }
        })
        .catch(() => {
          if (msgPaginationRef.current[convId]) {
            msgPaginationRef.current[convId].isLoadingMore = false;
          }
        });
    }

    if (target && (target.unreadCount > 0 || target.messages.some((m) => m.isUnread))) {
      const unreadIds = target.messages.filter((m) => m.isUnread).map((m) => m.id);
      if (unreadIds.length > 0) {
        hotsbotCrm.markConversationAsRead(convId, unreadIds).catch(console.error);
      }
      setConversations((prev) =>
        prev.map((item) =>
          item.id === convId
            ? {
              ...item,
              unreadCount: 0,
              messages: item.messages.map((m) => ({ ...m, isUnread: false })),
            }
            : item
        )
      );
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        backgroundColor: '#FFFFFF',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        color: '#1A1A1A',
        overflow: 'hidden',
        fontSize: '13px',
      }}
    >
      {activeView.type === 'person' ? (
        <PersonViewPage
          person={viewPerson}
          isLoading={isLoadingEntity}
          onBack={handleBackToInbox}
          onOpenCompany={handleOpenCompanyView}
          onEdit={handleOpenEditContact}
          isMobile={isMobile}
        />
      ) : activeView.type === 'company' ? (
        <CompanyViewPage
          company={viewCompany}
          isLoading={isLoadingEntity}
          onBack={handleBackToInbox}
          onOpenPerson={handleOpenPersonView}
          onEdit={handleOpenEditContact}
          isMobile={isMobile}
        />
      ) : (
        <>
          {/* 1. NATIVE TWENTY SUB-HEADER TOOLBAR (Replaces previous non-Twenty banner) */}
          {(!isMobile || mobileView === 'conversations') && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: isMobile ? '6px 12px' : '8px 16px',
                borderBottom: '1px solid #EAEAEA',
                backgroundColor: '#FFFFFF',
                flexShrink: 0,
                gap: isMobile ? '8px' : '12px',
                overflowX: 'auto',
                flexWrap: isMobile ? 'nowrap' : 'wrap',
              }}
            >
              {/* Left: View Filter Tabs in Twenty CRM Style */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                {[
                  { id: 'all', label: 'Bütün söhbətlər', count: counts.total },
                  { id: 'needs_human', label: 'İnsan gözləyir', count: counts.needsHuman, alert: counts.needsHuman > 0 },
                  { id: 'ai_active', label: 'AI aktiv', count: counts.aiActive },
                  { id: 'resolved', label: 'Həll edilmiş', count: counts.resolved },
                ].map((tab) => {
                  const isActive = statusFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setStatusFilter(tab.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: isActive ? '#F0F0F0' : 'transparent',
                        color: isActive ? '#1A1A1A' : '#666666',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '5px 10px',
                        fontSize: isMobile ? '12px' : '13px',
                        fontWeight: isActive ? 600 : 400,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'background 0.12s ease',
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) e.currentTarget.style.background = '#F7F7F7';
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <span>{tab.label}</span>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 500,
                          padding: '1px 6px',
                          borderRadius: '10px',
                          background: tab.alert ? '#FEE2E2' : isActive ? '#E0E0E0' : '#F0F0F0',
                          color: tab.alert ? '#DC2626' : '#666666',
                        }}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Right: Operational Status & API Integration Controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '6px' : '10px', flexShrink: 0 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '3px 9px',
                    borderRadius: '20px',
                    backgroundColor: isLiveCrm ? '#ECFDF5' : '#F4F4F5',
                    border: isLiveCrm ? '1px solid #A7F3D0' : '1px solid #E4E4E7',
                    fontSize: '11px',
                    fontWeight: 500,
                    color: isLiveCrm ? '#065F46' : '#71717A',
                  }}
                >
                  <span
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      backgroundColor: isLiveCrm ? '#10B981' : '#A1A1AA',
                    }}
                  />
                  <span>
                    {isLoadingCrm
                      ? 'Yüklənir...'
                      : isSyncingBg
                        ? 'Sinxronlaşdırılır...'
                        : isLiveCrm
                          ? 'CRM Canlı'
                          : 'CRM Qoşulur...'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 2. THREE COLUMN LAYOUT / RESPONSIVE VIEW */}
          <div style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden', position: 'relative' }}>
            {/* LEFT COLUMN: CONVERSATION LIST */}
            {(!isMobile || mobileView === 'conversations') && (
              <div
                style={{
                  width: isMobile ? '100%' : '320px',
                  backgroundColor: '#FFFFFF',
                  borderRight: isMobile ? 'none' : '1px solid #EAEAEA',
                  display: 'flex',
                  flexDirection: 'column',
                  flexShrink: 0,
                  height: '100%',
                }}
              >
                {/* Search Box */}
                <div style={{ padding: '8px 12px', borderBottom: '1px solid #F0F0F0' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E0E0E0',
                      borderRadius: '6px',
                      padding: '5px 8px',
                      gap: '6px',
                    }}
                  >
                    <IconSearch size={14} color="#8A8A8A" />
                    <input
                      type="text"
                      placeholder="Axtar..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        outline: 'none',
                        fontSize: '12px',
                        width: '100%',
                        color: '#1A1A1A',
                      }}
                    />
                  </div>
                </div>

                {/* Channel Filter Pills (Twenty Style) */}
                <div
                  style={{
                    display: 'flex',
                    padding: '6px 12px',
                    gap: '4px',
                    borderBottom: '1px solid #F0F0F0',
                    overflowX: 'auto',
                  }}
                >
                  {[
                    { id: 'all', label: 'Hamısı' },
                    { id: 'instagram', label: 'Instagram' },
                    { id: 'whatsapp', label: 'WhatsApp' },
                    { id: 'telegram', label: 'Telegram' },
                    { id: 'facebook', label: 'Facebook' },
                    { id: 'tiktok', label: 'TikTok' },
                    { id: 'web', label: 'Veb' },
                  ].map((ch) => {
                    const isActive = channelFilter === ch.id;
                    return (
                      <button
                        key={ch.id}
                        onClick={() => setChannelFilter(ch.id)}
                        style={{
                          background: isActive ? '#0F172A' : '#F8FAFC',
                          color: isActive ? '#FFFFFF' : '#475569',
                          border: isActive ? '1px solid #0F172A' : '1px solid #E2E8F0',
                          borderRadius: '6px',
                          padding: '3px 8px',
                          fontSize: '11px',
                          fontWeight: 500,
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                          transition: 'all 0.15s ease',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                        }}
                      >
                        {ch.id !== 'all' && <ChannelIcon channel={ch.id as Channel} size={12} />}
                        <span>{ch.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Sorting & Total Count Bar */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    padding: '7px 12px',
                    background: '#F8FAFC',
                    borderBottom: '1px solid #E2E8F0',
                    flexShrink: 0,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#334155', fontWeight: 600, fontSize: '11.5px' }}>
                      <IconMessage size={12} color="#475569" />
                      <span>Söhbətlər ({filteredTotalCount !== null ? filteredTotalCount : filteredConversations.length})</span>
                    </div>
                    <span style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 500 }}>
                      {sortBy === 'newest' ? '🕒 Ən son mesaj' : sortBy === 'oldest' ? '⌛ İlk mesaj' : sortBy === 'alpha_asc' ? '🔤 A → Z' : '🔤 Z → A'}
                    </span>
                  </div>

                  {/* Quick Sorting Pills */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: '3px',
                      background: '#EDF2F7',
                      padding: '2px',
                      borderRadius: '6px',
                    }}
                  >
                    {[
                      { id: 'newest', label: 'Ən yeni', icon: '🕒' },
                      { id: 'oldest', label: 'Ən köhnə', icon: '⌛' },
                      { id: 'alpha_asc', label: 'A → Z', icon: '🔤' },
                      { id: 'alpha_desc', label: 'Z → A', icon: '🔤' },
                    ].map((item) => {
                      const isActive = sortBy === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => setSortBy(item.id as any)}
                          title={`Söhbətləri sırala: ${item.label}`}
                          style={{
                            background: isActive ? '#FFFFFF' : 'transparent',
                            color: isActive ? '#0F172A' : '#64748B',
                            border: isActive ? '1px solid #CBD5E1' : '1px solid transparent',
                            borderRadius: '5px',
                            padding: '4px 2px',
                            fontSize: '11px',
                            fontWeight: isActive ? 600 : 500,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '3px',
                            boxShadow: isActive ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                            transition: 'all 0.15s ease',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <span style={{ fontSize: '10px' }}>{item.icon}</span>
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Conversation List Items (Compact height ~46px; viewport + buffer auto-loaded on scroll) */}
                <div
                  ref={convListRef}
                  onScroll={handleConversationListScroll}
                  style={{ flex: 1, overflowY: 'auto', padding: '4px 6px' }}
                >
                  {filteredConversations.length === 0 ? (
                    <div style={{ padding: '40px 16px', textAlign: 'center', color: '#64748B' }}>
                      <IconMessage size={36} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
                      <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '4px', color: '#1E293B' }}>
                        {isLoadingCrm ? 'Söhbətlər yüklənir...' : 'Söhbət tapılmadı'}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B', lineHeight: '1.4' }}>
                        {isLoadingCrm
                          ? 'Sıralamaya uyğun söhbətlər avtomatik gətirilir...'
                          : 'Seçilmiş filtr və ya axtarış üzrə söhbət yoxdur.'}
                      </div>
                    </div>
                  ) : (
                    <>
                      {filteredConversations.map((c) => {
                        const isSelected = c.id === selectedConvId;
                        return (
                          <div
                            key={c.id}
                            onClick={() => handleSelectConversation(c.id)}
                            style={{
                              padding: '6px 8px',
                              borderRadius: '6px',
                              marginBottom: '1px',
                              cursor: 'pointer',
                              backgroundColor: isSelected ? '#EFF6FF' : 'transparent',
                              borderLeft: isSelected ? '3px solid #2563EB' : '3px solid transparent',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '2px',
                              transition: 'all 0.12s ease',
                              boxSizing: 'border-box',
                            }}
                            onMouseEnter={(e) => {
                              if (!isSelected) e.currentTarget.style.backgroundColor = '#F8FAFC';
                            }}
                            onMouseLeave={(e) => {
                              if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                          >
                            {/* Line 1: Avatar + Name + StatusChip + Time */}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, flex: 1 }}>
                                <div style={{ position: 'relative', flexShrink: 0 }}>
                                  <CustomerAvatar name={c.customer.name} avatarUrl={c.customer.avatarUrl} size={24} />
                                  <div style={{ position: 'absolute', bottom: -2, right: -2 }}>
                                    <ChannelIcon channel={c.channel} size={10} />
                                  </div>
                                </div>
                                <span
                                  style={{
                                    fontSize: '12.5px',
                                    fontWeight: isSelected ? 600 : 500,
                                    color: isSelected ? '#1D4ED8' : '#0F172A',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                  }}
                                >
                                  {c.customer.name}
                                </span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                                <StatusChip status={c.status} />
                                <span style={{ fontSize: '10.5px', color: '#94A3B8' }}>
                                  {formatTo24HourTime(c.lastMessageTime)}
                                </span>
                              </div>
                            </div>

                            {/* Line 2: Last message snippet + Unread Badge */}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', paddingLeft: '30px' }}>
                              <div
                                style={{
                                  fontSize: '11.5px',
                                  color: c.unreadCount > 0 ? '#0F172A' : '#64748B',
                                  fontWeight: c.unreadCount > 0 ? 600 : 400,
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  flex: 1,
                                }}
                              >
                                {c.lastMessageText}
                              </div>
                              {c.unreadCount > 0 && (
                                <span
                                  style={{
                                    background: '#EF4444',
                                    color: '#FFFFFF',
                                    fontSize: '10px',
                                    fontWeight: 700,
                                    padding: '0 5px',
                                    borderRadius: '8px',
                                    flexShrink: 0,
                                    lineHeight: '16px',
                                    height: '16px',
                                  }}
                                >
                                  {c.unreadCount}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      {isLoadingMoreConvs && (
                        <div style={{ padding: '10px', textAlign: 'center', fontSize: '11px', color: '#64748B' }}>
                          Daha çox söhbət yüklənir...
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}

            {/* CENTER COLUMN: CONVERSATION DETAILS & THREAD */}
            {(!isMobile || mobileView === 'messages') && (
              !selectedConversation ? (
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#FAFAFA',
                    padding: '32px',
                    color: '#64748B',
                    width: isMobile ? '100%' : 'auto',
                    height: '100%',
                  }}
                >
                  <IconMessage size={56} style={{ opacity: 0.35, marginBottom: '16px' }} />
                  <div style={{ fontSize: '18px', fontWeight: 600, color: '#1E293B', marginBottom: '8px' }}>
                    {isLoadingCrm ? 'Yüklənir...' : 'Söhbət seçilməyib'}
                  </div>
                  <div style={{ fontSize: '13px', color: '#64748B', maxWidth: '360px', textAlign: 'center', lineHeight: '1.5', marginBottom: '16px' }}>
                    {isLoadingCrm
                      ? 'CRM qeydləri gətirilir...'
                      : 'Sol paneldən söhbət seçin və ya yeni daxil olan mesajları gözləyin.'}
                  </div>
                  {isMobile && (
                    <button
                      onClick={() => setMobileView('conversations')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: '1px solid #CBD5E1',
                        background: '#FFFFFF',
                        color: '#1E293B',
                        fontSize: '13px',
                        fontWeight: 500,
                        cursor: 'pointer',
                      }}
                    >
                      <IconArrowLeft size={14} />
                      <span>Söhbətlərə qayıt</span>
                    </button>
                  )}
                </div>
              ) : (
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    backgroundColor: '#FAFAFA',
                    minWidth: 0,
                    width: isMobile ? '100%' : 'auto',
                    height: '100%',
                  }}
                >
                  {/* Thread Header Bar */}
                  <div
                    style={{
                      padding: isMobile ? '8px 12px' : '10px 16px',
                      backgroundColor: '#FFFFFF',
                      borderBottom: '1px solid #EAEAEA',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexShrink: 0,
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '6px' : '10px', minWidth: 0, flex: 1 }}>
                      {isMobile && (
                        <button
                          onClick={() => setMobileView('conversations')}
                          title="Söhbətlərə qayıt"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '30px',
                            height: '30px',
                            borderRadius: '6px',
                            border: '1px solid #EAEAEA',
                            background: '#FFFFFF',
                            color: '#1A1A1A',
                            cursor: 'pointer',
                            flexShrink: 0,
                            marginRight: '2px',
                          }}
                        >
                          <IconArrowLeft size={15} />
                        </button>
                      )}
                      <CustomerAvatar name={selectedConversation.customer.name} avatarUrl={selectedConversation.customer.avatarUrl} size={isMobile ? 32 : 36} />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, overflow: 'hidden' }}>
                          <span style={{ fontSize: isMobile ? '13px' : '14px', fontWeight: 600, color: '#1A1A1A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {selectedConversation.customer.name}
                          </span>
                          <ChannelIcon channel={selectedConversation.channel} size={13} />
                          <StatusChip status={selectedConversation.status} />
                        </div>
                        <div style={{ fontSize: '11px', color: '#8A8A8A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {(() => {
                            const hp = selectedConversation.customer.handleOrPhone;
                            if (!hp) return null;
                            if (hp.startsWith('@')) {
                              return (
                                <a
                                  href={`https://instagram.com/${hp.slice(1)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{ color: '#2563EB', textDecoration: 'underline' }}
                                >
                                  {hp}
                                </a>
                              );
                            }
                            return (
                              <a
                                href={`tel:${hp.replace(/[^0-9+]/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: '#2563EB', textDecoration: 'underline' }}
                              >
                                {hp}
                              </a>
                            );
                          })()}
                          {selectedConversation.customer.location ? ` · ${selectedConversation.customer.location}` : ''}
                        </div>
                      </div>
                    </div>

                    {/* Customer Panel Button */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        flexShrink: 0,
                      }}
                    >
                      <button
                        onClick={() => {
                          if (isMobile) {
                            setMobileView('customer');
                          } else {
                            setShowRightSidebar(!showRightSidebar);
                          }
                        }}
                        title="Müştəri təfərrüatları panelini aç"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: isMobile ? '4px' : '5px',
                          padding: isMobile ? '4px 8px' : '5px 12px',
                          borderRadius: '6px',
                          border: '1px solid #EAEAEA',
                          background: (!isMobile && showRightSidebar) || (isMobile && mobileView === 'customer') ? '#F0F0F0' : '#FFFFFF',
                          color: '#1A1A1A',
                          fontSize: isMobile ? '11.5px' : '12px',
                          fontWeight: 500,
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                          lineHeight: '1.2',
                        }}
                      >
                        <IconUser size={isMobile ? 12 : 14} color="#666666" />
                        <span>Müştəri</span>
                      </button>
                    </div>
                  </div>

                  {/* Attention Banner if Needs Human */}
                  {selectedConversation.status === 'needs_human' && (
                    <div
                      style={{
                        backgroundColor: '#FFFBEB',
                        borderBottom: '1px solid #FDE68A',
                        padding: '6px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: '12px',
                        color: '#92400E',
                        flexShrink: 0,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>⚠️</span>
                        <span>Müştəri fərdi xidmət tələb etdi. Süni intellekt dayandırılıb, menecer cavabı gözlənilir.</span>
                      </div>
                      <button
                        onClick={handleGenerateAiReply}
                        style={{
                          background: '#1A1A1A',
                          color: '#FFFFFF',
                          border: 'none',
                          borderRadius: '4px',
                          padding: '3px 8px',
                          fontSize: '11px',
                          fontWeight: 500,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <IconSparkles size={11} color="#FFFFFF" />
                        <span>AI ilə təklif hazırla</span>
                      </button>
                    </div>
                  )}

                  {/* Message List */}
                  <div
                    ref={messageListRef}
                    onScroll={handleMessageListScroll}
                    style={{
                      flex: 1,
                      overflowY: 'auto',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                    }}
                  >
                    {isLoadingOlderMsgs && (
                      <div style={{ textAlign: 'center', padding: '4px 0', fontSize: '11px', color: '#64748B' }}>
                        Əvvəlki mesajlar yüklənir...
                      </div>
                    )}
                    {sortedMessages.length === 0 ? (
                      <div style={{ textAlign: 'center', margin: '8px 0' }}>
                        <span
                          style={{
                            fontSize: '11px',
                            background: '#F1F5F9',
                            color: '#64748B',
                            padding: '3px 10px',
                            borderRadius: '12px',
                            border: '1px solid #E2E8F0',
                            fontWeight: 500,
                          }}
                        >
                          {formatChatDate(selectedConversation.lastMessageTime)}
                        </span>
                      </div>
                    ) : (
                      sortedMessages.map((m, idx) => {
                        const prevMsg = idx > 0 ? sortedMessages[idx - 1] : null;
                        const currentDateKey = m.createdAt ? new Date(m.createdAt).toDateString() : (m.timestamp || '');
                        const prevDateKey = prevMsg ? (prevMsg.createdAt ? new Date(prevMsg.createdAt).toDateString() : (prevMsg.timestamp || '')) : '';
                        const showDateDivider = idx === 0 || (currentDateKey && currentDateKey !== prevDateKey);

                        const isCustomer = m.senderType === 'customer';
                        const isAi = m.senderType === 'ai';
                        const isHuman = m.senderType === 'human';

                        return (
                          <React.Fragment key={m.id || `msg-${idx}`}>
                            {showDateDivider && (
                              <div style={{ textAlign: 'center', margin: '8px 0 4px 0' }}>
                                <span
                                  style={{
                                    fontSize: '11px',
                                    background: '#F1F5F9',
                                    color: '#475569',
                                    padding: '3px 12px',
                                    borderRadius: '12px',
                                    fontWeight: 500,
                                    border: '1px solid #E2E8F0',
                                    display: 'inline-block',
                                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.03)',
                                  }}
                                >
                                  {formatChatDate(m.createdAt || selectedConversation.lastMessageTime)}
                                </span>
                              </div>
                            )}

                            {m.isInternalNote ? (
                              (() => {
                                const canDelete = Boolean(
                                  currentAgent &&
                                  ((m.createdById && (m.createdById === currentAgent.id || m.createdById === currentAgent.userId)) ||
                                    (m.createdByName && m.createdByName.toLowerCase() === currentAgent.fullName.toLowerCase()) ||
                                    (!m.createdById && !m.createdByName && m.senderName && m.senderName.toLowerCase() === currentAgent.fullName.toLowerCase()))
                                );
                                return (
                                  <div style={{ display: 'flex', justifyContent: 'center', margin: '6px 0', width: '100%' }}>
                                    <div
                                      style={{
                                        backgroundColor: '#FFFBEB',
                                        border: '1px solid #FDE68A',
                                        borderLeft: '4px solid #D97706',
                                        borderRadius: '8px',
                                        padding: '8px 12px',
                                        fontSize: '12px',
                                        color: '#92400E',
                                        maxWidth: '85%',
                                        width: '100%',
                                        boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                                      }}
                                    >
                                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px', fontSize: '11px', fontWeight: 600, color: '#B45309' }}>
                                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                          <span>🔒 Daxili Qeyd</span>
                                          <span style={{ color: '#D97706' }}>•</span>
                                          <span style={{ color: '#92400E' }}>{m.senderName || m.createdByName || 'Agent'}</span>
                                        </div>
                                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                          <span style={{ fontSize: '10px', color: '#D97706' }}>{m.timestamp}</span>
                                          {canDelete && (
                                            <button
                                              type="button"
                                              onClick={() => handleDeleteNote(m.id)}
                                              title="Bu qeydi sil"
                                              style={{
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                padding: '2px',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: '#B45309',
                                                opacity: 0.75,
                                                transition: 'all 0.15s ease',
                                              }}
                                              onMouseEnter={(e) => {
                                                e.currentTarget.style.opacity = '1';
                                                e.currentTarget.style.color = '#DC2626';
                                              }}
                                              onMouseLeave={(e) => {
                                                e.currentTarget.style.opacity = '0.75';
                                                e.currentTarget.style.color = '#B45309';
                                              }}
                                            >
                                              <IconTrash size={12} />
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                      <div style={{ color: '#78350F', lineHeight: 1.45, whiteSpace: 'pre-wrap' }}>
                                        <RichTextWithLinks text={m.text} isCustomer={false} />
                                      </div>
                                    </div>
                                  </div>
                                );
                              })()
                            ) : m.senderType === 'system' ? (
                              <div style={{ display: 'flex', justifyContent: 'center', margin: '4px 0' }}>
                                <span
                                  style={{
                                    fontSize: '11px',
                                    backgroundColor: '#F1F5F9',
                                    color: '#64748B',
                                    padding: '3px 10px',
                                    borderRadius: '6px',
                                    textAlign: 'center',
                                    border: '1px solid #E2E8F0',
                                  }}
                                >
                                  <RichTextWithLinks text={m.text} isCustomer={true} />
                                </span>
                              </div>
                            ) : (
                              <div
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: isCustomer ? 'flex-start' : 'flex-end',
                                  maxWidth: '75%',
                                  alignSelf: isCustomer ? 'flex-start' : 'flex-end',
                                }}
                              >
                                {/* Sender Badge */}
                                <div
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    fontSize: '11px',
                                    color: '#8A8A8A',
                                    marginBottom: '2px',
                                  }}
                                >
                                  <span>{m.senderName}</span>
                                  {isAi && (
                                    <span
                                      style={{
                                        fontSize: '10px',
                                        color: '#6D28D9',
                                        background: '#F5F3FF',
                                        border: '1px solid #DDD6FE',
                                        padding: '0 4px',
                                        borderRadius: '3px',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '2px',
                                      }}
                                    >
                                      <IconSparkles size={9} color="#7C3AED" />
                                      AI ({Math.round((m.aiMetadata?.confidence ?? 0.98) * 100)}%)
                                    </span>
                                  )}
                                  {isHuman && (
                                    <span style={{ fontSize: '10px', color: '#1D4ED8', background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '0 4px', borderRadius: '3px' }}>
                                      Agent
                                    </span>
                                  )}
                                </div>

                                {/* Message Bubble */}
                                <div
                                  style={{
                                    padding: '8px 12px',
                                    borderRadius: isCustomer ? '2px 8px 8px 8px' : '8px 2px 8px 8px',
                                    backgroundColor: isCustomer
                                      ? '#FFFFFF'
                                      : isAi
                                        ? '#F5F3FF'
                                        : '#2563EB',
                                    color: isCustomer
                                      ? '#1E293B'
                                      : isAi
                                        ? '#1E293B'
                                        : '#FFFFFF',
                                    border: isCustomer
                                      ? '1px solid #E2E8F0'
                                      : isAi
                                        ? '1px solid #DDD6FE'
                                        : '1px solid #1D4ED8',
                                    fontSize: '13px',
                                    lineHeight: '1.45',
                                    whiteSpace: 'pre-wrap',
                                    boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                                  }}
                                >
                                  {m.text && (!m.attachmentUrl || m.text.trim() !== m.attachmentUrl.trim()) && (
                                    <RichTextWithLinks text={m.text} isCustomer={isCustomer || isAi} />
                                  )}
                                  {(m.attachmentUrl || (m.text && isMediaUrlString(m.text))) && (
                                    <MediaAttachmentViewer
                                      url={m.attachmentUrl || m.text}
                                      isCustomer={isCustomer || isAi}
                                    />
                                  )}
                                  <div
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'flex-end',
                                      gap: '4px',
                                      fontSize: '10px',
                                      color: isCustomer ? '#94A3B8' : isAi ? '#7C3AED' : '#DBEAFE',
                                      marginTop: '3px',
                                    }}
                                  >
                                    <span>{formatTo24HourTime(m.timestamp, m.createdAt)}</span>
                                    {!isCustomer && <IconCheck size={11} color={isAi ? '#7C3AED' : '#DBEAFE'} />}
                                  </div>
                                </div>
                              </div>
                            )}
                          </React.Fragment>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Quick Replies Strip */}
                  <div
                    style={{
                      padding: '6px 16px',
                      backgroundColor: '#FFFFFF',
                      borderTop: '1px solid #F0F0F0',
                      display: 'flex',
                      gap: '6px',
                      overflowX: 'auto',
                      flexShrink: 0,
                    }}
                  >
                    <span style={{ fontSize: '11px', color: '#8A8A8A', alignSelf: 'center', whiteSpace: 'nowrap' }}>
                      Şablon:
                    </span>
                    {[
                      'Salam, sizə necə kömək edə bilərəm?',
                      'PashaBank Birbank QR ödəniş linkini göndərirəm.',
                      'Rezervasiyanız təsdiqləndi ✅',
                      'Menecerimiz tezliklə sizinlə əlaqə saxlayacaq.',
                    ].map((tmpl, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleApplyDraft(tmpl)}
                        style={{
                          background: '#F5F5F5',
                          border: '1px solid #EAEAEA',
                          color: '#333333',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          fontSize: '11px',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                          transition: 'background 0.12s ease',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = '#EAEAEA')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = '#F5F5F5')}
                      >
                        {tmpl}
                      </button>
                    ))}
                  </div>

                  {/* Composer Box (Modern Refined Style) */}
                  <div
                    style={{
                      padding: '12px 18px',
                      backgroundColor: '#FFFFFF',
                      borderTop: '1px solid #F1F5F9',
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        border: isInputFocused ? '1px solid #3B82F6' : '1px solid #E2E8F0',
                        borderRadius: '10px',
                        backgroundColor: '#FFFFFF',
                        boxShadow: isInputFocused
                          ? '0 0 0 3px rgba(59, 130, 246, 0.12), 0 1px 3px rgba(0, 0, 0, 0.05)'
                          : '0 1px 3px rgba(0, 0, 0, 0.03)',
                        transition: 'all 0.15s ease',
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                      }}
                    >
                      {showAttachmentInput && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 10px',
                            backgroundColor: '#F8FAFC',
                            borderBottom: '1px solid #E2E8F0',
                          }}
                        >
                          <span style={{ fontSize: '13px' }}>📎</span>
                          <input
                            type="text"
                            value={attachmentUrlInput}
                            onChange={(e) => setAttachmentUrlInput(e.target.value)}
                            placeholder="Attachment URL (Şəkil, Audio, Video və ya fayl linki daxil edin)..."
                            style={{
                              flex: 1,
                              border: 'none',
                              background: 'transparent',
                              outline: 'none',
                              fontSize: '12px',
                              color: '#1E293B',
                            }}
                          />
                          {attachmentUrlInput && (
                            <button
                              type="button"
                              onClick={() => setAttachmentUrlInput('')}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: '#94A3B8',
                                cursor: 'pointer',
                                fontSize: '12px',
                                padding: '0 4px',
                              }}
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      )}
                      <textarea
                        ref={textareaRef}
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        onFocus={() => setIsInputFocused(true)}
                        onBlur={() => setIsInputFocused(false)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        placeholder="Cavabınızı yazın... (Enter göndərir, Shift+Enter yeni sətir)"
                        rows={2}
                        style={{
                          border: 'none',
                          outline: 'none',
                          fontSize: '13.5px',
                          lineHeight: '1.5',
                          fontFamily: 'inherit',
                          resize: 'none',
                          color: '#1E293B',
                          width: '100%',
                          padding: '10px 12px 6px 12px',
                          boxSizing: 'border-box',
                          background: 'transparent',
                        }}
                      />
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '6px 10px 8px 10px',
                          backgroundColor: '#FAFAFA',
                          borderTop: '1px solid #F1F5F9',
                        }}
                      >
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#64748B', minWidth: 0, flexShrink: 0 }}>
                          <ChannelIcon channel={selectedConversation.channel} size={15} />
                          {!isMobile && (
                            <>
                              <span style={{ fontWeight: 600, color: '#334155' }}>
                                {selectedConversation.channel === 'web'
                                  ? 'Veb'
                                  : selectedConversation.channel === 'whatsapp'
                                    ? 'WhatsApp'
                                    : selectedConversation.channel === 'telegram'
                                      ? 'Telegram'
                                      : selectedConversation.channel === 'facebook'
                                        ? 'Facebook'
                                        : selectedConversation.channel === 'tiktok'
                                          ? 'TikTok'
                                          : 'Instagram'}
                              </span>
                              <span style={{ color: '#CBD5E1' }}>•</span>
                              <span>{currentAgent?.fullName ? `${currentAgent.fullName} (Canlı Agent)` : 'Canlı Agent'}</span>
                            </>
                          )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <button
                            onClick={() => setShowAttachmentInput((prev) => !prev)}
                            type="button"
                            title="Media əlavə et (Audio, Şəkil, Video URL)"
                            style={{
                              background: showAttachmentInput ? '#EFF6FF' : '#F8FAFC',
                              border: showAttachmentInput ? '1px solid #3B82F6' : '1px solid #CBD5E1',
                              color: showAttachmentInput ? '#2563EB' : '#475569',
                              borderRadius: '6px',
                              padding: '5px 8px',
                              fontSize: '11.5px',
                              fontWeight: 500,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            <span>📎</span>
                            <span>Media URL</span>
                          </button>
                          <button
                            onClick={handleGenerateAiReply}
                            type="button"
                            title="Süni intellekt köməyi ilə avtomatik cavab qaralaması yarat"
                            style={{
                              background: '#F5F3FF',
                              border: '1px solid #DDD6FE',
                              color: '#7C3AED',
                              borderRadius: '6px',
                              padding: '5px 10px',
                              fontSize: '11.5px',
                              fontWeight: 500,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            <IconSparkles size={12} color="#7C3AED" />
                            <span>AI Qaralama</span>
                          </button>
                          <button
                            onClick={handleSendMessage}
                            disabled={!messageInput.trim() && !attachmentUrlInput.trim()}
                            type="button"
                            title={messageInput.trim() || attachmentUrlInput.trim() ? 'Mesajı göndər' : 'Mesaj mətni və ya media linki daxil edin'}
                            style={{
                              background: messageInput.trim() || attachmentUrlInput.trim() ? '#2563EB' : '#CBD5E1',
                              color: '#FFFFFF',
                              border: 'none',
                              borderRadius: '6px',
                              padding: '5px 14px',
                              fontSize: '12px',
                              fontWeight: 500,
                              cursor: messageInput.trim() || attachmentUrlInput.trim() ? 'pointer' : 'not-allowed',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              transition: 'all 0.15s ease',
                              boxShadow: messageInput.trim() || attachmentUrlInput.trim() ? '0 1px 2px rgba(37, 99, 235, 0.25)' : 'none',
                            }}
                          >
                            <span>Göndər</span>
                            <IconSend size={12} color="#FFFFFF" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            )}

            {/* RIGHT COLUMN: TWENTY CRM RECORD DETAILS STYLE */}
            {((!isMobile && showRightSidebar) || (isMobile && mobileView === 'customer')) && selectedConversation && (
              <div
                style={{
                  width: isMobile ? '100%' : '280px',
                  backgroundColor: '#FFFFFF',
                  borderLeft: isMobile ? 'none' : '1px solid #EAEAEA',
                  display: 'flex',
                  flexDirection: 'column',
                  flexShrink: 0,
                  overflowY: 'auto',
                  padding: '16px',
                  gap: '16px',
                  height: '100%',
                  boxSizing: 'border-box',
                }}
              >
                {isMobile && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #F0F0F0', flexShrink: 0 }}>
                    <button
                      onClick={() => setMobileView('messages')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '5px 10px',
                        borderRadius: '6px',
                        border: '1px solid #EAEAEA',
                        background: '#FFFFFF',
                        color: '#1A1A1A',
                        fontSize: '12px',
                        fontWeight: 500,
                        cursor: 'pointer',
                      }}
                    >
                      <IconArrowLeft size={14} />
                      <span>Mesajlara qayıt</span>
                    </button>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#1A1A1A' }}>Müştəri paneli</span>
                  </div>
                )}
                {/* Header info */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingBottom: '12px', borderBottom: '1px solid #F0F0F0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <CustomerAvatar name={selectedConversation.customer.name} avatarUrl={selectedConversation.customer.avatarUrl} size={44} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A1A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {selectedConversation.customer.name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#666666', display: 'flex', alignItems: 'center', gap: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <span>{selectedConversation.customer.jobTitle || 'Müştəri'}</span>
                        {selectedConversation.customer.company && (
                          <>
                            <span>•</span>
                            <span style={{ fontWeight: 500, color: '#4B5563' }}>{selectedConversation.customer.company}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* AI Status & Control Card */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      backgroundColor: selectedConversation.isAiPaused ? '#FFFBEB' : '#F5F3FF',
                      border: selectedConversation.isAiPaused ? '1px solid #FDE68A' : '1px solid #DDD6FE',
                      marginTop: '4px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                      <div
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '6px',
                          backgroundColor: selectedConversation.isAiPaused ? '#FEF3C7' : '#EDE9FE',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {selectedConversation.isAiPaused ? (
                          <IconUser size={15} color="#92400E" />
                        ) : (
                          <IconRobot size={15} color="#7C3AED" />
                        )}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '12px', fontWeight: 600, color: selectedConversation.isAiPaused ? '#92400E' : '#6D28D9' }}>
                          {selectedConversation.isAiPaused ? 'Canlı Agent Rejimi' : 'Hotsbot AI Aktivdir'}
                        </div>
                        <div style={{ fontSize: '10.5px', color: selectedConversation.isAiPaused ? '#B45309' : '#7C3AED' }}>
                          {selectedConversation.isAiPaused ? 'AI avtomatik cavabları dayandırılıb' : 'AI avtomatik cavablandırır'}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleToggleAi}
                      title={selectedConversation.isAiPaused ? 'AI avtomatik cavabları yenidən aktivləşdir' : 'AI dayandır və canlı rejimə keç'}
                      style={{
                        padding: '5px 10px',
                        borderRadius: '6px',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        border: 'none',
                        backgroundColor: selectedConversation.isAiPaused ? '#D97706' : '#7C3AED',
                        color: '#FFFFFF',
                        flexShrink: 0,
                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {selectedConversation.isAiPaused ? 'AI Qoş' : 'Dayandır'}
                    </button>
                  </div>

                  {/* CRM Navigation & Quick Edit Buttons */}
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '2px' }}>
                    <button
                      onClick={() => {
                        const cust = selectedConversation.customer;
                        if (cust.personId) {
                          handleOpenPersonView(cust.personId);
                        } else {
                          setViewPerson({
                            id: cust.id,
                            firstName: cust.name.split(' ')[0] || 'Customer',
                            lastName: cust.name.split(' ').slice(1).join(' ') || '',
                            fullName: cust.name,
                            jobTitle: cust.jobTitle || 'Müştəri',
                            avatarUrl: cust.avatarUrl,
                            primaryEmail: cust.primaryEmail || cust.email,
                            primaryPhone: cust.primaryPhone || cust.handleOrPhone,
                            instagram: cust.instagram,
                            facebook: cust.facebook,
                            linkedin: cust.linkedin,
                            companyId: cust.companyId,
                            companyName: cust.company,
                            companyDetails: cust.companyDetails,
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString(),
                            createdBy: 'Twenty CRM',
                            updatedBy: 'Twenty CRM',
                            conversations: [selectedConversation],
                            messages: selectedConversation.messages,
                          });
                          setActiveView({ type: 'person', personId: cust.id });
                        }
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '11px',
                        color: '#2563EB',
                        backgroundColor: '#EFF6FF',
                        border: '1px solid #BFDBFE',
                        padding: '3px 7px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: 500,
                      }}
                    >
                      <IconUser size={11} color="#2563EB" />
                      <span>CRM Şəxs</span>
                    </button>

                    <button
                      onClick={() => {
                        const cust = selectedConversation.customer;
                        if (cust.companyId) {
                          handleOpenCompanyView(cust.companyId);
                        } else {
                          setViewCompany({
                            id: 'comp-' + cust.id,
                            name: cust.company || 'Fərdi Müştəri',
                            domainName: cust.companyDetails?.domainName || '',
                            industry: cust.companyDetails?.industry || 'Ümumi Biznes',
                            companySize: cust.companyDetails?.companySize || '1-10',
                            businessEmail: cust.companyDetails?.businessEmail || '',
                            businessPhone: cust.companyDetails?.businessPhone || '',
                            whatsappNumber: cust.companyDetails?.whatsappNumber || '',
                            instagram: cust.companyDetails?.instagram || '',
                            facebook: cust.companyDetails?.facebook || '',
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString(),
                            createdBy: 'Twenty CRM',
                            updatedBy: 'Twenty CRM',
                            people: [
                              {
                                id: cust.personId || cust.id,
                                name: cust.name,
                                jobTitle: cust.jobTitle,
                                avatarUrl: cust.avatarUrl,
                                email: cust.primaryEmail,
                                phone: cust.primaryPhone,
                                instagram: cust.instagram,
                                facebook: cust.facebook,
                              },
                            ],
                            conversations: [selectedConversation],
                          });
                          setActiveView({ type: 'company', companyId: 'comp-' + cust.id });
                        }
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '11px',
                        color: '#059669',
                        backgroundColor: '#ECFDF5',
                        border: '1px solid #A7F3D0',
                        padding: '3px 7px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: 500,
                      }}
                    >
                      <IconBuildingSkyscraper size={11} color="#059669" />
                      <span>CRM Şirkət</span>
                    </button>

                    <button
                      onClick={handleOpenEditContact}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '11px',
                        color: '#6D28D9',
                        backgroundColor: '#F5F3FF',
                        border: '1px solid #DDD6FE',
                        padding: '3px 7px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: 500,
                      }}
                    >
                      <IconEdit size={11} color="#6D28D9" />
                      <span>Redaktə et</span>
                    </button>
                  </div>
                </div>

                {/* AI Summary Card (Twenty Card style) */}
                <div
                  style={{
                    backgroundColor: '#F9F8FD',
                    border: '1px solid #E4E0F4',
                    borderRadius: '6px',
                    padding: '10px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <IconSparkles size={12} color="#7C3AED" />
                      <span style={{ fontSize: '11px', fontWeight: 600, color: '#6D28D9', textTransform: 'uppercase' }}>
                        AI Xülasə & Təhlil
                      </span>
                    </div>
                    <span style={{ fontSize: '10px', background: '#FFFFFF', border: '1px solid #DDD6FE', color: '#6D28D9', padding: '1px 5px', borderRadius: '3px', fontWeight: 500 }}>
                      {selectedConversation.customer.language}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#333333', lineHeight: '1.4' }}>
                    {selectedConversation.customer.aiSummary}
                  </div>
                </div>

                {/* Priority, Intent & Sentiment Field Group */}
                <div
                  style={{
                    backgroundColor: '#F9FAFB',
                    border: '1px solid #E5E7EB',
                    borderRadius: '6px',
                    padding: '10px',
                  }}
                >
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#8A8A8A', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.4px' }}>
                    Təsnifat (AI & Prioritet)
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                      <span style={{ color: '#8A8A8A' }}>Prioritet</span>
                      {(() => {
                        const prio = (selectedConversation.customer.priority || 'NORMAL').toUpperCase();
                        const prioStyle =
                          prio === 'URGENT'
                            ? { bg: '#FEF2F2', color: '#DC2626', border: '#FECACA' }
                            : prio === 'HIGH'
                              ? { bg: '#FFFBEB', color: '#D97706', border: '#FDE68A' }
                              : prio === 'LOW'
                                ? { bg: '#F8FAFC', color: '#64748B', border: '#E2E8F0' }
                                : { bg: '#EFF6FF', color: '#2563EB', border: '#BFDBFE' };
                        return (
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 600,
                              padding: '1px 7px',
                              borderRadius: '4px',
                              backgroundColor: prioStyle.bg,
                              color: prioStyle.color,
                              border: `1px solid ${prioStyle.border}`,
                            }}
                          >
                            {prio}
                          </span>
                        );
                      })()}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                      <span style={{ color: '#8A8A8A' }}>Niyyət (Intent)</span>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 500,
                          padding: '1px 7px',
                          borderRadius: '4px',
                          backgroundColor: '#F5F3FF',
                          color: '#6D28D9',
                          border: '1px solid #DDD6FE',
                        }}
                      >
                        {selectedConversation.customer.detectedIntent || 'general'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                      <span style={{ color: '#8A8A8A' }}>Sentiment</span>
                      {(() => {
                        const sent = (selectedConversation.customer.sentiment || 'positive').toLowerCase();
                        const sentMeta =
                          sent === 'urgent'
                            ? { label: 'Təcili (Urgent)', bg: '#FEF2F2', color: '#DC2626', border: '#FECACA' }
                            : sent === 'negative'
                              ? { label: 'Mənfi (Negative)', bg: '#FFF1F2', color: '#E11D48', border: '#FECDD3' }
                              : sent === 'neutral'
                                ? { label: 'Neytral (Neutral)', bg: '#F8FAFC', color: '#475569', border: '#E2E8F0' }
                                : { label: 'Müsbət (Positive)', bg: '#F0FDF4', color: '#16A34A', border: '#BBF7D0' };
                        return (
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 500,
                              padding: '1px 7px',
                              borderRadius: '4px',
                              backgroundColor: sentMeta.bg,
                              color: sentMeta.color,
                              border: `1px solid ${sentMeta.border}`,
                            }}
                          >
                            {sentMeta.label}
                          </span>
                        );
                      })()}
                    </div>
                  </div>
                </div>

                {/* Fields list (Twenty CRM People Model properties) */}
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#8A8A8A', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.4px' }}>
                    Müştəri məlumatları (People)
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                      <span style={{ color: '#8A8A8A' }}>Kanal</span>
                      <span style={{ fontWeight: 500, color: '#1A1A1A', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <ChannelIcon channel={selectedConversation.channel} size={14} />
                        <span>{selectedConversation.channel.toUpperCase()}</span>
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                      <span style={{ color: '#8A8A8A' }}>Hesab/Tel</span>
                      {(() => {
                        const val = selectedConversation.customer.primaryPhone || selectedConversation.customer.handleOrPhone;
                        if (!val) return <span style={{ color: '#9CA3AF' }}>—</span>;
                        if (val.startsWith('@')) {
                          return (
                            <a
                              href={`https://instagram.com/${val.slice(1)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ fontWeight: 500, color: '#C13584', textDecoration: 'underline' }}
                            >
                              {val}
                            </a>
                          );
                        }
                        return (
                          <a
                            href={`tel:${val.replace(/[^0-9+]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontWeight: 500, color: '#2563EB', textDecoration: 'underline' }}
                          >
                            {val}
                          </a>
                        );
                      })()}
                    </div>
                    {selectedConversation.customer.primaryEmail && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                        <span style={{ color: '#8A8A8A' }}>Email</span>
                        <a
                          href={`mailto:${selectedConversation.customer.primaryEmail}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontWeight: 500, color: '#2563EB', textDecoration: 'underline' }}
                        >
                          {selectedConversation.customer.primaryEmail}
                        </a>
                      </div>
                    )}
                    {selectedConversation.customer.jobTitle && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                        <span style={{ color: '#8A8A8A' }}>Vəzifə</span>
                        <span style={{ fontWeight: 500, color: '#1A1A1A' }}>{selectedConversation.customer.jobTitle}</span>
                      </div>
                    )}
                    {selectedConversation.customer.instagram && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                        <span style={{ color: '#8A8A8A', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <InstagramLogo size={12} />
                          <span>Instagram</span>
                        </span>
                        <a
                          href={`https://instagram.com/${selectedConversation.customer.instagram.replace(/^@/, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontWeight: 500, color: '#C13584', textDecoration: 'underline' }}
                        >
                          {selectedConversation.customer.instagram}
                        </a>
                      </div>
                    )}
                    {selectedConversation.customer.facebook && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                        <span style={{ color: '#8A8A8A', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <FacebookLogo size={12} />
                          <span>Facebook</span>
                        </span>
                        <a
                          href={selectedConversation.customer.facebook.startsWith('http') ? selectedConversation.customer.facebook : `https://facebook.com/${selectedConversation.customer.facebook.replace(/^fb\.com\//, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontWeight: 500, color: '#1877F2', textDecoration: 'underline' }}
                        >
                          {selectedConversation.customer.facebook}
                        </a>
                      </div>
                    )}
                    {selectedConversation.customer.linkedin && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                        <span style={{ color: '#8A8A8A', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <LinkedInLogo size={12} />
                          <span>LinkedIn</span>
                        </span>
                        <a
                          href={selectedConversation.customer.linkedin.startsWith('http') ? selectedConversation.customer.linkedin : `https://linkedin.com/in/${selectedConversation.customer.linkedin}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontWeight: 500, color: '#0A66C2', textDecoration: 'underline' }}
                        >
                          {selectedConversation.customer.linkedin}
                        </a>
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                      <span style={{ color: '#8A8A8A' }}>Məsul</span>
                      <span style={{ fontWeight: 500, color: '#1A1A1A' }}>{selectedConversation.customer.assignedAgent || 'Menecer'}</span>
                    </div>
                  </div>
                </div>

                {/* Company Card (Companies Model) */}
                {(selectedConversation.customer.company || selectedConversation.customer.companyDetails) && (
                  <div
                    style={{
                      backgroundColor: '#F9FAFB',
                      border: '1px solid #E5E7EB',
                      borderRadius: '6px',
                      padding: '10px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '8px' }}>
                      <IconBuildingSkyscraper size={13} color="#374151" />
                      <span style={{ fontSize: '11px', fontWeight: 600, color: '#374151', textTransform: 'uppercase' }}>
                        Şirkət Məlumatları (Company)
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#6B7280' }}>Adı</span>
                        <span style={{ fontWeight: 600, color: '#111827' }}>
                          {selectedConversation.customer.companyDetails?.name || selectedConversation.customer.company}
                        </span>
                      </div>
                      {selectedConversation.customer.companyDetails?.industry && (
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: '#6B7280' }}>Sənaye</span>
                          <span style={{ fontWeight: 500, color: '#374151' }}>
                            {selectedConversation.customer.companyDetails.industry}
                          </span>
                        </div>
                      )}
                      {selectedConversation.customer.companyDetails?.companySize && (
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: '#6B7280' }}>Ölçü</span>
                          <span style={{ fontWeight: 500, color: '#374151' }}>
                            {selectedConversation.customer.companyDetails.companySize}
                          </span>
                        </div>
                      )}
                      {selectedConversation.customer.companyDetails?.businessEmail && (
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: '#6B7280' }}>Biznes Email</span>
                          <a
                            href={`mailto:${selectedConversation.customer.companyDetails.businessEmail}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontWeight: 500, color: '#2563EB', textDecoration: 'underline' }}
                          >
                            {selectedConversation.customer.companyDetails.businessEmail}
                          </a>
                        </div>
                      )}
                      {selectedConversation.customer.companyDetails?.businessPhone && (
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: '#6B7280' }}>Biznes Tel</span>
                          <a
                            href={`tel:${selectedConversation.customer.companyDetails.businessPhone.replace(/[^0-9+]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontWeight: 500, color: '#2563EB', textDecoration: 'underline' }}
                          >
                            {selectedConversation.customer.companyDetails.businessPhone}
                          </a>
                        </div>
                      )}
                      {selectedConversation.customer.companyDetails?.whatsappNumber && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ color: '#6B7280', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <WhatsAppLogo size={12} />
                            <span>WhatsApp</span>
                          </span>
                          <a
                            href={`https://wa.me/${selectedConversation.customer.companyDetails.whatsappNumber.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontWeight: 500, color: '#059669', textDecoration: 'underline' }}
                          >
                            {selectedConversation.customer.companyDetails.whatsappNumber}
                          </a>
                        </div>
                      )}
                      {selectedConversation.customer.companyDetails?.instagram && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ color: '#6B7280', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <InstagramLogo size={12} />
                            <span>Instagram</span>
                          </span>
                          <a
                            href={`https://instagram.com/${selectedConversation.customer.companyDetails.instagram.replace(/^@/, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontWeight: 500, color: '#C13584', textDecoration: 'underline' }}
                          >
                            {selectedConversation.customer.companyDetails.instagram}
                          </a>
                        </div>
                      )}
                      {selectedConversation.customer.companyDetails?.facebook && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ color: '#6B7280', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <FacebookLogo size={12} />
                            <span>Facebook</span>
                          </span>
                          <a
                            href={selectedConversation.customer.companyDetails.facebook.startsWith('http') ? selectedConversation.customer.companyDetails.facebook : `https://facebook.com/${selectedConversation.customer.companyDetails.facebook.replace(/^fb\.com\//, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontWeight: 500, color: '#1877F2', textDecoration: 'underline' }}
                          >
                            {selectedConversation.customer.companyDetails.facebook}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Tags (Twenty Tag Chips) */}
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#8A8A8A', textTransform: 'uppercase', marginBottom: '6px', letterSpacing: '0.4px' }}>
                    Teqlər
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {selectedConversation.customer.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        style={{
                          background: '#F0F0F0',
                          color: '#444444',
                          fontSize: '11px',
                          padding: '2px 6px',
                          borderRadius: '4px',
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Internal Staff Notes */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.4px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <IconEdit size={12} color="#64748B" />
                      <span>Daxili Qeydlər</span>
                    </span>
                    <span style={{ fontSize: '10px', color: '#64748B', background: '#F1F5F9', padding: '1px 6px', borderRadius: '4px', fontWeight: 500 }}>
                      {selectedConversation.customer.notes.length} qeyd
                    </span>
                  </div>

                  {selectedConversation.customer.notes.length === 0 ? (
                    <div style={{ fontSize: '11.5px', color: '#94A3B8', fontStyle: 'italic', padding: '4px 0' }}>
                      Hələ daxili qeyd əlavə edilməyib.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {(() => {
                        // Extract note messages from selectedConversation.messages
                        const noteMessages = selectedConversation.messages.filter(
                          (m) => m.isInternalNote && m.text && m.text.trim()
                        );
                        // Fallback to customer.notes if no note messages match
                        if (noteMessages.length > 0) {
                          return noteMessages.map((nm, idx) => {
                            const canDelete = Boolean(
                              currentAgent &&
                              ((nm.createdById && (nm.createdById === currentAgent.id || nm.createdById === currentAgent.userId)) ||
                                (nm.createdByName && nm.createdByName.toLowerCase() === currentAgent.fullName.toLowerCase()) ||
                                (!nm.createdById && !nm.createdByName && nm.senderName && nm.senderName.toLowerCase() === currentAgent.fullName.toLowerCase()))
                            );
                            const authorName = nm.senderName || nm.createdByName || 'Agent';

                            return (
                              <div
                                key={nm.id || idx}
                                style={{
                                  backgroundColor: '#F8FAFC',
                                  border: '1px solid #E2E8F0',
                                  borderLeft: '3px solid #3B82F6',
                                  borderRadius: '6px',
                                  padding: '7px 10px',
                                  fontSize: '12px',
                                  color: '#1E293B',
                                  lineHeight: 1.4,
                                  boxShadow: '0 1px 2px rgba(0, 0, 0, 0.02)',
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3px' }}>
                                  <span style={{ fontSize: '10.5px', fontWeight: 600, color: '#2563EB', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                    <span>📌 {authorName}</span>
                                  </span>
                                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                    <span style={{ fontSize: '10px', color: '#94A3B8' }}>{nm.timestamp || 'Daxili'}</span>
                                    {canDelete && (
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteNote(nm.id)}
                                        title="Bu qeydi sil"
                                        style={{
                                          background: 'none',
                                          border: 'none',
                                          cursor: 'pointer',
                                          padding: '2px',
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          color: '#94A3B8',
                                          transition: 'all 0.15s ease',
                                        }}
                                        onMouseEnter={(e) => {
                                          e.currentTarget.style.color = '#DC2626';
                                        }}
                                        onMouseLeave={(e) => {
                                          e.currentTarget.style.color = '#94A3B8';
                                        }}
                                      >
                                        <IconTrash size={12} />
                                      </button>
                                    )}
                                  </div>
                                </div>
                                <div style={{ wordBreak: 'break-word', color: '#334155' }}>{nm.text}</div>
                              </div>
                            );
                          });
                        }

                        // Fallback render
                        return selectedConversation.customer.notes.map((note, idx) => (
                          <div
                            key={idx}
                            style={{
                              backgroundColor: '#F8FAFC',
                              border: '1px solid #E2E8F0',
                              borderLeft: '3px solid #3B82F6',
                              borderRadius: '6px',
                              padding: '7px 10px',
                              fontSize: '12px',
                              color: '#1E293B',
                              lineHeight: 1.4,
                              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.02)',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3px' }}>
                              <span style={{ fontSize: '10.5px', fontWeight: 600, color: '#2563EB', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                <span>📌 Qeyd #{idx + 1}</span>
                              </span>
                              <span style={{ fontSize: '10px', color: '#94A3B8' }}>Daxili komanda</span>
                            </div>
                            <div style={{ wordBreak: 'break-word', color: '#334155' }}>{note}</div>
                          </div>
                        ));
                      })()}
                    </div>
                  )}

                  {/* Fancy Note Composer Box */}
                  <div
                    style={{
                      border: isNoteInputFocused ? '1px solid #3B82F6' : '1px solid #E2E8F0',
                      borderRadius: '8px',
                      backgroundColor: '#FFFFFF',
                      boxShadow: isNoteInputFocused
                        ? '0 0 0 3px rgba(59, 130, 246, 0.12), 0 1px 3px rgba(0, 0, 0, 0.05)'
                        : '0 1px 2px rgba(0, 0, 0, 0.03)',
                      transition: 'all 0.15s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      overflow: 'hidden',
                      marginTop: '2px',
                    }}
                  >
                    <textarea
                      rows={2}
                      placeholder="Daxili qeyd yazın... (Enter əlavə edir, Shift+Enter yeni sətir)"
                      value={newNoteInput}
                      onChange={(e) => setNewNoteInput(e.target.value)}
                      onFocus={() => setIsNoteInputFocused(true)}
                      onBlur={() => setIsNoteInputFocused(false)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleAddNote();
                        }
                      }}
                      style={{
                        border: 'none',
                        outline: 'none',
                        fontSize: '12px',
                        lineHeight: '1.4',
                        fontFamily: 'inherit',
                        resize: 'none',
                        color: '#1E293B',
                        width: '100%',
                        padding: '8px 10px 4px 10px',
                        boxSizing: 'border-box',
                        background: 'transparent',
                      }}
                    />
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '5px 8px 6px 8px',
                        backgroundColor: '#FAFAFA',
                        borderTop: '1px solid #F1F5F9',
                      }}
                    >
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '10.5px', color: '#64748B' }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#F59E0B' }} />
                        <span style={{ fontWeight: 500 }}>Yalnız komandaya görünür</span>
                      </div>
                      <button
                        onClick={handleAddNote}
                        disabled={!newNoteInput.trim()}
                        type="button"
                        title={newNoteInput.trim() ? 'Qeydi əlavə et' : 'Qeyd mətni daxil edin'}
                        style={{
                          background: newNoteInput.trim() ? '#2563EB' : '#CBD5E1',
                          color: '#FFFFFF',
                          border: 'none',
                          borderRadius: '5px',
                          padding: '4px 10px',
                          fontSize: '11px',
                          fontWeight: 500,
                          cursor: newNoteInput.trim() ? 'pointer' : 'not-allowed',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          transition: 'all 0.15s ease',
                          boxShadow: newNoteInput.trim() ? '0 1px 2px rgba(37, 99, 235, 0.2)' : 'none',
                        }}
                      >
                        <IconPlus size={11} color="#FFFFFF" />
                        <span>Əlavə et</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Contact & Company Quick Edit Modal */}
      {showEditContactModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '10px',
              width: '560px',
              maxWidth: '92vw',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              border: '1px solid #E5E7EB',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F0F0F0', paddingBottom: '10px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#111827' }}>
                  Müştəri və Şirkət Məlumatlarını Redaktə Et
                </h3>
                <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#6B7280' }}>
                  Twenty CRM People & Companies obyektləri ilə sinxronlaşdırılır.
                </p>
              </div>
              <button
                onClick={() => setShowEditContactModal(false)}
                style={{
                  border: 'none',
                  background: '#F3F4F6',
                  borderRadius: '6px',
                  padding: '4px 8px',
                  fontSize: '12px',
                  cursor: 'pointer',
                  color: '#4B5563',
                }}
              >
                ✕
              </button>
            </div>

            {/* People Section */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                👤 Şəxs (People)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#6B7280', marginBottom: '3px' }}>Ad və Soyad *</label>
                  <input
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', fontSize: '12px', border: '1px solid #D1D5DB', borderRadius: '4px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#6B7280', marginBottom: '3px' }}>Vəzifə (Job Title)</label>
                  <input
                    type="text"
                    value={contactForm.jobTitle}
                    onChange={(e) => setContactForm({ ...contactForm, jobTitle: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', fontSize: '12px', border: '1px solid #D1D5DB', borderRadius: '4px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#6B7280', marginBottom: '3px' }}>Telefon (Phones)</label>
                  <input
                    type="text"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', fontSize: '12px', border: '1px solid #D1D5DB', borderRadius: '4px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#6B7280', marginBottom: '3px' }}>Email (Emails)</label>
                  <input
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', fontSize: '12px', border: '1px solid #D1D5DB', borderRadius: '4px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#6B7280', marginBottom: '3px' }}>Instagram</label>
                  <input
                    type="text"
                    placeholder="@username"
                    value={contactForm.instagram}
                    onChange={(e) => setContactForm({ ...contactForm, instagram: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', fontSize: '12px', border: '1px solid #D1D5DB', borderRadius: '4px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#6B7280', marginBottom: '3px' }}>Facebook</label>
                  <input
                    type="text"
                    placeholder="fb.com/username"
                    value={contactForm.facebook}
                    onChange={(e) => setContactForm({ ...contactForm, facebook: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', fontSize: '12px', border: '1px solid #D1D5DB', borderRadius: '4px', boxSizing: 'border-box' }}
                  />
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '11px', color: '#6B7280', marginBottom: '3px' }}>Avatar Şəkli URL</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={contactForm.avatarUrl}
                    onChange={(e) => setContactForm({ ...contactForm, avatarUrl: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', fontSize: '12px', border: '1px solid #D1D5DB', borderRadius: '4px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
            </div>

            {/* Company Section */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid #F0F0F0', paddingTop: '10px' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                🏢 Şirkət (Companies)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#6B7280', marginBottom: '3px' }}>Şirkət Adı</label>
                  <input
                    type="text"
                    value={contactForm.companyName}
                    onChange={(e) => setContactForm({ ...contactForm, companyName: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', fontSize: '12px', border: '1px solid #D1D5DB', borderRadius: '4px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#6B7280', marginBottom: '3px' }}>Sənaye (Industry)</label>
                  <select
                    value={contactForm.industry}
                    onChange={(e) => setContactForm({ ...contactForm, industry: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', fontSize: '12px', border: '1px solid #D1D5DB', borderRadius: '4px', boxSizing: 'border-box', background: '#fff' }}
                  >
                    <option value="">Seçin (Select)</option>
                    <option value="AUTOMOTIVE">Automotive</option>
                    <option value="BEAUTY_SALON">Beauty Salon</option>
                    <option value="RESTAURANT_CAFE">Restaurant & Cafe</option>
                    <option value="HEALTHCARE_CLINIC">Healthcare & Clinic</option>
                    <option value="E_COMMERCE_RETAIL">E-Commerce & Retail</option>
                    <option value="ENTERTAINMENT">Entertainment</option>
                    <option value="REAL_ESTATE">Real Estate</option>
                    <option value="EDUCATION">Education</option>
                    <option value="CLUB_ASSOCIATION">Club / Association</option>
                    <option value="COMMUNITY_CENTER">Community Center</option>
                    <option value="CULTURAL_CENTER">Cultural Center</option>
                    <option value="DENTIST">Dentist</option>
                    <option value="GOLF_COURSE">Golf Course</option>
                    <option value="HOLIDAY_RENTAL">Holiday Rental</option>
                    <option value="HOTEL_MOTEL">Hotel / Motel</option>
                    <option value="LEISURE_CENTER">Leisure Center</option>
                    <option value="NIGHTLIFE">Nightlife</option>
                    <option value="RENT_A_CAR_FACILITY">Rent-A-Car Facility</option>
                    <option value="REPAIR_FACILITY">Repair Facility</option>
                    <option value="SPORTS_CENTER">Sports Center</option>
                    <option value="STADIUM">Stadium</option>
                    <option value="SWIMMING_POOL">Swimming Pool</option>
                    <option value="TENNIS_COURT">Tennis Court</option>
                    <option value="WATER_SPORT">Water Sport</option>
                    <option value="WINERY">Winery</option>
                    <option value="ZOOS_ARBORETA_BOTANICAL_GARDEN">Zoos / Arboreta / Botanical Garden</option>
                    <option value="PROFESSIONAL_SERVICES">Professional Services</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#6B7280', marginBottom: '3px' }}>Şirkət Ölçüsü (Company Size)</label>
                  <select
                    value={contactForm.companySize}
                    onChange={(e) => setContactForm({ ...contactForm, companySize: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', fontSize: '12px', border: '1px solid #D1D5DB', borderRadius: '4px', boxSizing: 'border-box', background: '#fff' }}
                  >
                    <option value="">Seçin (Select)</option>
                    <option value="1–5">1–5</option>
                    <option value="6–20">6–20</option>
                    <option value="21–50">21–50</option>
                    <option value="51–200">51–200</option>
                    <option value="200+">200+</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#6B7280', marginBottom: '3px' }}>WhatsApp Nömrəsi</label>
                  <input
                    type="text"
                    placeholder="+99450..."
                    value={contactForm.whatsappNumber}
                    onChange={(e) => setContactForm({ ...contactForm, whatsappNumber: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', fontSize: '12px', border: '1px solid #D1D5DB', borderRadius: '4px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#6B7280', marginBottom: '3px' }}>Biznes Email</label>
                  <input
                    type="email"
                    value={contactForm.businessEmail}
                    onChange={(e) => setContactForm({ ...contactForm, businessEmail: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', fontSize: '12px', border: '1px solid #D1D5DB', borderRadius: '4px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#6B7280', marginBottom: '3px' }}>Biznes Telefon</label>
                  <input
                    type="text"
                    value={contactForm.businessPhone}
                    onChange={(e) => setContactForm({ ...contactForm, businessPhone: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', fontSize: '12px', border: '1px solid #D1D5DB', borderRadius: '4px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #F0F0F0', paddingTop: '12px', marginTop: '4px' }}>
              <button
                onClick={() => setShowEditContactModal(false)}
                disabled={isSavingContact}
                style={{
                  background: '#F3F4F6',
                  color: '#4B5563',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '6px 14px',
                  fontSize: '12px',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                Ləğv et
              </button>
              <button
                onClick={handleSaveContact}
                disabled={isSavingContact}
                style={{
                  background: '#1A1A1A',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '6px 16px',
                  fontSize: '12px',
                  fontWeight: 500,
                  cursor: isSavingContact ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                {isSavingContact ? 'Saxlanılır...' : 'Yadda Saxla'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: MAIN_PAGE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: APP_DISPLAY_NAME,
  description: `${APP_DISPLAY_NAME} front component displaying the full customer inbox`,
  component: MainPage,
});
