import { useEffect } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Button } from '@mui/material';
import { GameProvider } from './game/GameProvider';
import { AppShell } from './components/AppShell';
import { CollectionHero } from './components/shared';
import { Home } from './screens/Home';
import { MissionPlay } from './screens/MissionPlay';
import { PeopleScreen, KnowledgeScreen, NotebookScreen } from './screens/Collections';

function RouteScroll() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0 }); }, [pathname]);
  return null;
}

export function App() {
  return <GameProvider><RouteScroll /><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/mission/:missionId" element={<MissionPlay />} />
    <Route path="/people" element={<PeopleScreen />} />
    <Route path="/knowledge" element={<KnowledgeScreen />} />
    <Route path="/sources" element={<Navigate to="/knowledge" replace />} />
    <Route path="/notebook" element={<NotebookScreen />} />
    <Route path="*" element={<AppShell><CollectionHero title="Let's get you back." eyebrow="OFF THE MAP" subtitle="This page is not part of your journey." icon="map" /><Button component={Link} to="/" variant="contained">Back to missions</Button></AppShell>} />
  </Routes></GameProvider>;
}
