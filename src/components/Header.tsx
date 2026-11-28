import React from 'react';
import { 
  Droplets, 
  Calendar, 
  Sprout, 
  FileSpreadsheet, 
  Sparkles, 
  UserCheck, 
  Activity, 
  CloudSun,
  Settings,
  Home,
  LogOut,
  ShieldCheck,
  MessageSquare
} from 'lucide-react';
import { useIrrigation } from '../context/IrrigationContext';

export type ActiveTab = 'home' | 'dashboard' | 'scheduler' | 'fields' | 'records' | 'advisor' | 'contact';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onOpenNewSchedule: () => void;
  onOpenManualRecord: () => void;
  onOpenAdminProfile: () => void;
  onOpenAdvisor: () => void;
  onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  onOpenNewSchedule,
  onOpenManualRecord,
  onOpenAdminProfile,
  onOpenAdvisor,
  onSignOut,
}) => {
  const { adminProfile, fields, schedules, weather, currentUser, feedbacks } = useIrrigation();

  const activePumps = schedules.filter(s => s.status === 'running').length;
  const totalFlowRunning = fields
    .filter(f => f.status === 'Irrigating')
    .reduce((sum, f) => sum + f.flowRateM3PerHour, 0);

  const todayWeather = weather[0] || { tempHighC: 30, condition: 'Sunny', rainMm: 0 };

  const pendingFeedbackCount = feedbacks.filter(f => f.status === 'Pending Review').length;

  const navItems = [
    { id: 'dashboard' as ActiveTab, label: 'Overview & Farm Map', icon: Activity },
    { id: 'scheduler' as ActiveTab, label: 'Irrigation Scheduler', icon: Calendar, badge: schedules.filter(s => s.status === 'scheduled' || s.status === 'running').length },
    { id: 'fields' as ActiveTab, label: 'Fields & Crops', icon: Sprout, badge: fields.length },
    { id: 'records' as ActiveTab, label: 'Process Audit Records', icon: FileSpreadsheet },
    { id: 'advisor' as ActiveTab, label: 'AI Crop Advisor', icon: Sparkles, highlight: true },
    { id: 'contact' as ActiveTab, label: 'Admin Contact & Feedback', icon: MessageSquare, badge: pendingFeedbackCount > 0 ? pendingFeedbackCount : undefined },
  ];

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-white/40 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* UPPER PART: Prominent Logo and Title (No buttons crowding here) */}
        <div className="py-4 border-b border-slate-200/50 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => onTabChange('home')}
              className="h-13 w-13 sm:h-16 sm:w-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 hover:from-emerald-600 hover:to-emerald-800 transition-all flex items-center justify-center text-white shadow-md ring-4 ring-emerald-50 group flex-shrink-0"
              title="Return to Home Portal"
            >
              <Droplets className="w-7 h-7 sm:w-9 sm:h-9 group-hover:scale-105 transition-transform" />
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button 
                  onClick={() => onTabChange('home')}
                  className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 font-sans hover:text-emerald-700 transition-colors text-left"
                >
                  Irrigation Planner
                </button>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                  currentUser?.role === 'admin'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    : currentUser?.role === 'operator'
                    ? 'bg-blue-100 text-blue-800 border-blue-200'
                    : 'bg-purple-100 text-purple-800 border-purple-200'
                }`}>
                  {currentUser?.role === 'admin' ? 'Admin Portal' : currentUser?.role === 'operator' ? 'Operator Console' : 'Auditor Mode'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Agricultural Precision Scheduling & Compliance Ledger • {currentUser?.farmName || adminProfile.farmName} • {adminProfile.location}
              </p>
            </div>
          </div>
        </div>

        {/* LOWER PART: All buttons, navigation tabs, quick actions, and user controls placed below */}
        <div className="py-2.5 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-2.5">
          {/* Navigation Buttons */}
          <nav className="flex space-x-1 sm:space-x-1.5 overflow-x-auto py-1 scrollbar-none items-center">
            <button
              onClick={() => onTabChange('home')}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'home'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`flex items-center space-x-2 px-3 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : item.highlight
                      ? 'text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : item.highlight ? 'text-emerald-600' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`ml-1.5 px-1.5 py-0.2 rounded-full text-xs font-semibold ${
                        isActive 
                          ? 'bg-slate-700 text-slate-100' 
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Action and Control Buttons Bar (Below the logo/name) */}
          <div className="flex flex-wrap items-center gap-2 pt-2 xl:pt-0 border-t xl:border-t-0 border-slate-100 justify-between xl:justify-end">
            {/* Live Telemetry & Weather Status */}
            <div className="flex items-center space-x-2 text-xs">
              <div className="flex items-center space-x-1.5 bg-slate-50 text-slate-700 px-2.5 py-1.5 rounded-lg border border-slate-200">
                <span className={`w-2 h-2 rounded-full ${activePumps > 0 ? 'bg-blue-500 animate-pulse' : 'bg-slate-400'}`} />
                <span className="font-medium text-slate-600">
                  Pumps: <strong className="text-slate-900">{activePumps}</strong>
                  {totalFlowRunning > 0 && <span className="hidden sm:inline"> ({totalFlowRunning} m³/h)</span>}
                </span>
              </div>

              <div className="hidden sm:flex items-center space-x-1.5 bg-sky-50 text-sky-800 px-2.5 py-1.5 rounded-lg border border-sky-200">
                <CloudSun className="w-3.5 h-3.5 text-sky-600" />
                <span>{todayWeather.tempHighC}°C</span>
              </div>
            </div>

            {/* Irrigation Action Buttons */}
            <div className="flex items-center space-x-2">
              <button
                onClick={onOpenManualRecord}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 transition-colors shadow-2xs"
                title="Log Completed Run"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-slate-600" />
                <span className="hidden sm:inline">Log Completed Run</span>
                <span className="sm:hidden">Log Run</span>
              </button>

              <button
                onClick={onOpenNewSchedule}
                className="btn-sheen inline-flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm"
                title="Schedule Irrigation"
              >
                <Calendar className="w-3.5 h-3.5 text-white" />
                <span>+ Schedule Irrigation</span>
              </button>
            </div>

            {/* User Profile, Settings, & Sign Out Buttons */}
            {currentUser && (
              <div className="flex items-center space-x-1.5 pl-2 border-l border-slate-200">
                <button
                  onClick={onOpenAdminProfile}
                  className="flex items-center space-x-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                  title="Profile & Settings"
                >
                  <Settings className="w-3.5 h-3.5 text-slate-600" />
                  <span className="hidden md:inline font-semibold">{currentUser.name.split(' ')[0]}</span>
                </button>
                <button
                  onClick={onSignOut}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  title="Sign Out to Home"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
