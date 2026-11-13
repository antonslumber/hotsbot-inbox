import { defineFrontComponent } from 'twenty-sdk/define';
import React, { useState, useMemo, useEffect } from 'react';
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
  IconRefresh,
  IconBuildingSkyscraper,
  IconEdit,
  IconExternalLink,
  IconArrowLeft,
  IconMessage,
  IconMail,
  IconPhone,
} from 'twenty-ui/icon';
import { Channel, CompanyFullRecord, Conversation, ConversationStatus, Message, PersonFullRecord } from './types';
import { hotsbotCrm } from './crm-service';
import { INITIAL_CONVERSATIONS } from './mock-data';

// --- Minimalist Twenty-Style Brand Badges ---
const ChannelIcon: React.FC<{ channel: Channel; size?: number }> = ({ channel, size = 14 }) => {
  switch (channel) {
    case 'instagram':
      return (
        <span
          title="Instagram Direct"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: size + 4,
            height: size + 4,
            borderRadius: '4px',
            background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
            color: '#fff',
            fontSize: size * 0.7,
            lineHeight: 1,
            flexShrink: 0,
          }}
        >
          📷
        </span>
      );
    case 'whatsapp':
      return (
        <span
          title="WhatsApp Business"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: size + 4,
            height: size + 4,
            borderRadius: '4px',
            background: '#25D366',
            color: '#fff',
            fontSize: size * 0.7,
            lineHeight: 1,
            flexShrink: 0,
          }}
        >
          💬
        </span>
      );
    case 'telegram':
      return (
        <span
          title="Telegram"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: size + 4,
            height: size + 4,
            borderRadius: '4px',
            background: '#2AABEE',
            color: '#fff',
            fontSize: size * 0.7,
            lineHeight: 1,
            flexShrink: 0,
          }}
        >
          ✈️
        </span>
      );
    case 'web':
      return (
        <span
          title="Website Widget"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: size + 4,
            height: size + 4,
            borderRadius: '4px',
            background: '#1A1A1A',
            color: '#fff',
            fontSize: size * 0.7,
            lineHeight: 1,
            flexShrink: 0,
          }}
        >
          🌐
        </span>
      );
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

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      elements.push(text.slice(lastIndex, match.index));
    }

    const rawMatch = match[0];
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
          key={match.index}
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
  }

  if (lastIndex < text.length) {
    elements.push(text.slice(lastIndex));
  }

  return <span style={style}>{elements}</span>;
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
}> = ({ person, isLoading, onBack, onOpenCompany, onEdit }) => {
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
              padding: '6px 12px',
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
            <span>İnboksa Qayıt</span>
          </button>
        </div>
        <div>Məlumatlar yüklənir...</div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#F9FAFB', overflowY: 'auto' }}>
      {/* Top Navbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 24px',
          background: '#FFFFFF',
          borderBottom: '1px solid #E5E7EB',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => onBack()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              background: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 500,
              color: '#374151',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F3F4F6')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
          >
            <IconArrowLeft size={14} color="#374151" />
            <span>İnboksa Qayıt</span>
          </button>
          <div style={{ height: '16px', width: '1px', background: '#E5E7EB' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
            <span style={{ color: '#6B7280' }}>CRM Şəxslər</span>
            <span style={{ color: '#9CA3AF' }}>/</span>
            <span style={{ fontWeight: 600, color: '#111827' }}>{person.fullName}</span>
          </div>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 500,
              padding: '2px 8px',
              borderRadius: '12px',
              backgroundColor: person.deletedAt ? '#FEE2E2' : '#ECFDF5',
              color: person.deletedAt ? '#DC2626' : '#059669',
              border: person.deletedAt ? '1px solid #FECACA' : '1px solid #A7F3D0',
            }}
          >
            {person.deletedAt ? 'Silinib' : 'Aktiv'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={onEdit}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              padding: '6px 12px',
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
            <span>Redaktə et</span>
          </button>
          {person.id && !person.id.startsWith('conv_') && (
            <a
              href={`/objects/people/${person.id}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 12px',
                background: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 500,
                color: '#374151',
                textDecoration: 'none',
              }}
            >
              <span>CRM-də Aç</span>
              <IconExternalLink size={12} color="#6B7280" />
            </a>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ padding: '24px', maxWidth: '1200px', width: '100%', margin: '0 auto', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Profile Header Card */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: '10px',
            padding: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <CustomerAvatar name={person.fullName} avatarUrl={person.avatarUrl} size={64} />
            <div>
              <div style={{ fontSize: '20px', fontWeight: 600, color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>{person.fullName}</span>
                {person.jobTitle && (
                  <span style={{ fontSize: '13px', fontWeight: 400, color: '#6B7280' }}>
                    • {person.jobTitle}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px', flexWrap: 'wrap' }}>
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
                    style={{ fontSize: '12px', color: '#C13584', fontWeight: 500, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <span>📷 <span style={{ textDecoration: 'underline' }}>{person.instagram}</span></span>
                  </a>
                )}
                {person.facebook && (
                  <a
                    href={person.facebook.startsWith('http') ? person.facebook : `https://facebook.com/${person.facebook.replace(/^fb\.com\//, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '12px', color: '#1877F2', fontWeight: 500, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <span>📘 <span style={{ textDecoration: 'underline' }}>{person.facebook}</span></span>
                  </a>
                )}
                {person.linkedin && (
                  <a
                    href={person.linkedin.startsWith('http') ? person.linkedin : `https://linkedin.com/in/${person.linkedin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '12px', color: '#0A66C2', fontWeight: 500, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <span>💼 <span style={{ textDecoration: 'underline' }}>{person.linkedin}</span></span>
                  </a>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', borderLeft: '1px solid #F3F4F6', paddingLeft: '20px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 600, color: '#111827' }}>{person.conversations?.length || 0}</div>
              <div style={{ fontSize: '11px', color: '#6B7280', textTransform: 'uppercase' }}>Söhbət</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 600, color: '#111827' }}>{person.messages?.length || 0}</div>
              <div style={{ fontSize: '11px', color: '#6B7280', textTransform: 'uppercase' }}>Mesaj</div>
            </div>
          </div>
        </div>

        {/* 2-Column Split: Activity/Conversations on Left, Properties on Right */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '20px' }}>
          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Conversations Card */}
            <div style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '10px', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: 600, color: '#111827' }}>
                  <IconMessage size={16} color="#4B5563" />
                  <span>Əlaqəli Söhbətlər ({person.conversations?.length || 0})</span>
                </div>
              </div>

              {(!person.conversations || person.conversations.length === 0) ? (
                <div style={{ padding: '24px', textAlign: 'center', color: '#9CA3AF', fontSize: '13px' }}>
                  Bu şəxs ilə hələ heç bir söhbət qeydə alınmayıb.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {person.conversations.map((conv) => (
                    <div
                      key={conv.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px',
                        border: '1px solid #E5E7EB',
                        borderRadius: '8px',
                        backgroundColor: '#FAFAFA',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        <ChannelIcon channel={conv.channel} size={16} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>
                              {conv.channel.toUpperCase()} Söhbəti
                            </span>
                            <StatusChip status={conv.status} />
                          </div>
                          <div style={{ fontSize: '12px', color: '#6B7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '380px', marginTop: '2px' }}>
                            {conv.lastMessageText || 'Mesaj yoxdur'}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '11px', color: '#9CA3AF' }}>{conv.lastMessageTime}</span>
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
            <div style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '10px', padding: '16px' }}>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#111827', marginBottom: '12px' }}>
                Son Mesaj Tarixçəsi ({person.messages?.length || 0})
              </div>
              {(!person.messages || person.messages.length === 0) ? (
                <div style={{ padding: '20px', textAlign: 'center', color: '#9CA3AF', fontSize: '13px' }}>
                  Mesaj tapılmadı.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '320px', overflowY: 'auto' }}>
                  {person.messages.slice(-8).map((m) => (
                    <div
                      key={m.id}
                      style={{
                        padding: '8px 12px',
                        borderRadius: '6px',
                        background: m.senderType === 'customer' ? '#F3F4F6' : '#EFF6FF',
                        border: m.senderType === 'customer' ? '1px solid #E5E7EB' : '1px solid #BFDBFE',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#6B7280', marginBottom: '3px' }}>
                        <span style={{ fontWeight: 600, color: m.senderType === 'customer' ? '#374151' : '#1D4ED8' }}>
                          {m.senderName} ({m.senderType.toUpperCase()})
                        </span>
                        <span>{m.timestamp}</span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#1F2937', lineHeight: 1.4 }}>
                        <RichTextWithLinks text={m.text} isCustomer={true} />
                      </div>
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
                Məlumat Vərəqəsi (Twenty CRM Fields)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Ad (First Name)</span>
                  <span style={{ fontWeight: 500, color: '#111827' }}>{person.firstName || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Soyad (Last Name)</span>
                  <span style={{ fontWeight: 500, color: '#111827' }}>{person.lastName || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Vəzifə (Job Title)</span>
                  <span style={{ fontWeight: 500, color: '#111827' }}>{person.jobTitle || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#6B7280' }}>Şirkət (Company)</span>
                  {person.companyId ? (
                    <button
                      onClick={() => onOpenCompany(person.companyId!)}
                      style={{ background: 'none', border: 'none', color: '#2563EB', fontWeight: 500, cursor: 'pointer', padding: 0, textDecoration: 'underline' }}
                    >
                      {person.companyName || 'Şirkətə bax'}
                    </button>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>{person.companyName || '—'}</span>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Email</span>
                  {person.primaryEmail ? (
                    <a href={`mailto:${person.primaryEmail}`} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 500, color: '#2563EB', textDecoration: 'underline' }}>
                      {person.primaryEmail}
                    </a>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>—</span>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Telefon</span>
                  {person.primaryPhone ? (
                    <a href={`tel:${person.primaryPhone.replace(/[^0-9+]/g, '')}`} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 500, color: '#2563EB', textDecoration: 'underline' }}>
                      {person.primaryPhone}
                    </a>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>—</span>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Instagram</span>
                  {person.instagram ? (
                    <a href={`https://instagram.com/${person.instagram.replace(/^@/, '')}`} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 500, color: '#C13584', textDecoration: 'underline' }}>
                      {person.instagram}
                    </a>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>—</span>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Facebook</span>
                  {person.facebook ? (
                    <a href={person.facebook.startsWith('http') ? person.facebook : `https://facebook.com/${person.facebook.replace(/^fb\.com\//, '')}`} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 500, color: '#1877F2', textDecoration: 'underline' }}>
                      {person.facebook}
                    </a>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>—</span>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>LinkedIn</span>
                  {person.linkedin ? (
                    <a href={person.linkedin.startsWith('http') ? person.linkedin : `https://linkedin.com/in/${person.linkedin}`} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 500, color: '#0A66C2', textDecoration: 'underline' }}>
                      {person.linkedin}
                    </a>
                  ) : (
                    <span style={{ color: '#9CA3AF' }}>—</span>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Yaradılma Tarixi</span>
                  <span style={{ color: '#374151' }}>{formatDate(person.createdAt)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Son Dəyişiklik</span>
                  <span style={{ color: '#374151' }}>{formatDate(person.updatedAt)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Yaradan</span>
                  <span style={{ color: '#374151' }}>{person.createdBy || 'System / API'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Yeniləyən</span>
                  <span style={{ color: '#374151' }}>{person.updatedBy || 'System / User'}</span>
                </div>
              </div>
            </div>

            {/* Relations Summary Card */}
            <div style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '10px', padding: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '10px' }}>
                Əlaqəli Obyektlər (Relations)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', background: '#F9FAFB', borderRadius: '4px' }}>
                  <span style={{ color: '#4B5563' }}>💬 Söhbətlər</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>{person.conversations?.length || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', background: '#F9FAFB', borderRadius: '4px' }}>
                  <span style={{ color: '#4B5563' }}>✉️ Mesajlar</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>{person.messages?.length || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', background: '#F9FAFB', borderRadius: '4px' }}>
                  <span style={{ color: '#4B5563' }}>🏢 Şirkətlər</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>{person.companyId ? '1' : '0'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', background: '#F9FAFB', borderRadius: '4px' }}>
                  <span style={{ color: '#4B5563' }}>📋 Tapşırıqlar</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>0</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', background: '#F9FAFB', borderRadius: '4px' }}>
                  <span style={{ color: '#4B5563' }}>🎯 Fürsətlər</span>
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
}> = ({ company, isLoading, onBack, onOpenPerson, onEdit }) => {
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
              padding: '6px 12px',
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
            <span>İnboksa Qayıt</span>
          </button>
        </div>
        <div>Məlumatlar yüklənir...</div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#F9FAFB', overflowY: 'auto' }}>
      {/* Top Navbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 24px',
          background: '#FFFFFF',
          borderBottom: '1px solid #E5E7EB',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => onBack()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              background: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 500,
              color: '#374151',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F3F4F6')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
          >
            <IconArrowLeft size={14} color="#374151" />
            <span>İnboksa Qayıt</span>
          </button>
          <div style={{ height: '16px', width: '1px', background: '#E5E7EB' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
            <span style={{ color: '#6B7280' }}>CRM Şirkətlər</span>
            <span style={{ color: '#9CA3AF' }}>/</span>
            <span style={{ fontWeight: 600, color: '#111827' }}>{company.name}</span>
          </div>
          {company.industry && (
            <span
              style={{
                fontSize: '11px',
                fontWeight: 500,
                padding: '2px 8px',
                borderRadius: '12px',
                backgroundColor: '#EFF6FF',
                color: '#2563EB',
                border: '1px solid #BFDBFE',
              }}
            >
              {company.industry}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={onEdit}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              padding: '6px 12px',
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
            <span>Redaktə et</span>
          </button>
          {company.id && !company.id.startsWith('comp-') && (
            <a
              href={`/objects/companies/${company.id}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 12px',
                background: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 500,
                color: '#374151',
                textDecoration: 'none',
              }}
            >
              <span>CRM-də Aç</span>
              <IconExternalLink size={12} color="#6B7280" />
            </a>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ padding: '24px', maxWidth: '1200px', width: '100%', margin: '0 auto', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Company Header Card */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: '10px',
            padding: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: 64,
                height: 64,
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
              <IconBuildingSkyscraper size={32} color="#059669" />
            </div>
            <div>
              <div style={{ fontSize: '20px', fontWeight: 600, color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>{company.name}</span>
                {company.domainName && (
                  <a
                    href={company.domainName.startsWith('http') ? company.domainName : `https://${company.domainName}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '13px', fontWeight: 400, color: '#2563EB', textDecoration: 'underline' }}
                  >
                    ({company.domainName})
                  </a>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px', flexWrap: 'wrap' }}>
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
                    style={{ fontSize: '12px', color: '#059669', fontWeight: 500, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <span>💬 WhatsApp: <span style={{ textDecoration: 'underline' }}>{company.whatsappNumber}</span></span>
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
                    style={{ fontSize: '12px', color: '#C13584', fontWeight: 500, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <span>📷 <span style={{ textDecoration: 'underline' }}>{company.instagram}</span></span>
                  </a>
                )}
                {company.facebook && (
                  <a
                    href={company.facebook.startsWith('http') ? company.facebook : `https://facebook.com/${company.facebook.replace(/^fb\.com\//, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '12px', color: '#1877F2', fontWeight: 500, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <span>📘 <span style={{ textDecoration: 'underline' }}>{company.facebook}</span></span>
                  </a>
                )}
                {company.linkedin && (
                  <a
                    href={company.linkedin.startsWith('http') ? company.linkedin : `https://linkedin.com/in/${company.linkedin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '12px', color: '#0A66C2', fontWeight: 500, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <span>💼 <span style={{ textDecoration: 'underline' }}>{company.linkedin}</span></span>
                  </a>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', borderLeft: '1px solid #F3F4F6', paddingLeft: '20px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 600, color: '#111827' }}>{company.people?.length || 0}</div>
              <div style={{ fontSize: '11px', color: '#6B7280', textTransform: 'uppercase' }}>Əməkdaş</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 600, color: '#111827' }}>{company.conversations?.length || 0}</div>
              <div style={{ fontSize: '11px', color: '#6B7280', textTransform: 'uppercase' }}>Söhbət</div>
            </div>
          </div>
        </div>

        {/* 2-Column Split: Team/Conversations on Left, Properties on Right */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '20px' }}>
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
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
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
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', background: '#F9FAFB', borderRadius: '4px' }}>
                  <span style={{ color: '#4B5563' }}>👥 Şəxslər (People)</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>{company.people?.length || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', background: '#F9FAFB', borderRadius: '4px' }}>
                  <span style={{ color: '#4B5563' }}>💬 Söhbətlər</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>{company.conversations?.length || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', background: '#F9FAFB', borderRadius: '4px' }}>
                  <span style={{ color: '#4B5563' }}>🎯 Fürsətlər</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>0</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', background: '#F9FAFB', borderRadius: '4px' }}>
                  <span style={{ color: '#4B5563' }}>📈 Lidlər (Leads)</span>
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

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [isLiveCrm, setIsLiveCrm] = useState<boolean>(false);
  const [isLoadingCrm, setIsLoadingCrm] = useState<boolean>(false);
  const [showApiModal, setShowApiModal] = useState<boolean>(false);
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

  const loadCrmData = async (isRetry = false) => {
    setIsLoadingCrm(true);
    try {
      console.log('[Hotsbot] Loading CRM conversations from:', hotsbotCrm.getApiBaseUrl(), 'Has token:', Boolean(hotsbotCrm.getAuthToken()));
      const crmConvs = await hotsbotCrm.fetchConversations();
      console.log(`[Hotsbot] Successfully loaded ${crmConvs.length} conversations from CRM`);
      setConversations(crmConvs);
      setIsLiveCrm(crmConvs.length > 0);
      if (crmConvs.length > 0) {
        setSelectedConvId((prev) => (crmConvs.some((c) => c.id === prev) ? prev : crmConvs[0].id));
      } else {
        setSelectedConvId('');
        if (!isRetry) {
          setTimeout(() => {
            loadCrmData(true).catch(console.error);
          }, 600);
        }
      }
    } catch (e: any) {
      console.warn('[Hotsbot] Live CRM fetch fallback:', e?.message || e);
      setConversations([]);
      setSelectedConvId('');
      setIsLiveCrm(false);
      if (!isRetry) {
        setTimeout(() => {
          loadCrmData(true).catch(console.error);
        }, 1000);
      }
    } finally {
      setIsLoadingCrm(false);
    }
  };

  React.useEffect(() => {
    loadCrmData();
  }, []);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [messageInput, setMessageInput] = useState<string>('');
  const [showRightSidebar, setShowRightSidebar] = useState<boolean>(true);
  const [newNoteInput, setNewNoteInput] = useState<string>('');

  const [activeView, setActiveView] = useState<
    { type: 'inbox' } | { type: 'person'; personId: string } | { type: 'company'; companyId: string }
  >({ type: 'inbox' });
  const [viewPerson, setViewPerson] = useState<PersonFullRecord | null>(null);
  const [viewCompany, setViewCompany] = useState<CompanyFullRecord | null>(null);
  const [isLoadingEntity, setIsLoadingEntity] = useState<boolean>(false);

  const messageListRef = React.useRef<HTMLDivElement>(null);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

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

  React.useEffect(() => {
    const scrollToBottom = () => {
      if (messageListRef.current) {
        messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
      } else if (
        messagesEndRef.current &&
        typeof messagesEndRef.current.scrollIntoView === 'function'
      ) {
        try {
          messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        } catch {
          // ignore
        }
      }
    };

    scrollToBottom();
    const timer = setTimeout(scrollToBottom, 50);
    return () => clearTimeout(timer);
  }, [selectedConversation?.id, sortedMessages.length]);

  // Filters
  const filteredConversations = useMemo(() => {
    return conversations.filter((c) => {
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
  }, [conversations, statusFilter, channelFilter, searchQuery]);

  // Counts
  const counts = useMemo(() => {
    const total = conversations.length;
    const needsHuman = conversations.filter((c) => c.status === 'needs_human').length;
    const aiActive = conversations.filter((c) => c.status === 'ai_active').length;
    const resolved = conversations.filter((c) => c.status === 'resolved').length;
    return { total, needsHuman, aiActive, resolved };
  }, [conversations]);

  // Actions
  const handleToggleAi = () => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === selectedConvId) {
          const nextPaused = !c.isAiPaused;
          hotsbotCrm.setAiPaused(c.id, nextPaused).catch(console.error);
          const systemMsg: Message = {
            id: 'sys-' + Date.now(),
            senderType: 'system',
            senderName: 'System',
            text: nextPaused
              ? '👤 Live Agent took over this thread (Hotsbot AI paused).'
              : '🤖 Hotsbot AI chatbot resumed automatic responses.',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            createdAt: new Date().toISOString(),
            channel: c.channel,
          };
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
    if (!messageInput.trim() || !selectedConversation) return;
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const nowIso = new Date().toISOString();
    const textToSend = messageInput.trim();
    const newMsg: Message = {
      id: 'msg-' + Date.now(),
      senderType: 'human',
      senderName: 'Leyla M. (Agent)',
      text: textToSend,
      timestamp: nowStr,
      createdAt: nowIso,
      channel: selectedConversation.channel,
    };

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === selectedConvId) {
          hotsbotCrm.sendMessage({
            conversationId: c.id,
            text: textToSend,
            senderName: 'Leyla M. (Agent)',
            channel: c.channel,
            personId: c.customer.personId,
          }).catch(console.error);

          return {
            ...c,
            lastMessageTime: nowStr,
            lastMessageText: textToSend,
            status: c.status === 'needs_human' ? 'assigned' : c.status,
            messages: [...c.messages, newMsg],
          };
        }
        return c;
      })
    );
    setMessageInput('');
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
    if (!newNoteInput.trim()) return;
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === selectedConvId) {
          return {
            ...c,
            customer: {
              ...c.customer,
              notes: [...c.customer.notes, newNoteInput.trim()],
            },
          };
        }
        return c;
      })
    );
    setNewNoteInput('');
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
        />
      ) : activeView.type === 'company' ? (
        <CompanyViewPage
          company={viewCompany}
          isLoading={isLoadingEntity}
          onBack={handleBackToInbox}
          onOpenPerson={handleOpenPersonView}
          onEdit={handleOpenEditContact}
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
              <span>{isLiveCrm ? 'CRM Canlı Qoşulub' : 'Demo Rejim'}</span>
            </div>

            <button
              onClick={() => loadCrmData()}
              disabled={isLoadingCrm}
              title="Twenty CRM-dən yenilə"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 9px',
                borderRadius: '6px',
                border: '1px solid #EAEAEA',
                background: '#FFFFFF',
                color: '#333333',
                fontSize: '12px',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <IconRefresh size={13} />
              <span>{isLoadingCrm ? 'Yenilənir...' : 'CRM Yenilə'}</span>
            </button>

            {!isMobile && (
              <button
                onClick={() => setShowApiModal(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: '1px solid #1D4ED8',
                  backgroundColor: '#EFF6FF',
                  color: '#1D4ED8',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <span>HTTP API & Webhook</span>
              </button>
            )}

            {!isMobile && (
              <button
                onClick={() => setShowRightSidebar(!showRightSidebar)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: '1px solid #EAEAEA',
                  background: showRightSidebar ? '#F5F5F5' : '#FFFFFF',
                  color: '#333333',
                  fontSize: '12px',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                <span>{showRightSidebar ? 'Paneli bağla' : 'Müştəri paneli'}</span>
              </button>
            )}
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
              { id: 'web', label: 'Veb' },
            ].map((ch) => {
              const isActive = channelFilter === ch.id;
              return (
                <button
                  key={ch.id}
                  onClick={() => setChannelFilter(ch.id)}
                  style={{
                    background: isActive ? '#1A1A1A' : '#F5F5F5',
                    color: isActive ? '#FFFFFF' : '#666666',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '3px 8px',
                    fontSize: '11px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.1s ease',
                  }}
                >
                  {ch.label}
                </button>
              );
            })}
          </div>

          {/* Conversation List Items */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '6px' }}>
            {filteredConversations.length === 0 ? (
              <div style={{ padding: '40px 16px', textAlign: 'center', color: '#64748B' }}>
                <IconMessage size={36} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
                <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '4px', color: '#1E293B' }}>
                  {isLoadingCrm ? 'Yüklənir...' : 'Söhbət tapılmadı'}
                </div>
                <div style={{ fontSize: '11px', color: '#64748B', lineHeight: '1.4', marginBottom: '12px' }}>
                  {isLoadingCrm ? 'Məlumatlar gətirilir...' : 'Hazırda heç bir müştəri söhbəti qeydə alınmayıb.'}
                </div>
                {!isLoadingCrm && (
                  <button
                    onClick={() => loadCrmData()}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '5px 12px',
                      borderRadius: '6px',
                      border: '1px solid #CBD5E1',
                      background: '#FFFFFF',
                      color: '#1E293B',
                      fontSize: '12px',
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    <IconRefresh size={13} />
                    <span>Yenidən yoxla</span>
                  </button>
                )}
              </div>
            ) : (
              filteredConversations.map((c) => {
                const isSelected = c.id === selectedConvId;
                return (
                  <div
                    key={c.id}
                    onClick={() => handleSelectConversation(c.id)}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '6px',
                      marginBottom: '2px',
                      cursor: 'pointer',
                      backgroundColor: isSelected ? '#F0F0F0' : 'transparent',
                      display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    transition: 'background 0.12s ease',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) e.currentTarget.style.backgroundColor = '#F8F8F8';
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                      <div style={{ position: 'relative' }}>
                        <CustomerAvatar name={c.customer.name} avatarUrl={c.customer.avatarUrl} size={30} />
                        <div style={{ position: 'absolute', bottom: -2, right: -2 }}>
                          <ChannelIcon channel={c.channel} size={12} />
                        </div>
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: '13px',
                            fontWeight: isSelected ? 600 : 500,
                            color: '#1A1A1A',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {c.customer.name}
                        </div>
                      </div>
                    </div>
                    <span style={{ fontSize: '11px', color: '#8A8A8A', flexShrink: 0 }}>
                      {c.lastMessageTime}
                    </span>
                  </div>

                  <div
                    style={{
                      fontSize: '12px',
                      color: c.unreadCount > 0 ? '#1A1A1A' : '#737373',
                      fontWeight: c.unreadCount > 0 ? 600 : 400,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      paddingLeft: '38px',
                    }}
                  >
                    {c.lastMessageText}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingLeft: '38px' }}>
                    <StatusChip status={c.status} />
                    {c.unreadCount > 0 && (
                      <span
                        style={{
                          background: '#EF4444',
                          color: '#FFFFFF',
                          fontSize: '10px',
                          fontWeight: 700,
                          padding: '1px 5px',
                          borderRadius: '8px',
                        }}
                      >
                        {c.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              );
            }))}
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
                    width: '32px',
                    height: '32px',
                    borderRadius: '6px',
                    border: '1px solid #EAEAEA',
                    background: '#FFFFFF',
                    color: '#1A1A1A',
                    cursor: 'pointer',
                    flexShrink: 0,
                    marginRight: '2px',
                  }}
                >
                  <IconArrowLeft size={16} />
                </button>
              )}
              <CustomerAvatar name={selectedConversation.customer.name} avatarUrl={selectedConversation.customer.avatarUrl} size={36} />
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A1A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {selectedConversation.customer.name}
                  </span>
                  <StatusChip status={selectedConversation.status} />
                  <ChannelIcon channel={selectedConversation.channel} size={13} />
                </div>
                <div style={{ fontSize: '11px', color: '#8A8A8A' }}>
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

            {/* AI Control Button (Twenty CRM clean button) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={handleToggleAi}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  border: selectedConversation.isAiPaused ? '1px solid #D97706' : '1px solid #E0E0E0',
                  background: selectedConversation.isAiPaused ? '#FFFBEB' : '#FFFFFF',
                  color: selectedConversation.isAiPaused ? '#92400E' : '#1A1A1A',
                }}
              >
                {selectedConversation.isAiPaused ? (
                  <>
                    <IconUser size={13} color="#92400E" />
                    <span>{isMobile ? 'Canlı rejim' : 'Canlı rejimdə (AI dayandırılıb)'}</span>
                    <span style={{ fontSize: '11px', textDecoration: 'underline' }}>Qoş</span>
                  </>
                ) : (
                  <>
                    <IconRobot size={13} color="#7C3AED" />
                    <span>{isMobile ? 'AI aktiv' : 'Hotsbot AI aktiv'}</span>
                    <span style={{ fontSize: '11px', color: '#666666' }}>· Dayandır</span>
                  </>
                )}
              </button>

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
                  gap: '5px',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: '1px solid #EAEAEA',
                  background: (!isMobile && showRightSidebar) || (isMobile && mobileView === 'customer') ? '#F0F0F0' : '#FFFFFF',
                  color: '#1A1A1A',
                  fontSize: '12px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <IconUser size={13} />
                <span>{isMobile ? 'Müştəri' : 'Müştəri paneli'}</span>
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
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div style={{ textAlign: 'center', margin: '4px 0' }}>
              <span
                style={{
                  fontSize: '11px',
                  background: '#EAEAEA',
                  color: '#666666',
                  padding: '2px 8px',
                  borderRadius: '4px',
                }}
              >
                Bugün, 23 Oktyabr 2026
              </span>
            </div>

            {sortedMessages.map((m) => {
              if (m.senderType === 'system') {
                return (
                  <div key={m.id} style={{ display: 'flex', justifyContent: 'center', margin: '4px 0' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        backgroundColor: '#F0F0F0',
                        color: '#666666',
                        padding: '3px 10px',
                        borderRadius: '4px',
                        textAlign: 'center',
                      }}
                    >
                      <RichTextWithLinks text={m.text} isCustomer={true} />
                    </span>
                  </div>
                );
              }

              const isCustomer = m.senderType === 'customer';
              const isAi = m.senderType === 'ai';
              const isHuman = m.senderType === 'human';

              return (
                <div
                  key={m.id}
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
                      <span style={{ fontSize: '10px', color: '#166534', background: '#DCFCE7', padding: '0 4px', borderRadius: '3px' }}>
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
                        ? '#F9F8FD'
                        : '#1A1A1A',
                      color: isCustomer
                        ? '#1A1A1A'
                        : isAi
                        ? '#1A1A1A'
                        : '#FFFFFF',
                      border: isCustomer
                        ? '1px solid #EAEAEA'
                        : isAi
                        ? '1px solid #E4E0F4'
                        : '1px solid #1A1A1A',
                      fontSize: '13px',
                      lineHeight: '1.45',
                      whiteSpace: 'pre-wrap',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                    }}
                  >
                    <RichTextWithLinks text={m.text} isCustomer={isCustomer || isAi} />
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: '4px',
                        fontSize: '10px',
                        color: isCustomer ? '#999999' : isAi ? '#8B5CF6' : '#999999',
                        marginTop: '3px',
                      }}
                    >
                      <span>{m.timestamp}</span>
                      {!isCustomer && <IconCheck size={11} color={isAi ? '#8B5CF6' : '#BBBBBB'} />}
                    </div>
                  </div>
                </div>
              );
            })}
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

          {/* Composer Box (Clean Twenty style) */}
          <div
            style={{
              padding: '10px 16px',
              backgroundColor: '#FFFFFF',
              borderTop: '1px solid #EAEAEA',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                border: '1px solid #D5D5D5',
                borderRadius: '6px',
                padding: '8px 10px',
                backgroundColor: '#FFFFFF',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <textarea
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Cavabınızı yazın... Enter göndərir."
                rows={2}
                style={{
                  border: 'none',
                  outline: 'none',
                  fontSize: '13px',
                  fontFamily: 'inherit',
                  resize: 'none',
                  color: '#1A1A1A',
                  width: '100%',
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '4px', borderTop: '1px solid #F0F0F0' }}>
                <span style={{ fontSize: '11px', color: '#8A8A8A' }}>
                  Kanal: <strong>{selectedConversation.channel.toUpperCase()}</strong> · Leyla M. kimi göndərilir
                </span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={handleGenerateAiReply}
                    style={{
                      background: '#F5F3FF',
                      border: '1px solid #DDD6FE',
                      color: '#6D28D9',
                      borderRadius: '4px',
                      padding: '4px 8px',
                      fontSize: '11px',
                      fontWeight: 500,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <IconSparkles size={11} color="#7C3AED" />
                    <span>AI Qaralama</span>
                  </button>
                  <button
                    onClick={handleSendMessage}
                    style={{
                      background: '#1A1A1A',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '4px 12px',
                      fontSize: '12px',
                      fontWeight: 500,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <span>Göndər</span>
                    <IconSend size={11} color="#FFFFFF" />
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                <IconSparkles size={12} color="#7C3AED" />
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#6D28D9', textTransform: 'uppercase' }}>
                  AI Xülasə & Təhlil
                </span>
              </div>
              <div style={{ fontSize: '12px', color: '#333333', lineHeight: '1.4' }}>
                {selectedConversation.customer.aiSummary}
              </div>
              <div style={{ marginTop: '8px', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '10px', background: '#FFFFFF', border: '1px solid #DDD6FE', color: '#6D28D9', padding: '1px 5px', borderRadius: '3px' }}>
                  {selectedConversation.customer.detectedIntent}
                </span>
                <span style={{ fontSize: '10px', background: '#FFFFFF', border: '1px solid #DDD6FE', color: '#6D28D9', padding: '1px 5px', borderRadius: '3px' }}>
                  {selectedConversation.customer.language}
                </span>
              </div>
            </div>

            {/* Fields list (Twenty CRM People Model properties) */}
            <div>
              <div style={{ fontSize: '11px', fontWeight: 600, color: '#8A8A8A', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.4px' }}>
                Müştəri məlumatları (People)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: '#8A8A8A' }}>Kanal</span>
                  <span style={{ fontWeight: 500, color: '#1A1A1A' }}>{selectedConversation.channel.toUpperCase()}</span>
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
                    <span style={{ color: '#8A8A8A' }}>Instagram</span>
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
                    <span style={{ color: '#8A8A8A' }}>Facebook</span>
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
                    <span style={{ color: '#8A8A8A' }}>LinkedIn</span>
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
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#6B7280' }}>WhatsApp</span>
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: '#8A8A8A', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                Daxili Qeydlər
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {selectedConversation.customer.notes.map((note, idx) => (
                  <div
                    key={idx}
                    style={{
                      backgroundColor: '#FAFAFA',
                      border: '1px solid #EAEAEA',
                      borderRadius: '4px',
                      padding: '6px 8px',
                      fontSize: '11px',
                      color: '#333333',
                    }}
                  >
                    📝 {note}
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '4px', marginTop: '2px' }}>
                <input
                  type="text"
                  placeholder="Qeyd əlavə edin..."
                  value={newNoteInput}
                  onChange={(e) => setNewNoteInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddNote();
                  }}
                  style={{
                    flex: 1,
                    fontSize: '11px',
                    padding: '4px 6px',
                    borderRadius: '4px',
                    border: '1px solid #D5D5D5',
                    outline: 'none',
                  }}
                />
                <button
                  onClick={handleAddNote}
                  style={{
                    fontSize: '11px',
                    background: '#1A1A1A',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '4px 8px',
                    cursor: 'pointer',
                  }}
                >
                  <IconPlus size={11} color="#FFFFFF" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
        </>
      )}
{/* API Integration Guide Modal */}
      {showApiModal && (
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
            zIndex: 9999,
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              width: '820px',
              maxWidth: '94vw',
              maxHeight: '88vh',
              overflowY: 'auto',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              border: '1px solid #E5E7EB',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: '#111827' }}>
                  Hotsbot Inbox Data Objects & HTTP REST API
                </h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#6B7280' }}>
                  Full data structure for <b>Conversations</b> and <b>Messages</b> objects. Add or update data via standard HTTP requests.
                </p>
              </div>
              <button
                onClick={() => setShowApiModal(false)}
                style={{
                  border: 'none',
                  background: '#F3F4F6',
                  borderRadius: '6px',
                  padding: '6px 12px',
                  fontSize: '13px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  color: '#4B5563',
                }}
              >
                Bağla
              </button>
            </div>

            {/* Authentication Header */}
            <div style={{ backgroundColor: '#F9FAFB', borderRadius: '8px', padding: '12px 14px', border: '1px solid #E5E7EB' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '4px' }}>
                HTTP Authentication Header
              </div>
              <code style={{ fontSize: '11px', color: '#1F2937', fontFamily: 'monospace' }}>
                Authorization: Bearer &lt;TWENTY_WORKSPACE_API_KEY&gt;
              </code>
            </div>

            {/* 1. Conversations Object */}
            <div style={{ border: '1px solid #E5E7EB', borderRadius: '8px', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span style={{ backgroundColor: '#2563EB', color: '#FFFFFF', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>POST</span>
                <span style={{ fontSize: '14px', fontWeight: 600, color: '#111827' }}>/rest/hotsbotConversations</span>
                <span style={{ fontSize: '12px', color: '#6B7280' }}>— 1. Conversations (Inbox Objesi)</span>
              </div>
              <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#4B5563' }}>
                Her müşteri sohbeti için bir kayıt oluşturur: <code>conversationId</code>, <code>contact</code>, <code>company</code>, <code>channel</code>, <code>status</code>, <code>priority</code>, <code>assignedTo</code>, <code>lastMessage</code>, <code>unreadCount</code>, <code>botStatus</code>, <code>intent</code>.
              </p>
              <pre style={{ margin: 0, backgroundColor: '#1E293B', color: '#F1F5F9', padding: '12px', borderRadius: '6px', fontSize: '11px', overflowX: 'auto', fontFamily: 'monospace', lineHeight: 1.5 }}>
{`curl -X POST http://localhost:2020/rest/hotsbotConversations \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Instagram — Aysel Məmmədova",
    "conversationId": "conv_994502345678",
    "contact": "Aysel Məmmədova",
    "company": "Baku Fashion Boutique",
    "channel": "INSTAGRAM",
    "status": "OPEN",
    "priority": "HIGH",
    "assignedTo": "Nigar Əliyeva",
    "lastMessage": "Salam, toy libaslarının kirayə qiymətləri barədə məlumat verə bilərsiniz?",
    "lastMessageAt": "2026-10-23T15:30:00Z",
    "lastMessageDirection": "INBOUND",
    "unreadCount": 1,
    "customerIdentifier": "@aysel_bakufashion",
    "botStatus": "HUMAN_HANDOFF",
    "intent": "PRICING",
    "externalThreadId": "ig_thread_892182"
  }'`}
              </pre>
            </div>

            {/* 2. Messages Object */}
            <div style={{ border: '1px solid #E5E7EB', borderRadius: '8px', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span style={{ backgroundColor: '#10B981', color: '#FFFFFF', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>POST</span>
                <span style={{ fontSize: '14px', fontWeight: 600, color: '#111827' }}>/rest/hotsbotMessages</span>
                <span style={{ fontSize: '12px', color: '#6B7280' }}>— 2. Messages (Mesaj Geçmişi Objesi)</span>
              </div>
              <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#4B5563' }}>
                Konuşmanın içindeki her mesajı ayrı kayıt olarak saklar: <code>messageId</code>, <code>conversationId</code>, <code>content</code>, <code>direction</code>, <code>senderType</code>, <code>sender</code>, <code>channel</code>, <code>messageType</code>, <code>sentAt</code>, <code>deliveryStatus</code>.
              </p>
              <pre style={{ margin: 0, backgroundColor: '#1E293B', color: '#F1F5F9', padding: '12px', borderRadius: '6px', fontSize: '11px', overflowX: 'auto', fontFamily: 'monospace', lineHeight: 1.5 }}>
{`curl -X POST http://localhost:2020/rest/hotsbotMessages \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Customer Inquiry Message",
    "messageId": "msg_884910294",
    "conversationId": "CONVERSATION_RECORD_UUID",
    "content": "Salam, toy libaslarının kirayə qiymətləri barədə məlumat verə bilərsiniz?",
    "direction": "INBOUND",
    "senderType": "CUSTOMER",
    "sender": "Aysel Məmmədova",
    "channel": "INSTAGRAM",
    "messageType": "TEXT",
    "sentAt": "2026-10-23T15:30:00Z",
    "deliveryStatus": "DELIVERED",
    "externalMessageId": "mid.17928410294",
    "attachmentUrl": "",
    "errorDetails": ""
  }'`}
              </pre>
            </div>

            {/* 3. People Object (Twenty CRM Standard Model) */}
            <div style={{ border: '1px solid #E5E7EB', borderRadius: '8px', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span style={{ backgroundColor: '#7C3AED', color: '#FFFFFF', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>POST</span>
                <span style={{ fontSize: '14px', fontWeight: 600, color: '#111827' }}>/rest/people</span>
                <span style={{ fontSize: '12px', color: '#6B7280' }}>— 3. People (Şəxs / Müştəri Objesi)</span>
              </div>
              <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#4B5563' }}>
                Hər kontakt üçün ümumi şəxs obyekti: <code>name</code> (firstName, lastName), <code>jobTitle</code>, <code>avatarUrl</code>, <code>emails</code> (primaryEmail), <code>phones</code> (primaryPhoneNumber), <code>instagram</code>, <code>facebook</code>, <code>linkedinLink</code>, <code>companyId</code>.
                Əlaqələr: <code>messages</code>, <code>conversations</code>, <code>company</code>, <code>tasks</code>, <code>opportunities</code>.
              </p>
              <pre style={{ margin: 0, backgroundColor: '#1E293B', color: '#F1F5F9', padding: '12px', borderRadius: '6px', fontSize: '11px', overflowX: 'auto', fontFamily: 'monospace', lineHeight: 1.5 }}>
{`curl -X POST http://localhost:2020/rest/people \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": { "firstName": "Aysel", "lastName": "Məmmədova" },
    "jobTitle": "Baş Dizayner",
    "avatarUrl": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    "emails": { "primaryEmail": "aysel@bakufashion.az" },
    "phones": { "primaryPhoneNumber": "502345678", "primaryPhoneCallingCode": "+994" },
    "instagram": "@aysel_bakufashion",
    "facebook": "fb.com/aysel.designer",
    "companyId": "COMPANY_RECORD_UUID"
  }'`}
              </pre>
            </div>

            {/* 4. Companies Object (Twenty CRM Standard Model) */}
            <div style={{ border: '1px solid #E5E7EB', borderRadius: '8px', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span style={{ backgroundColor: '#059669', color: '#FFFFFF', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>POST</span>
                <span style={{ fontSize: '14px', fontWeight: 600, color: '#111827' }}>/rest/companies</span>
                <span style={{ fontSize: '12px', color: '#6B7280' }}>— 4. Companies (Şirkət / Müəssisə Objesi)</span>
              </div>
              <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#4B5563' }}>
                Əlaqəli müəssisə və partnyorlar: <code>name</code>, <code>industry</code>, <code>companySize</code>, <code>domainName</code>, <code>businessEmail</code>, <code>businessPhone</code>, <code>whatsappNumber</code>, <code>annualRevenue</code>, <code>address</code>, <code>instagram</code>, <code>facebook</code>.
                Əlaqələr: <code>leads</code>, <code>people</code>, <code>opportunities</code>, <code>conversations</code>.
              </p>
              <pre style={{ margin: 0, backgroundColor: '#1E293B', color: '#F1F5F9', padding: '12px', borderRadius: '6px', fontSize: '11px', overflowX: 'auto', fontFamily: 'monospace', lineHeight: 1.5 }}>
{`curl -X POST http://localhost:2020/rest/companies \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Baku Retail Group",
    "industry": "Retail & Fashion",
    "companySize": "11-50",
    "domainName": "bakuretail.az",
    "businessEmail": "contact@bakuretail.az",
    "businessPhone": "+994 12 400 11 22",
    "whatsappNumber": "+994 50 200 33 44",
    "instagram": "@bakuretail",
    "facebook": "fb.com/bakuretail"
  }'`}
              </pre>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
              <button
                onClick={() => setShowApiModal(false)}
                style={{
                  backgroundColor: '#111827',
                  color: '#FFFFFF',
                  borderRadius: '6px',
                  padding: '8px 16px',
                  fontSize: '12px',
                  fontWeight: 500,
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                Anladım
              </button>
            </div>
          </div>
        </div>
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
                  <input
                    type="text"
                    value={contactForm.industry}
                    onChange={(e) => setContactForm({ ...contactForm, industry: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', fontSize: '12px', border: '1px solid #D1D5DB', borderRadius: '4px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#6B7280', marginBottom: '3px' }}>Şirkət Ölçüsü (Company Size)</label>
                  <input
                    type="text"
                    placeholder="1-10, 11-50, 50+"
                    value={contactForm.companySize}
                    onChange={(e) => setContactForm({ ...contactForm, companySize: e.target.value })}
                    style={{ width: '100%', padding: '6px 8px', fontSize: '12px', border: '1px solid #D1D5DB', borderRadius: '4px', boxSizing: 'border-box' }}
                  />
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
