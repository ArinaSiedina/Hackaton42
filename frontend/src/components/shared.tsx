import type { ReactNode } from 'react';
import { Button, Dialog, DialogContent, DialogTitle, IconButton } from '@mui/material';
import { Icon } from '../Icon';
import type { IconName } from '../Icon';
import { getContact } from '../game/catalog';
import { saveContact, saveSource } from '../game/engine';
import { useGame } from '../game/GameProvider';
import type { Contact, KnowledgeSource, MissionStatus } from '../game/types';

export const artwork = {
  map: `${import.meta.env.BASE_URL}art/campus-map.webp`,
  buddy: `${import.meta.env.BASE_URL}art/buddy-daniel.webp`,
  day: `${import.meta.env.BASE_URL}art/first-day.webp`,
};

export function ActionButton({ children, onClick, disabled, className = '' }: { children: ReactNode; onClick?: () => void; disabled?: boolean; className?: string }) {
  return <Button className={`action-button ${className}`} variant="contained" fullWidth onClick={onClick} disabled={disabled}>{children}</Button>;
}

export function Avatar({ contact, large = false }: { contact: Contact; large?: boolean }) {
  return <span className={`person-avatar${large ? ' large' : ''}`}>{contact.art === 'buddy' ? <img src={artwork.buddy} alt="" /> : contact.initials}</span>;
}

export function StatusPill({ status }: { status: MissionStatus }) {
  const labels = { available: 'Ready to start', active: 'In progress', waiting: 'Waiting', completed: 'Complete', failed: 'Try again' };
  return <span className={`status-pill status-${status}`}>{status === 'completed' && <Icon name="check" size={14} />}{labels[status]}</span>;
}

export function Sheet({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  return <Dialog open={open} onClose={onClose} fullWidth maxWidth={wide ? 'md' : 'sm'} className="game-sheet" aria-label={title}>
    <DialogTitle className="sheet-heading"><span>{title}</span><IconButton onClick={onClose} aria-label={`Close ${title}`}><Icon name="close" /></IconButton></DialogTitle>
    <DialogContent>{children}</DialogContent>
  </Dialog>;
}

export function ContactSheet({ contact, onClose, onAction, actionLabel }: { contact: Contact | null; onClose: () => void; onAction?: () => void; actionLabel?: string }) {
  const { state, update, notify } = useGame();
  const saved = Boolean(contact && state.notebook.some(entry => entry.kind === 'contact' && entry.contactId === contact.id));
  return <Sheet open={Boolean(contact)} title="Your contact" onClose={onClose}>{contact && <>
    <div className={`contact-sheet-art ${contact.art ? '' : 'abstract'}`} style={{ backgroundImage: `linear-gradient(0deg,#0d3a2f00,#0d3a2f00),url(${artwork[contact.art || 'day']})` }}>{!contact.art && <Avatar contact={contact} large />}</div>
    <div className="contact-sheet-identity"><span className="eyebrow">{contact.team}</span><h2>{contact.name}</h2><p>{contact.role}</p></div>
    <div className="expertise-tags">{contact.expertise.map(item => <span key={item}>{item}</span>)}</div>
    <p className="contact-address"><Icon name="mail" size={18} />{contact.email}</p>
    <p className="micro-copy">Fictional demo contact</p>
    <ActionButton onClick={onAction || (() => { const result = update(previous => saveContact(previous, contact.id)); if (result) notify('Contact saved to your Notebook.'); })}>{actionLabel || (saved ? 'Saved to Notebook' : 'Save contact')}</ActionButton>
  </>}</Sheet>;
}

export function SourceSheet({ source, onClose }: { source: KnowledgeSource | null; onClose: () => void }) {
  const { state, update, notify } = useGame();
  const saved = Boolean(source && state.notebook.some(entry => entry.kind === 'source' && entry.sourceId === source.id));
  return <Sheet open={Boolean(source)} title="Knowledge source" onClose={onClose}>{source && <>
    <span className="eyebrow">DEMO SOURCE · {source.version}</span><h2 className="sheet-display-title">{source.title}</h2><p className="source-excerpt">{source.excerpt}</p>
    <div className="source-full-text">{source.content}</div><div className="source-details"><span><Icon name="people" size={16} />{getContact(source.ownerId).name}</span><span>Effective {source.effectiveFrom}</span></div>
    <ActionButton onClick={() => { const result = update(previous => saveSource(previous, source.id)); if (result) notify('Source saved to your Notebook.'); }}>{saved ? 'Saved to Notebook' : 'Save source'}</ActionButton>
  </>}</Sheet>;
}

export function CollectionHero({ title, eyebrow, subtitle, icon, art = 'map' }: { title: string; eyebrow: string; subtitle: string; icon: IconName; art?: keyof typeof artwork }) {
  return <header className={`collection-hero hero-${art}`}><img src={artwork[art]} alt="" /><div className="collection-hero-shade" /><div className="collection-hero-copy"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p></div><span className="collection-hero-icon"><Icon name={icon} size={36} /></span></header>;
}
