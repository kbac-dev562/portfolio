import { useState } from 'react';
import { DemoShell } from './components/DemoShell';
import { getProjectBySlug, type DemoSlug } from './config/site';
import { AppHubDemo } from './demos/AppHubDemo';
import { Conveyor360Demo } from './demos/Conveyor360Demo';
import { KlyuchSeifDemo } from './demos/KlyuchSeifDemo';
import { MarketPulseDemo } from './demos/MarketPulseDemo';
import { ShifrChatDemo } from './demos/ShifrChatDemo';
import { SmetaProDemo } from './demos/SmetaProDemo';
import { TimePulseDemo } from './demos/TimePulseDemo';
import { VerbenaSalonDemo } from './demos/VerbenaSalonDemo';
import { usePathname } from './lib/router';
import { HomePage } from './pages/HomePage';

function renderDemo(slug: DemoSlug, resetToken: number) {
  switch (slug) {
    case 'smetapro':
      return <SmetaProDemo resetToken={resetToken} />;
    case 'verbena':
      return <VerbenaSalonDemo resetToken={resetToken} />;
    case 'marketpulse':
      return <MarketPulseDemo resetToken={resetToken} />;
    case 'conveyor360':
      return <Conveyor360Demo resetToken={resetToken} />;
    case 'apphub':
      return <AppHubDemo resetToken={resetToken} />;
    case 'timepulse':
      return <TimePulseDemo resetToken={resetToken} />;
    case 'shifrchat':
      return <ShifrChatDemo resetToken={resetToken} />;
    case 'klyuchseif':
      return <KlyuchSeifDemo resetToken={resetToken} />;
  }
}

export function App() {
  const { pathname, navigate } = usePathname();
  const [resetToken, setResetToken] = useState(0);

  const match = pathname.match(/^\/demo\/([a-z0-9-]+)\/?$/i);
  const project = match ? getProjectBySlug(match[1]) : undefined;

  if (project) {
    return (
      <DemoShell
        activeSlug={project.slug}
        onNavigate={navigate}
        onReset={() => setResetToken((n) => n + 1)}
      >
        {renderDemo(project.slug, resetToken)}
      </DemoShell>
    );
  }

  return <HomePage onNavigate={navigate} />;
}

export default App;
