import { useState } from 'react';
import type { ReactNode } from 'react';
import { Alert, Button, IconButton } from '@mui/material';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Icon } from '../Icon';
import type { IconName } from '../Icon';
import { useGame } from '../game/GameProvider';
import { missions } from '../game/catalog';
import { Sheet } from './shared';

const links: { to: string; title: string; icon: IconName }[] = [
  { to: '/', title: 'Missions', icon: 'flag' }, { to: '/people', title: 'People', icon: 'people' },
  { to: '/knowledge', title: 'Knowledge', icon: 'book' }, { to: '/notebook', title: 'Notebook', icon: 'file' },
];

export function AppShell({ children, home = false }: { children: ReactNode; home?: boolean }) {
  const { state, profile, reset, storageWarning, dismissStorageWarning } = useGame();
  const [profileOpen, setProfileOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const navigate = useNavigate();
  const completed = missions.filter(item => state.progress[item.id].status === 'completed').length;
  return <div className={`app-shell${home ? ' is-home' : ''}`}>
    <a className="skip-link" href="#content" onClick={event => { event.preventDefault(); document.getElementById('content')?.focus(); }}>Skip to content</a>
    <header className="app-header">
      <Link to="/" className="wordmark" aria-label="First Shift mission map"><span className="skoda-name">ŠKODA</span><span className="wordmark-divider" /><span className="first-shift-name">FIRST SHIFT</span></Link>
      <nav className="desktop-nav" aria-label="Main navigation">{links.map(link => <NavLink key={link.to} to={link.to} end={link.to === '/'}><Icon name={link.icon} size={19} />{link.title}</NavLink>)}</nav>
      <div className="header-profile"><span className="header-demo">DEMO</span><IconButton aria-label="Open your profile" onClick={() => setProfileOpen(true)}><span className="profile-initials">{profile.initials}</span></IconButton></div>
    </header>
    {storageWarning && <Alert severity="warning" onClose={dismissStorageWarning} className="storage-warning">{storageWarning}</Alert>}
    <main id="content" className={home ? 'home-main' : 'collection-main'} tabIndex={-1}>{children}</main>
    <nav className="bottom-nav" aria-label="Main navigation">{links.map(link => <NavLink key={link.to} to={link.to} end={link.to === '/'}><Icon name={link.icon} size={24} /><span>{link.title}</span></NavLink>)}</nav>
    <Sheet open={profileOpen} title="Your first shift" onClose={() => setProfileOpen(false)}>
      <div className="profile-card"><span className="profile-initials large">{profile.initials}</span><div><h2>{profile.name}</h2><p>{profile.role}</p><p>{profile.team}</p></div></div>
      <div className="profile-progress"><strong>{completed} / {missions.length}</strong><span>missions completed</span></div>
      <p className="muted-copy">A fictional onboarding journey. Your progress and notes are stored in this browser on this device.</p>
      <div className="profile-actions"><Button variant="outlined" onClick={() => { setProfileOpen(false); navigate('/mission/learn-portal'); }}>Open the tutorial</Button><Button color="secondary" onClick={() => setResetOpen(true)}>Reset demo progress</Button></div>
      <p className="micro-copy">Original concept for the 42 Prague hackathon. Illustrations, people and processes are fictional. No company systems are connected.</p>
    </Sheet>
    <Sheet open={resetOpen} title="Reset your demo?" onClose={() => setResetOpen(false)}><p className="muted-copy">This removes your mission progress, saved notes and pending questions from this browser. You can export your Notebook first.</p><div className="profile-actions"><Button onClick={() => setResetOpen(false)}>Keep my progress</Button><Button variant="contained" onClick={() => { reset(); setResetOpen(false); setProfileOpen(false); navigate('/'); }}>Reset demo</Button></div></Sheet>
  </div>;
}
