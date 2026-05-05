import { Bell01, HelpCircle } from '@untitledui/icons';
import { UiButton } from './ui/controls';
import { useAuth } from '../context/AuthContext';

const ROLE_COLOR: Record<string, string> = {
  admin: 'bg-purple-100 text-purple-700',
  banking: 'bg-brand-100 text-brand-700',
  business: 'bg-emerald-100 text-emerald-700',
};

interface Props {
  title: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: Props) {
  const { currentUser } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between gap-4 flex-shrink-0">
      <div>
        <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        <UiButton className="relative p-2 border-0 text-gray-500" variant="ghost">
          <Bell01 className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-600 rounded-full border-2 border-white" />
        </UiButton>
        <UiButton className="p-2 border-0 text-gray-500" variant="ghost">
          <HelpCircle className="w-5 h-5" />
        </UiButton>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold cursor-pointer ${ROLE_COLOR[currentUser?.role ?? ''] ?? 'bg-gray-100 text-gray-600'}`}>
          {currentUser?.avatar ?? '?'}
        </div>
      </div>
    </header>
  );
}
