import { Outlet } from 'react-router-dom';
import Sidebar from '../Sidebar';

export default function AppLayout() {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col ml-60 min-w-0 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
