import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Droplets, 
  Plus, 
  Play, 
  CheckCircle2, 
  Trash2, 
  AlertCircle, 
  Search,
  Check,
  AlertTriangle
} from 'lucide-react';
import { useIrrigation } from '../context/IrrigationContext';
import { IrrigationSchedule } from '../types';

interface SchedulerViewProps {
  onOpenNewScheduleModal: () => void;
  onOpenCompleteModal: (schedule: IrrigationSchedule) => void;
}

export const SchedulerView: React.FC<SchedulerViewProps> = ({
  onOpenNewScheduleModal,
  onOpenCompleteModal,
}) => {
  const { schedules, fields, startIrrigation, deleteSchedule } = useIrrigation();
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('2026-09-21');

  // Filtered schedules
  const filteredSchedules = schedules.filter((s) => {
    const matchesStatus = filterStatus === 'all' || s.status === filterStatus;
    const matchesSearch = 
      s.fieldName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.cropName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.irrigationMethod.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Timeline representation: hours 00:00 to 23:00 for the selectedDate
  const daySchedules = schedules.filter(s => s.scheduledDate === selectedDate || s.status === 'running');

  const hours = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white/85 backdrop-blur-md p-5 rounded-xl border border-white/60 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Irrigation Scheduling Manager</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Plan, dispatch, and monitor valve schedules across all farm zones and pump stations.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={onOpenNewScheduleModal}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow-2xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>+ Create Schedule</span>
          </button>
        </div>
      </div>

      {/* Visual Timeline / Gantt Chart for selected date to detect pump & pressure overlaps */}
      <div className="bg-white/85 backdrop-blur-md rounded-xl border border-white/60 p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900">24-Hour Valve Dispatch Timeline</h3>
            </div>
            <p className="text-xs text-slate-500">
              Visual overview of pump station time windows to prevent hydraulic pressure drops.
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-500 font-medium">Viewing Date:</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
            />
          </div>
        </div>

        {/* Timeline visualization */}
        <div className="overflow-x-auto border border-slate-200 rounded-lg p-2 bg-slate-50">
          <div className="min-w-[760px]">
            {/* Hour ticks */}
            <div className="grid grid-cols-24 border-b border-slate-200 pb-1 text-[10px] text-slate-500 font-mono">
              {hours.map(h => (
                <div key={h} className="text-center">
                  {String(h).padStart(2, '0')}
                </div>
              ))}
            </div>

            {/* Field rows */}
            <div className="divide-y divide-slate-200 pt-1 space-y-1.5">
              {fields.slice(0, 5).map(f => {
                const fieldSchedule = daySchedules.find(s => s.fieldId === f.id);
                // Calculate position percentage
                let leftPercent = 0;
                let widthPercent = 0;
                if (fieldSchedule) {
                  const [startH, startM] = fieldSchedule.scheduledStartTime.split(':').map(Number);
                  const durationHours = fieldSchedule.durationMinutes / 60;
                  const startHourDecimal = startH + (startM || 0) / 60;
                  leftPercent = (startHourDecimal / 24) * 100;
                  widthPercent = Math.min(100 - leftPercent, (durationHours / 24) * 100);
                }

                return (
                  <div key={f.id} className="flex items-center h-9 text-xs">
                    <div className="w-36 shrink-0 truncate pr-2 font-medium text-slate-700">
                      {f.code} ({f.cropName.split(' ')[0]})
                    </div>
                    <div className="flex-1 h-6 bg-white border border-slate-200 rounded relative overflow-hidden">
                      {fieldSchedule && (
                        <div
                          className={`absolute top-0.5 bottom-0.5 rounded px-1.5 text-[10px] font-semibold flex items-center justify-between text-white truncate shadow-2xs ${
                            fieldSchedule.status === 'running'
                              ? 'bg-blue-600 animate-pulse'
                              : 'bg-emerald-600'
                          }`}
                          style={{
                            left: `${leftPercent}%`,
                            width: `${Math.max(widthPercent, 5)}%`,
                          }}
                          title={`${fieldSchedule.fieldName}: ${fieldSchedule.scheduledStartTime}-${fieldSchedule.scheduledEndTime} (${fieldSchedule.targetVolumeM3} m³)`}
                        >
                          <span className="truncate">{fieldSchedule.scheduledStartTime}</span>
                          <span className="truncate ml-1">{fieldSchedule.targetVolumeM3}m³</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex items-center space-x-1.5 overflow-x-auto">
          {['all', 'running', 'scheduled', 'completed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize whitespace-nowrap transition-colors ${
                filterStatus === status
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search field, crop, method..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50 text-slate-800"
          />
        </div>
      </div>

      {/* Schedules List */}
      <div className="space-y-3">
        {filteredSchedules.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
            <CalendarIcon className="w-8 h-8 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-semibold text-slate-700">No matching schedules found</p>
            <p className="text-xs text-slate-400 mt-1">Try clearing your filters or create a new irrigation schedule.</p>
          </div>
        ) : (
          filteredSchedules.map((schedule) => {
            const isRunning = schedule.status === 'running';
            const isCompleted = schedule.status === 'completed';

            return (
              <div
                key={schedule.id}
                className={`bg-white/85 backdrop-blur-md rounded-xl border border-white/60 p-4.5 transition-all text-xs flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm ${
                  isRunning 
                    ? 'border-blue-300 bg-blue-50/40' 
                    : isCompleted
                    ? 'opacity-85'
                    : 'hover:border-emerald-300'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">{schedule.fieldName}</span>
                    <span className="text-slate-400">•</span>
                    <span className="font-semibold text-slate-700">{schedule.cropName}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                        isRunning
                          ? 'bg-blue-100 text-blue-800 animate-pulse'
                          : isCompleted
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {schedule.status}
                    </span>
                    {schedule.priority === 'High' && (
                      <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-bold text-[10px]">
                        HIGH PRIORITY
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-600">
                    <div>
                      <span className="text-slate-400 block text-[11px]">Scheduled Date</span>
                      <strong className="text-slate-800">{schedule.scheduledDate}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Time Window</span>
                      <strong className="text-slate-800">{schedule.scheduledStartTime} - {schedule.scheduledEndTime}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Planned Duration</span>
                      <strong className="text-slate-800">{schedule.durationMinutes} min ({(schedule.durationMinutes / 60).toFixed(1)}h)</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Target Water</span>
                      <strong className="text-slate-800">{schedule.targetVolumeM3} m³ ({schedule.targetDepthMm} mm)</strong>
                    </div>
                  </div>

                  {schedule.notes && (
                    <p className="text-slate-500 text-[11px] bg-slate-50 p-2 rounded border border-slate-100">
                      <strong>Admin Notes:</strong> {schedule.notes}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-2 shrink-0 self-end md:self-center">
                  {isRunning ? (
                    <button
                      onClick={() => onOpenCompleteModal(schedule)}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs flex items-center space-x-1.5 shadow-2xs"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Complete & Log Record</span>
                    </button>
                  ) : schedule.status === 'scheduled' ? (
                    <>
                      <button
                        onClick={() => startIrrigation(schedule.id)}
                        className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-xs flex items-center space-x-1.5 shadow-2xs"
                      >
                        <Play className="w-4 h-4" />
                        <span>Start Valve</span>
                      </button>
                      <button
                        onClick={() => deleteSchedule(schedule.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete schedule"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <div className="flex items-center space-x-1 text-emerald-700 font-medium text-xs">
                      <Check className="w-4 h-4" />
                      <span>Logged to Records</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
