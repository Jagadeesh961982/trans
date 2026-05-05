import { Outlet } from 'react-router-dom';
import Sidebar from '../Sidebar';
import TopNav from './TopNav';

export default function AppLayout() {
  return (
    <div className="flex flex-col h-screen bg-white overflow-hidden">
      <TopNav />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <main className="flex-1 flex flex-col ml-60 min-w-0 overflow-hidden bg-white">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
