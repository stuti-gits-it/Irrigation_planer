import React, { useState, useMemo } from 'react';
import {
  Activity,
  CheckCircle2,
  Droplets,
  FileSpreadsheet,
  Calendar,
  Clock,
  ArrowRight,
  Filter,
  User,
  Search,
  Sparkles,
  TrendingUp,
  Layers,
  ChevronRight
} from 'lucide-react';
import { useIrrigation } from '../context/IrrigationContext';
import { IrrigationRecord, IrrigationSchedule } from '../types';

export type ActivityFilter = 'all' | 'runs' | 'manual' | 'schedules';

export interface RecentActivityItem {
  id: string;
  sourceId: string;
  type: 'run_completed' | 'run_active' | 'manual_record' | 'schedule_update';
  title: string;
  subtitle: string;
  timestamp: string; // ISO or date string used for sorting
  displayDate: string;
  displayTime: string;
  fieldId: string;
  fieldName: string;
  cropName: string;
  operator: string;
  volumeM3: number;
  durationMinutes?: number;
  waterDepthMm?: number;
  moistureBefore?: number;
  moistureAfter?: number;
  statusBadge: {
    label: string;
    bgColor: string;
    textColor: string;
    borderColor: string;
  };
  notes?: string;
  quality?: string;
  priority?: 'High' | 'Normal' | 'Low';
  actionTarget: 'records' | 'scheduler' | 'fields';
}

interface RecentActivityFeedProps {
  onNavigateTab: (tab: 'scheduler' | 'fields' | 'records' | 'advisor') => void;
  onSelectField?: (fieldId: string) => void;
  maxItems?: number;
}

export const RecentActivityFeed: React.FC<RecentActivityFeedProps> = ({
  onNavigateTab,
  onSelectField,
  maxItems = 10,
}) => {
  const { records, schedules, fields } = useIrrigation();
  const [activeFilter, setActiveFilter] = useState<ActivityFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Unify and sort all activities chronologically
  const activities = useMemo<RecentActivityItem[]>(() => {
    const items: RecentActivityItem[] = [];

    // 1. Convert Irrigation Records (Completed Runs and Manual Records)
    records.forEach((rec) => {
      const isManual = rec.id.startsWith('MAN-') || !rec.scheduleId;
      const recDate = rec.executedDate || '2026-09-21';
      const timeSort = rec.timestamp || `${recDate}T${rec.endTime || '12:00'}:00Z`;

      if (isManual) {
        items.push({
          id: `act-rec-${rec.id}`,
          sourceId: rec.id,
          type: 'manual_record',
          title: `Manual Audit Logged: ${rec.fieldName}`,
          subtitle: `${rec.cropName} • Flow Rate: ${rec.flowRateAvgM3H} m³/h`,
          timestamp: timeSort,
          displayDate: recDate === '2026-09-21' ? 'Today' : recDate,
          displayTime: `${rec.startTime} - ${rec.endTime}`,
          fieldId: rec.fieldId,
          fieldName: rec.fieldName,
          cropName: rec.cropName,
          operator: rec.operatorAdmin || 'Operator',
          volumeM3: rec.actualVolumeM3,
          durationMinutes: rec.actualDurationMinutes,
          waterDepthMm: rec.waterDepthMm,
          moistureBefore: rec.moistureBeforePercent,
          moistureAfter: rec.moistureAfterPercent,
          statusBadge: {
            label: 'Manual Record',
            bgColor: 'bg-amber-50',
            textColor: 'text-amber-800',
            borderColor: 'border-amber-200',
          },
          notes: rec.auditNotes,
          quality: rec.executionQuality,
          actionTarget: 'records',
        });
      } else {
        items.push({
          id: `act-rec-${rec.id}`,
          sourceId: rec.id,
          type: 'run_completed',
          title: `Irrigation Run Completed: ${rec.fieldName}`,
          subtitle: `${rec.cropName} • ${rec.actualDurationMinutes} mins delivered`,
          timestamp: timeSort,
          displayDate: recDate === '2026-09-21' ? 'Today' : recDate,
          displayTime: `${rec.startTime} - ${rec.endTime}`,
          fieldId: rec.fieldId,
          fieldName: rec.fieldName,
          cropName: rec.cropName,
          operator: rec.operatorAdmin || 'Marcus Sterling',
          volumeM3: rec.actualVolumeM3,
          durationMinutes: rec.actualDurationMinutes,
          waterDepthMm: rec.waterDepthMm,
          moistureBefore: rec.moistureBeforePercent,
          moistureAfter: rec.moistureAfterPercent,
          statusBadge: {
            label: 'Completed Run',
            bgColor: 'bg-emerald-50',
            textColor: 'text-emerald-800',
            borderColor: 'border-emerald-200',
          },
          notes: rec.auditNotes,
          quality: rec.executionQuality,
          actionTarget: 'records',
        });
      }
    });

    // 2. Convert Schedules (Active and Scheduled updates)
    schedules.forEach((sch) => {
      const schDate = sch.scheduledDate || '2026-09-21';
      const isRunning = sch.status === 'running';

      if (isRunning) {
        items.push({
          id: `act-sch-${sch.id}`,
          sourceId: sch.id,
          type: 'run_active',
          title: `Pumping Active: ${sch.fieldName}`,
          subtitle: `${sch.cropName} • Valve pumping at target ${sch.targetVolumeM3} m³`,
          timestamp: sch.startedAt || `${schDate}T${sch.scheduledStartTime}:00Z`,
          displayDate: 'Currently Active',
          displayTime: `Started ${sch.scheduledStartTime} (Target: ${sch.scheduledEndTime})`,
          fieldId: sch.fieldId,
          fieldName: sch.fieldName,
          cropName: sch.cropName,
          operator: sch.createdBy || 'Field Admin',
          volumeM3: sch.targetVolumeM3,
          durationMinutes: sch.durationMinutes,
          waterDepthMm: sch.targetDepthMm,
          statusBadge: {
            label: 'Valve Running',
            bgColor: 'bg-blue-50',
            textColor: 'text-blue-800',
            borderColor: 'border-blue-200',
          },
          notes: sch.notes,
          priority: sch.priority,
          actionTarget: 'scheduler',
        });
      } else if (sch.status === 'scheduled') {
        items.push({
          id: `act-sch-${sch.id}`,
          sourceId: sch.id,
          type: 'schedule_update',
          title: `Schedule Queued: ${sch.fieldName}`,
          subtitle: `${sch.cropName} • Scheduled for ${schDate} at ${sch.scheduledStartTime}`,
          timestamp: `${schDate}T${sch.scheduledStartTime}:00Z`,
          displayDate: schDate === '2026-09-21' ? 'Tonight' : schDate,
          displayTime: `${sch.scheduledStartTime} - ${sch.scheduledEndTime}`,
          fieldId: sch.fieldId,
          fieldName: sch.fieldName,
          cropName: sch.cropName,
          operator: sch.createdBy || 'Marcus Sterling',
          volumeM3: sch.targetVolumeM3,
          durationMinutes: sch.durationMinutes,
          waterDepthMm: sch.targetDepthMm,
          statusBadge: {
            label: 'Schedule Update',
            bgColor: 'bg-purple-50',
            textColor: 'text-purple-800',
            borderColor: 'border-purple-200',
          },
          notes: sch.notes,
          priority: sch.priority,
          actionTarget: 'scheduler',
        });
      }
    });

    // Sort chronologically (Active first, then newest timestamp down to oldest)
    return items.sort((a, b) => {
      if (a.type === 'run_active' && b.type !== 'run_active') return -1;
      if (b.type === 'run_active' && a.type !== 'run_active') return 1;
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });
  }, [records, schedules]);

  // Counts for tabs
  const counts = useMemo(() => {
    return {
      all: activities.length,
      runs: activities.filter(a => a.type === 'run_completed' || a.type === 'run_active').length,
      manual: activities.filter(a => a.type === 'manual_record').length,
      schedules: activities.filter(a => a.type === 'schedule_update').length,
    };
  }, [activities]);

  // Filter and search
  const filteredActivities = useMemo(() => {
    return activities
      .filter((item) => {
        if (activeFilter === 'runs') {
          return item.type === 'run_completed' || item.type === 'run_active';
        }
        if (activeFilter === 'manual') {
          return item.type === 'manual_record';
        }
        if (activeFilter === 'schedules') {
          return item.type === 'schedule_update';
        }
        return true;
      })
      .filter((item) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          item.fieldName.toLowerCase().includes(q) ||
          item.cropName.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.operator.toLowerCase().includes(q) ||
          (item.notes && item.notes.toLowerCase().includes(q))
        );
      })
      .slice(0, maxItems);
  }, [activities, activeFilter, searchQuery, maxItems]);

  const handleRowClick = (item: RecentActivityItem) => {
    if (onSelectField) {
      onSelectField(item.fieldId);
    }
  };

  return (
    <div className="bg-white/85 backdrop-blur-md rounded-xl border border-white/60 p-5 shadow-sm">
      {/* Header with Title and Overview Metrics */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-start space-x-3">
          <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100 shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2.5">
              <h2 className="text-base font-bold text-slate-900">Recent Activity Feed</h2>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                {activities.length} Events Logged
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Live chronological timeline of completed irrigation runs, manual records added, and scheduling updates.
            </p>
          </div>
        </div>

        {/* Quick Jump Links */}
        <div className="flex items-center space-x-2 text-xs">
          <button
            onClick={() => onNavigateTab('records')}
            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 font-semibold transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500" />
            <span>Audit Ledger</span>
          </button>
          <button
            onClick={() => onNavigateTab('scheduler')}
            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 font-semibold transition-colors"
          >
            <Calendar className="w-3.5 h-3.5 text-emerald-600" />
            <span>Full Scheduler</span>
          </button>
        </div>
      </div>

      {/* Filter Chips & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-b border-slate-100 text-xs">
        <div className="flex items-center space-x-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
              activeFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span>All Activity</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeFilter === 'all' ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-700'}`}>
              {counts.all}
            </span>
          </button>

          <button
            onClick={() => setActiveFilter('runs')}
            className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
              activeFilter === 'runs'
                ? 'bg-emerald-700 text-white'
                : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-100'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            <span>Irrigation Runs</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeFilter === 'runs' ? 'bg-emerald-800 text-white' : 'bg-emerald-200 text-emerald-900'}`}>
              {counts.runs}
            </span>
          </button>

          <button
            onClick={() => setActiveFilter('manual')}
            className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
              activeFilter === 'manual'
                ? 'bg-amber-700 text-white'
                : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-100'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Manual Records</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeFilter === 'manual' ? 'bg-amber-800 text-white' : 'bg-amber-200 text-amber-900'}`}>
              {counts.manual}
            </span>
          </button>

          <button
            onClick={() => setActiveFilter('schedules')}
            className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
              activeFilter === 'schedules'
                ? 'bg-purple-700 text-white'
                : 'bg-purple-50 text-purple-800 hover:bg-purple-100 border border-purple-100'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Scheduling Updates</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeFilter === 'schedules' ? 'bg-purple-800 text-white' : 'bg-purple-200 text-purple-900'}`}>
              {counts.schedules}
            </span>
          </button>
        </div>

        {/* Quick Search */}
        <div className="relative min-w-[200px] sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search field, crop, or admin..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs placeholder:text-slate-400 focus:outline-hidden focus:ring-1 focus:ring-emerald-600 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Activity Timeline List */}
      <div className="mt-3 divide-y divide-slate-100">
        {filteredActivities.length === 0 ? (
          <div className="py-12 text-center">
            <Activity className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <h4 className="text-sm font-semibold text-slate-800">No recent activity matches</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {searchQuery ? `No results found for "${searchQuery}". Clear your search query.` : 'No activity logged for this category yet.'}
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="mt-3 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          filteredActivities.map((item) => {
            const isRunCompleted = item.type === 'run_completed';
            const isRunActive = item.type === 'run_active';
            const isManual = item.type === 'manual_record';
            const isSchedule = item.type === 'schedule_update';

            return (
              <div
                key={item.id}
                className="py-3.5 px-2.5 rounded-xl hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3 group"
              >
                {/* Left Side: Icon, Title, Field and Key Metrics */}
                <div className="flex items-start space-x-3.5 flex-1 min-w-0">
                  {/* Category Icon */}
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-2xs border ${
                      isRunActive
                        ? 'bg-blue-500 text-white border-blue-600 animate-pulse'
                        : isRunCompleted
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        : isManual
                        ? 'bg-amber-100 text-amber-800 border-amber-200'
                        : 'bg-purple-100 text-purple-800 border-purple-200'
                    }`}
                  >
                    {isRunActive && <Droplets className="w-5 h-5" />}
                    {isRunCompleted && <CheckCircle2 className="w-5 h-5" />}
                    {isManual && <FileSpreadsheet className="w-5 h-5" />}
                    {isSchedule && <Calendar className="w-5 h-5" />}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 group-hover:text-emerald-800 transition-colors">
                        {item.title}
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${item.statusBadge.bgColor} ${item.statusBadge.textColor} ${item.statusBadge.borderColor}`}
                      >
                        {item.statusBadge.label}
                      </span>
                      {item.priority === 'High' && (
                        <span className="px-1.5 py-0.2 rounded bg-rose-100 text-rose-700 font-bold text-[10px]">
                          HIGH PRIORITY
                        </span>
                      )}
                      {item.quality && (
                        <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-medium text-[10px] capitalize">
                          {item.quality.replace('_', ' ')}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-1">
                      <span className="font-semibold text-slate-700">{item.cropName}</span>
                      <span>•</span>
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{item.displayDate} ({item.displayTime})</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center space-x-1">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>Logged by {item.operator}</span>
                      </span>
                    </div>

                    {/* Operational Details row */}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 mt-1.5">
                      <div className="inline-flex items-center space-x-1 bg-slate-100 px-2 py-0.5 rounded font-mono text-[11px]">
                        <span className="text-slate-500">Volume:</span>
                        <strong className="text-slate-900">{item.volumeM3.toLocaleString()} m³</strong>
                      </div>

                      {item.durationMinutes !== undefined && (
                        <div className="inline-flex items-center space-x-1 bg-slate-100 px-2 py-0.5 rounded font-mono text-[11px]">
                          <span className="text-slate-500">Duration:</span>
                          <strong className="text-slate-900">{item.durationMinutes} min</strong>
                        </div>
                      )}

                      {item.waterDepthMm !== undefined && (
                        <div className="inline-flex items-center space-x-1 bg-slate-100 px-2 py-0.5 rounded font-mono text-[11px]">
                          <span className="text-slate-500">Depth:</span>
                          <strong className="text-slate-900">{item.waterDepthMm} mm</strong>
                        </div>
                      )}

                      {item.moistureBefore !== undefined && item.moistureAfter !== undefined && (
                        <div className="inline-flex items-center space-x-1 bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded text-[11px] font-medium">
                          <span>Soil: {item.moistureBefore}% → {item.moistureAfter}%</span>
                          <span className="text-emerald-700 font-bold">
                            (+{item.moistureAfter - item.moistureBefore}%)
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Notes Snippet */}
                    {item.notes && (
                      <p className="text-[11px] text-slate-500 mt-1.5 italic line-clamp-1">
                        "{item.notes}"
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Side: Quick Action Button */}
                <div className="flex items-center space-x-2 shrink-0 self-end md:self-center pt-2 md:pt-0">
                  {onSelectField && (
                    <button
                      onClick={() => handleRowClick(item)}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200 border border-slate-200 transition-colors"
                      title="Inspect this field in farm map"
                    >
                      Inspect Zone
                    </button>
                  )}

                  <button
                    onClick={() => onNavigateTab(item.actionTarget)}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 hover:text-emerald-800 transition-colors flex items-center space-x-1"
                  >
                    <span>{item.actionTarget === 'records' ? 'View in Ledger' : 'View Schedule'}</span>
                    <ArrowRight className="w-3 h-3 text-slate-500" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer / Aggregation note */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 gap-2">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>Real-time persistence active • Synchronized with Irrigation Context Ledger</span>
        </div>
        <button
          onClick={() => onNavigateTab('records')}
          className="text-emerald-700 hover:text-emerald-800 font-semibold flex items-center space-x-1 self-start sm:self-auto"
        >
          <span>View All Historical Audit Records</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
