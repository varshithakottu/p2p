import React from 'react';
import {
  LayoutDashboard,
  Camera,
  Sliders,
  FileText,
  Search,
  Sparkles,
  ShieldCheck,
  Settings,
  HeartHandshake,
  ChevronRight,
  Hand
} from 'lucide-react';

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  onLaunchWizard: () => void;
}

export function Sidebar({ activeView, setActiveView, onLaunchWizard }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tracking', label: 'Live Vision Studio', icon: Camera },
    { id: 'studio', label: 'Gesture Studio (10)', icon: Sliders },
    { id: 'demo', label: 'Scholarship Form', icon: FileText },
    { id: 'scanner', label: 'Page Scanner', icon: Search },
    { id: 'avatar', label: '3D ISL Studio', icon: Sparkles },
    { id: 'privacy', label: 'Privacy Vault', icon: ShieldCheck },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <aside className="w-64 bg-white border-r border-[#E5E9F2] flex flex-col justify-between p-4 shrink-0 hidden md:flex">
      <div className="space-y-6">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#68758B] px-3 mb-2 block">
            Navigation Menu
          </span>
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#EEEAFE] to-[#E7F2FF] text-[#7771E8] shadow-2xs border border-[#7771E8]/30'
                      : 'text-[#68758B] hover:text-[#18243A] hover:bg-[#F8F9FC]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#7771E8]' : 'text-[#68758B]'}`} />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <div className="w-1.5 h-1.5 rounded-full bg-[#7771E8]" />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Dual-Hand Quick Guide Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-[#EEEAFE] via-[#E7F2FF]/60 to-[#DDF5E8]/40 border border-[#E5E9F2] shadow-2xs">
          <div className="flex items-center gap-2 mb-1.5">
            <Hand className="w-4 h-4 text-[#7771E8]" />
            <span className="text-xs font-bold text-[#18243A]">Dual-Hand Controls</span>
          </div>
          <p className="text-[11px] text-[#68758B] leading-relaxed mb-3">
            Open both palms to toggle tracking. Move hands apart or together to zoom workspace.
          </p>
          <button
            onClick={() => setActiveView('studio')}
            className="w-full py-2 px-3 rounded-xl bg-[#7771E8] hover:bg-[#6862D5] text-white text-xs font-bold shadow-xs shadow-[#7771E8]/20 flex items-center justify-center gap-1.5 transition-all"
          >
            <span>Configure Gestures</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Friendly Accessibility Notice */}
      <div className="p-3.5 rounded-2xl bg-[#F8F9FC] border border-[#E5E9F2] flex items-start gap-3">
        <div className="p-2 rounded-xl bg-[#DDF5E8] text-[#279B75] shrink-0 mt-0.5">
          <HeartHandshake className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-[#18243A]">VARANASI Workspace</h4>
          <p className="text-[10px] text-[#68758B] leading-relaxed mt-0.5">
            AI accessibility co-pilot active and running on your local device.
          </p>
        </div>
      </div>
    </aside>
  );
}
