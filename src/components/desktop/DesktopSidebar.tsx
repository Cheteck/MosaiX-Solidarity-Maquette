import React from 'react';
import { 
  LayoutDashboard, 
  Map, 
  ClipboardList, 
  HeartHandshake, 
  Warehouse, 
  Truck, 
  Users, 
  FileText, 
  Cpu, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  ShieldCheck,
  Globe2,
  Sparkles,
  Flame,
  Activity,
  Waves,
  Snowflake,
  ShieldAlert,
  X
} from 'lucide-react';
import { AppLanguage, CrisisScenario, CrisisType } from '../../types/crisis';
import { NavTabType } from './DesktopNavbar';

interface DesktopSidebarProps {
  activeTab: NavTabType;
  onSelectTab: (tab: NavTabType) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  language: AppLanguage;
  badgeCounts: {
    uncoveredNeeds: number;
    inTransitDonations: number;
    activeMissions: number;
    pendingProposals: number;
  };
  activeScenario: CrisisScenario;
  onOpenCrisisSelector: () => void;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = React.memo(({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  language,
  badgeCounts,
  activeScenario,
  onOpenCrisisSelector,
}) => {
  const isArabic = language === 'ar';

  const getCrisisIcon = (type: CrisisType) => {
    switch (type) {
      case 'wildfire': return <Flame className="w-4 h-4 text-orange-500 shrink-0" />;
      case 'earthquake': return <Activity className="w-4 h-4 text-amber-500 shrink-0" />;
      case 'flood': return <Waves className="w-4 h-4 text-sky-500 shrink-0" />;
      case 'snowstorm': return <Snowflake className="w-4 h-4 text-blue-400 shrink-0" />;
      case 'humanitarian': return <HeartHandshake className="w-4 h-4 text-teal-500 shrink-0" />;
      case 'epidemic': return <ShieldAlert className="w-4 h-4 text-purple-500 shrink-0" />;
    }
  };

  interface SidebarNavItem {
    id: NavTabType;
    labelFr: string;
    labelAr: string;
    icon: React.ComponentType<{ className?: string }>;
    badge: number | null;
    badgeColor?: string;
    highlight?: boolean;
    isAi?: boolean;
  }

  const navSections: Array<{ titleFr: string; titleAr: string; items: SidebarNavItem[] }> = [
    {
      titleFr: 'Opérations',
      titleAr: 'العمليات',
      items: [
        { 
          id: 'dashboard' as NavTabType, 
          labelFr: 'Dashboard', 
          labelAr: 'لوحة التحكم', 
          icon: LayoutDashboard, 
          badge: null 
        },
        { 
          id: 'national' as NavTabType, 
          labelFr: 'Opérations DZ', 
          labelAr: 'العمليات الوطنية', 
          icon: Globe2, 
          badge: null,
          highlight: true
        },
        { 
          id: 'map' as NavTabType, 
          labelFr: 'Carte & Matching', 
          labelAr: 'الخريطة والمطابقة', 
          icon: Map, 
          badge: null 
        },
      ]
    },
    {
      titleFr: 'Logistique & Flux',
      titleAr: 'اللوجستيات والتدفقات',
      items: [
        { 
          id: 'needs' as NavTabType, 
          labelFr: 'Besoins (§2.2)', 
          labelAr: 'الاحتياجات', 
          icon: ClipboardList, 
          badge: badgeCounts.uncoveredNeeds,
          badgeColor: 'bg-rose-500 text-white'
        },
        { 
          id: 'donations' as NavTabType, 
          labelFr: 'Dons & Ressources', 
          labelAr: 'التبرعات والموارد', 
          icon: HeartHandshake, 
          badge: badgeCounts.inTransitDonations,
          badgeColor: 'bg-emerald-500 text-white'
        },
        { 
          id: 'hubs' as NavTabType, 
          labelFr: 'Hubs Logistiques', 
          labelAr: 'المستودعات اللوجستية', 
          icon: Warehouse, 
          badge: null 
        },
        { 
          id: 'missions' as NavTabType, 
          labelFr: 'Convois & Flotte', 
          labelAr: 'قوافل الإغاثة والأسطول', 
          icon: Truck, 
          badge: badgeCounts.activeMissions,
          badgeColor: 'bg-blue-500 text-white'
        },
        { 
          id: 'volunteers' as NavTabType, 
          labelFr: 'Bénévoles (§2.6)', 
          labelAr: 'المتطوعون والمهمات', 
          icon: Users, 
          badge: null 
        },
      ]
    },
    {
      titleFr: 'Garanties & Rapports',
      titleAr: 'الضمانات والتقارير',
      items: [
        { 
          id: 'automations' as NavTabType, 
          labelFr: 'Règles & Garanties BAC', 
          labelAr: 'الأتمتة وضمانات BAC', 
          icon: Cpu, 
          badge: badgeCounts.pendingProposals,
          badgeColor: 'bg-teal-500 text-white',
          isAi: true 
        },
        { 
          id: 'reports_ocha' as NavTabType, 
          labelFr: 'Synthèse OCHA / HXL', 
          labelAr: 'تقارير أوتشا وHXL', 
          icon: FileText, 
          badge: null 
        },
        { 
          id: 'settings' as NavTabType, 
          labelFr: 'Paramètres Système', 
          labelAr: 'إعدادات النظام', 
          icon: Settings, 
          badge: null 
        },
      ]
    }
  ];

  const handleItemClick = (id: NavTabType) => {
    onSelectTab(id);
    if (mobileOpen) {
      onCloseMobile();
    }
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-200"
          aria-hidden="true"
        />
      )}

      {/* Sidebar element */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-slate-900 text-slate-200 border-r border-slate-800 select-none shadow-2xl lg:shadow-none lg:sticky lg:top-0 lg:h-screen shrink-0 transition-[width,transform] duration-200 ease-out will-change-[width,transform] ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${
          collapsed ? 'lg:w-16 w-64 max-w-[85vw]' : 'w-64 max-w-[85vw]'
        }`}
        aria-label="Navigation principale"
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-3.5 border-b border-slate-800/80 bg-slate-950/40 shrink-0">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-teal-900/40">
              <HeartHandshake className="w-5 h-5 text-teal-100" />
            </div>
            {(!collapsed || mobileOpen) && (
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-black tracking-tight text-white truncate">
                    Solidarity
                  </span>
                  <span className="text-[10px] font-bold text-teal-400 bg-teal-950/80 border border-teal-800/80 px-1 py-0.2 rounded shrink-0">
                    BAC
                  </span>
                </div>
                <span className="text-[10px] font-medium text-slate-400 truncate">
                  MosaiX Crisis Platform
                </span>
              </div>
            )}
          </div>

          {/* Mobile close button / Desktop collapse toggle button */}
          <div className="flex items-center">
            {/* Mobile close button */}
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Fermer le menu"
              aria-label="Fermer le menu"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Desktop collapse toggle button */}
            <button
              onClick={onToggleCollapse}
              className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title={collapsed ? "Déplier la sidebar (Ctrl+B)" : "Réduire la sidebar (Ctrl+B)"}
              aria-label={collapsed ? "Déplier la sidebar" : "Réduire la sidebar"}
            >
              {collapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Active Crisis Quick-Card */}
        <div className="p-3 border-b border-slate-800/80 bg-slate-950/20 shrink-0">
          {(!collapsed || mobileOpen) ? (
            <button
              onClick={() => {
                onOpenCrisisSelector();
                if (mobileOpen) onCloseMobile();
              }}
              className="w-full p-2.5 rounded-xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/80 text-left transition-all group"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] uppercase font-bold tracking-wider text-teal-400">
                  Crise Active ({activeScenario.wilayaCode})
                </span>
                <span className="text-[10px] bg-slate-700/80 text-slate-300 px-1.5 py-0.5 rounded font-mono group-hover:bg-slate-600 transition-colors">
                  Changer
                </span>
              </div>
              <div className="flex items-center gap-2">
                {getCrisisIcon(activeScenario.type)}
                <span className="text-xs font-bold text-white truncate">
                  {activeScenario.name}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate mt-0.5">
                {activeScenario.region}
              </p>
            </button>
          ) : (
            <button
              onClick={onOpenCrisisSelector}
              className="w-full flex justify-center p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 transition-all"
              title={`Crise active: ${activeScenario.name} (${activeScenario.wilayaCode}) - Cliquer pour changer`}
            >
              {getCrisisIcon(activeScenario.type)}
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4 custom-scrollbar">
          {navSections.map((sec, secIdx) => (
            <div key={secIdx} className="space-y-1">
              {(!collapsed || mobileOpen) && (
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {isArabic ? sec.titleAr : sec.titleFr}
                </div>
              )}
              {sec.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const isItemCollapsed = collapsed && !mobileOpen;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleItemClick(item.id)}
                    title={isItemCollapsed ? (isArabic ? item.labelAr : item.labelFr) : undefined}
                    className={`w-full flex items-center rounded-xl transition-all font-medium text-xs group relative ${
                      isItemCollapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2.5 text-left'
                    } ${
                      isActive
                        ? 'bg-teal-600 text-white font-bold shadow-sm shadow-teal-950/30'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-105 ${
                      isActive ? 'text-white' : item.isAi ? 'text-teal-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`} />
                    
                    {(!collapsed || mobileOpen) && (
                      <div className="flex-1 flex items-center justify-between min-w-0">
                        <span className="truncate">
                          {isArabic ? item.labelAr : item.labelFr}
                        </span>
                        <div className="flex items-center gap-1 shrink-0 ml-1.5">
                          {item.isAi && (
                            <Sparkles className="w-3 h-3 text-teal-300 shrink-0" />
                          )}
                          {item.badge !== null && item.badge > 0 && (
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                              isActive 
                                ? 'bg-white text-teal-800' 
                                : item.badgeColor || 'bg-slate-800 text-slate-200'
                            }`}>
                              {item.badge}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Dot indicator when collapsed and has badge */}
                    {isItemCollapsed && item.badge !== null && item.badge > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-teal-400 ring-2 ring-slate-900" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer System Status Badge */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/40 shrink-0">
          {(!collapsed || mobileOpen) ? (
            <div className="p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/60 text-[11px] text-slate-300 space-y-1.5">
              <div className="flex items-center justify-between font-semibold text-slate-200">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                  Garanties BAC
                </span>
                <span className="text-[10px] text-emerald-400 font-mono">v1.2</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-tight">
                Anti-surallocation §2.3 & audit Merkle
              </p>
              <div className="hidden lg:flex items-center justify-between pt-1 border-t border-slate-700/50 text-[10px] text-slate-400">
                <span>Réduire menu</span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-[9px] text-slate-300">Ctrl+B</kbd>
              </div>
            </div>
          ) : (
            <div className="flex justify-center" title="Garanties BAC v1.2 actives (Ctrl+B pour déplier)">
              <ShieldCheck className="w-4 h-4 text-teal-400" />
            </div>
          )}
        </div>
      </aside>
    </>
  );
});
