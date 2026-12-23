import { createRoot } from 'react-dom/client';
import { usePathname } from 'next/navigation';
import { Home, ProgramsPage, PricingPage, BlogPage, ToolsPage } from '../components/Site';
import Login from '../components/Login';
import Dashboard from '../components/Dashboard';
import Admin from '../components/Admin';

const routes = { '/': Home, '/programs': ProgramsPage, '/pricing': PricingPage, '/blog': BlogPage, '/tools': ToolsPage, '/login': Login, '/app': Dashboard, '/admin': Admin };
function App() { const Page = routes[usePathname()] || Home; return <Page />; }
createRoot(document.getElementById('root')).render(<App />);
