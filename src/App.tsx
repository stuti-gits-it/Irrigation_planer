import React, { useState } from 'react';
import { IrrigationProvider, useIrrigation } from './context/IrrigationContext';
import { Header, ActiveTab } from './components/Header';
import { HomePage } from './components/HomePage';
import { DashboardOverview } from './components/DashboardOverview';
import { SchedulerView } from './components/SchedulerView';
import { FieldsView } from './components/FieldsView';
import { RecordsView } from './components/RecordsView';
import { AIAdvisorView } from './components/AIAdvisorView';
import { ContactFeedbackView } from './components/ContactFeedbackView';
import { NewScheduleModal } from './components/modals/NewScheduleModal';
import { CompleteRunModal } from './components/modals/CompleteRunModal';
import { ManualRecordModal } from './components/modals/ManualRecordModal';
import { AddFieldModal } from './components/modals/AddFieldModal';
import { AdminProfileModal } from './components/modals/AdminProfileModal';
import { Field, IrrigationSchedule } from './types';
import { Droplets, ShieldCheck } from 'lucide-react';

function IrrigationAppContent() {
  const { isAuthenticated, logout } = useIrrigation();
  // Default to 'home' so the user directly arrives at the Home page with Authentication
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  // Modals state
  const [isNewScheduleOpen, setIsNewScheduleOpen] = useState(false);
  const [schedulePrefill, setSchedulePrefill] = useState<any>(undefined);

  const [isCompleteRunOpen, setIsCompleteRunOpen] = useState(false);
  const [scheduleForComplete, setScheduleForComplete] = useState<IrrigationSchedule | null>(null);

  const [isManualRecordOpen, setIsManualRecordOpen] = useState(false);
  const [isAddFieldOpen, setIsAddFieldOpen] = useState(false);
  const [isAdminProfileOpen, setIsAdminProfileOpen] = useState(false);

  const [advisorInitialFieldId, setAdvisorInitialFieldId] = useState<string | undefined>(undefined);

  // Trigger handlers
  const handleOpenScheduleForField = (fieldId: string) => {
    setSchedulePrefill({ fieldId });
    setIsNewScheduleOpen(true);
  };

  const handleOpenCompleteModal = (schedule: IrrigationSchedule) => {
    setScheduleForComplete(schedule);
    setIsCompleteRunOpen(true);
  };

  const handleOpenAdvisorForField = (field: Field) => {
    setAdvisorInitialFieldId(field.id);
    setActiveTab('advisor');
  };

  const handleApplyAdvisorRecommendation = (rec: any) => {
    setSchedulePrefill(rec);
    setIsNewScheduleOpen(true);
  };

  const handleSignOut = () => {
    logout();
    setActiveTab('home');
  };

  // If on home view, render HomePage directly
  if (activeTab === 'home') {
    return (
      <HomePage
        onEnterConsole={() => setActiveTab('dashboard')}
        onOpenContact={() => setActiveTab('contact')}
      />
    );
  }

  // If attempting to access console without auth (and not viewing contact page), redirect to home
  if (!isAuthenticated && activeTab !== 'contact') {
    return (
      <HomePage
        onEnterConsole={() => setActiveTab('dashboard')}
        onOpenContact={() => setActiveTab('contact')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col text-slate-900 font-sans selection:bg-emerald-200 selection:text-emerald-900 relative">
      {/* Background Leaves with Droplets Wallpaper Layer */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none">
        <img 
          src="/leaves-droplets-bg.jpg" 
          alt="Leaves with fresh water droplets" 
          className="w-full h-full object-cover object-center"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-slate-950/20 backdrop-blur-[0.5px]" />
      </div>

      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenNewSchedule={() => {
          setSchedulePrefill(undefined);
          setIsNewScheduleOpen(true);
        }}
        onOpenManualRecord={() => setIsManualRecordOpen(true)}
        onOpenAdminProfile={() => setIsAdminProfileOpen(true)}
        onOpenAdvisor={() => setActiveTab('advisor')}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && (
          <DashboardOverview
            onNavigateTab={setActiveTab}
            onSelectFieldForSchedule={handleOpenScheduleForField}
            onOpenCompleteModal={handleOpenCompleteModal}
          />
        )}

        {activeTab === 'scheduler' && (
          <SchedulerView
            onOpenNewScheduleModal={() => {
              setSchedulePrefill(undefined);
              setIsNewScheduleOpen(true);
            }}
            onOpenCompleteModal={handleOpenCompleteModal}
          />
        )}

        {activeTab === 'fields' && (
          <FieldsView
            onOpenAddFieldModal={() => setIsAddFieldOpen(true)}
            onSelectFieldForSchedule={handleOpenScheduleForField}
            onOpenAdvisorForField={handleOpenAdvisorForField}
          />
        )}

        {activeTab === 'records' && (
          <RecordsView
            onOpenManualRecordModal={() => setIsManualRecordOpen(true)}
          />
        )}

        {activeTab === 'advisor' && (
          <AIAdvisorView
            initialFieldId={advisorInitialFieldId}
            onApplyToSchedule={handleApplyAdvisorRecommendation}
          />
        )}

        {activeTab === 'contact' && (
          <ContactFeedbackView />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-md border-t border-white/40 py-6 text-xs text-slate-600 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => setActiveTab('home')}
              className="w-5 h-5 rounded-md bg-emerald-600 flex items-center justify-center text-white hover:bg-emerald-700 transition-colors"
            >
              <Droplets className="w-3.5 h-3.5" />
            </button>
            <span className="font-semibold text-slate-800">Irrigation Planner</span>
            <span>•</span>
            <span>Farm Field Scheduling & Process Audit System</span>
          </div>

          <div className="flex items-center space-x-4 text-[11px]">
            <button
              onClick={() => setActiveTab('home')}
              className="text-slate-600 hover:text-emerald-700"
            >
              Home Page
            </button>
            <button
              onClick={() => setActiveTab('contact')}
              className="text-slate-600 hover:text-emerald-700"
            >
              Admin Contact & Feedback
            </button>
            <span className="flex items-center space-x-1 text-slate-600">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>FAO-56 Penman-Monteith Compliant</span>
            </span>
            <button
              onClick={() => setIsAdminProfileOpen(true)}
              className="text-slate-600 hover:text-emerald-700 underline"
            >
              Settings & Reset
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <NewScheduleModal
        isOpen={isNewScheduleOpen}
        onClose={() => setIsNewScheduleOpen(false)}
        prefill={schedulePrefill}
      />

      <CompleteRunModal
        isOpen={isCompleteRunOpen}
        onClose={() => {
          setIsCompleteRunOpen(false);
          setScheduleForComplete(null);
        }}
        schedule={scheduleForComplete}
      />

      <ManualRecordModal
        isOpen={isManualRecordOpen}
        onClose={() => setIsManualRecordOpen(false)}
      />

      <AddFieldModal
        isOpen={isAddFieldOpen}
        onClose={() => setIsAddFieldOpen(false)}
      />

      <AdminProfileModal
        isOpen={isAdminProfileOpen}
        onClose={() => setIsAdminProfileOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <IrrigationProvider>
      <IrrigationAppContent />
    </IrrigationProvider>
  );
}
