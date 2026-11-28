import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Clock,
  Home,
  LayoutDashboard,
  LogOut,
  Map,
  MapPin,
  Settings,
  Wrench,
  X,
} from 'lucide-react';
import { useCivic } from '../context/CivicContext';

interface SidebarProps {
  openMobile: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS = [
  { label: 'Overview', to: '/authority', icon: LayoutDashboard, exact: true },
  { label: 'All Complaints', to: '/authority/complaints', icon: ClipboardList, exact: true },
  { label: 'Pending', to: '/authority/complaints?status=pending', icon: Clock, statusKey: 'pending' },
  { label: 'In Progress', to: '/authority/complaints?status=in-progress', icon: Wrench, statusKey: 'in-progress' },
  { label: 'Resolved', to: '/authority/complaints?status=resolved', icon: CheckCircle2, statusKey: 'resolved' },
  { label: 'Map View', to: '/authority/map', icon: Map, exact: true },
  { label: 'Analytics', to: '/authority/analytics', icon: BarChart3, exact: true },
  { label: 'Settings', to: '/authority/settings', icon: Settings, exact: true },
];

export const Sidebar: React.FC<SidebarProps> = ({ openMobile, onCloseMobile }) => {
  const location = useLocation();
  const { officerToken, officerName, logoutOfficer } = useCivic();
  const searchParams = new URLSearchParams(location.search);
  const currentStatus = searchParams.get('status');

  const isActive = (item: (typeof NAV_ITEMS)[number]) => {
    if (item.statusKey) {
      return location.pathname === '/authority/complaints' && currentStatus === item.statusKey;
    }
    if (item.to === '/authority/complaints') {
      return (
        (location.pathname === '/authority/complaints' && !currentStatus) ||
        location.pathname.startsWith('/authority/complaints/')
      );
    }
    return location.pathname === item.to;
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#1C1917] text-[#D6D3D1] w-64 border-r border-[#292524]">
      <div className="flex items-center justify-between px-5 h-16 border-b border-[#292524]">
        <Link to="/authority" className="flex items-center gap-2.5" onClick={onCloseMobile}>
          <div className="w-9 h-9 rounded-xl bg-[#C2410C] flex items-center justify-center text-white">
            <MapPin className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-base font-bold text-white leading-tight">CivicSaathi</p>
            <p className="text-[11px] font-medium text-[#FDBA74]">Officer Console</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 rounded-lg text-[#A8A29E] hover:text-white hover:bg-[#292524]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Authority Dashboard Navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.label}
              to={item.to}
              onClick={onCloseMobile}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                active
                  ? 'bg-[#C2410C] text-white shadow-sm'
                  : 'text-[#D6D3D1] hover:text-white hover:bg-[#292524]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#292524] space-y-2.5">
        {officerToken && (
          <div className="rounded-xl bg-[#292524] p-3 text-xs flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-semibold text-white truncate">
                {officerName ?? 'Municipal Officer'}
              </p>
              <p className="text-[11px] text-[#A8A29E]">Authenticated Session</p>
            </div>
            <button
              type="button"
              onClick={logoutOfficer}
              title="Sign out"
              aria-label="Sign out"
              className="p-1.5 rounded-lg text-[#D6D3D1] hover:text-white hover:bg-[#44403C]"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
        <Link
          to="/"
          onClick={onCloseMobile}
          className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-xl bg-[#292524] hover:bg-[#44403C] text-[#E7E5E4] text-sm font-semibold transition-colors"
        >
          <Home className="w-4 h-4" aria-hidden="true" />
          <span>Citizen Portal</span>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>

      {openMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1C1917]/60 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
