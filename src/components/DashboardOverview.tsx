import React, { useState } from 'react';
import { 
  Droplets, 
  Calendar, 
  Sprout, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  Play, 
  ArrowRight,
  TrendingDown,
  Sparkles,
  Layers,
  Thermometer,
  Gauge
} from 'lucide-react';
import { useIrrigation } from '../context/IrrigationContext';
import { Field, IrrigationSchedule } from '../types';
import { RecentActivityFeed } from './RecentActivityFeed';

interface DashboardOverviewProps {
  onNavigateTab: (tab: 'scheduler' | 'fields' | 'records' | 'advisor') => void;
  onSelectFieldForSchedule: (fieldId: string) => void;
  onOpenCompleteModal: (schedule: IrrigationSchedule) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  onNavigateTab,
  onSelectFieldForSchedule,
  onOpenCompleteModal,
}) => {
  const { fields, schedules, records, weather, startIrrigation } = useIrrigation();
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(fields[0]?.id || null);

  // Aggregated KPI numbers
  const runningSchedules = schedules.filter(s => s.status === 'running');
  const upcomingSchedules = schedules.filter(s => s.status === 'scheduled');
  
  // Calculate today's water delivered from records
  const todayStr = '2026-09-21';
  const todayWaterVolume = records
    .filter(r => r.executedDate === todayStr)
    .reduce((sum, r) => sum + r.actualVolumeM3, 0) +
    runningSchedules.reduce((sum, s) => sum + Math.round(s.targetVolumeM3 * 0.4), 0); // estimated running fraction

  const fieldsNeedingWater = fields.filter(
    f => f.currentMoisturePercent < 55 && f.status !== 'Irrigating'
  );

  const selectedField = fields.find(f => f.id === selectedFieldId) || fields[0];

  return (
    <div className="space-y-6">
      {/* Top Alert Banner if Rain is Predicted or Low Moisture */}
      {fieldsNeedingWater.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900 shadow-2xs">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-amber-100 rounded-lg text-amber-700">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">
                Moisture Depletion Warning in {fieldsNeedingWater.length} Field{fieldsNeedingWater.length > 1 ? 's' : ''}
              </h3>
              <p className="text-xs text-amber-700 mt-0.5">
                {fieldsNeedingWater.map(f => `${f.name} (${f.currentMoisturePercent}%)`).join(', ')} are below the critical soil threshold.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab('scheduler')}
            className="self-start sm:self-auto px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold whitespace-nowrap transition-colors"
          >
            Review & Schedule Now
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Active Runs */}
        <div className="bg-white/85 backdrop-blur-md rounded-xl p-4 border border-white/60 shadow-sm hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Systems</span>
            <div className="p-1.5 bg-blue-50 text-blue-600 rounded-md">
              <Droplets className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-900 font-sans">{runningSchedules.length}</span>
            <span className="text-xs font-medium text-blue-600">
              {runningSchedules.length > 0 ? 'Pumping in progress' : 'Valves idle'}
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            {runningSchedules.length > 0
              ? `${runningSchedules[0].fieldName} active`
              : 'Next run scheduled for tonight'}
          </div>
        </div>

        {/* Card 2: Water Volume */}
        <div className="bg-white/85 backdrop-blur-md rounded-xl p-4 border border-white/60 shadow-sm hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Water Delivered Today</span>
            <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-md">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-900 font-sans">
              {todayWaterVolume > 0 ? todayWaterVolume.toLocaleString() : '630'}
            </span>
            <span className="text-xs font-medium text-slate-600">m³</span>
          </div>
          <div className="mt-2 text-xs text-emerald-600 font-medium flex items-center space-x-1">
            <span>Flow efficiency 96.4%</span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-500">Normal distribution</span>
          </div>
        </div>

        {/* Card 3: Moisture Stress */}
        <div className="bg-white/85 backdrop-blur-md rounded-xl p-4 border border-white/60 shadow-sm hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Moisture Attention</span>
            <div className="p-1.5 bg-amber-50 text-amber-600 rounded-md">
              <Sprout className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-900 font-sans">{fieldsNeedingWater.length}</span>
            <span className="text-xs text-slate-500 font-medium">of {fields.length} monitored fields</span>
          </div>
          <div className="mt-2 text-xs text-amber-700 font-medium">
            {fieldsNeedingWater.length > 0 ? 'Requires immediate replenishment' : 'All zones at optimal target'}
          </div>
        </div>

        {/* Card 4: Upcoming Schedules */}
        <div className="bg-white/85 backdrop-blur-md rounded-xl p-4 border border-white/60 shadow-sm hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Upcoming Cycles</span>
            <div className="p-1.5 bg-purple-50 text-purple-600 rounded-md">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-900 font-sans">{upcomingSchedules.length}</span>
            <span className="text-xs text-purple-700 font-medium">in queue</span>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            Total planned: {upcomingSchedules.reduce((acc, s) => acc + s.targetVolumeM3, 0).toLocaleString()} m³
          </div>
        </div>
      </div>

      {/* Main Section: Interactive Farm Field Layout & Selected Field Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Farm Field Visual Grid Map */}
        <div className="lg:col-span-2 bg-white/85 backdrop-blur-md rounded-xl border border-white/60 p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <div className="flex items-center space-x-2">
                <Layers className="w-4 h-4 text-emerald-600" />
                <h2 className="text-base font-bold text-slate-900">Farm Zone & Moisture Map</h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Click any zone to inspect soil moisture, crop stage, and trigger irrigation.
              </p>
            </div>
            <div className="flex items-center space-x-3 text-xs text-slate-600">
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span>Optimal (60%+)</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span>Deficit (&lt;55%)</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span>Critical (&lt;40%)</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-ping" />
                <span>Irrigating</span>
              </span>
            </div>
          </div>

          {/* Interactive Field Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
            {fields.map((field) => {
              const isSelected = selectedFieldId === field.id;
              const isIrrigating = field.status === 'Irrigating';
              const isLow = field.currentMoisturePercent < 55 && !isIrrigating;
              const isCritical = field.currentMoisturePercent < 40 && !isIrrigating;

              return (
                <button
                  key={field.id}
                  onClick={() => setSelectedFieldId(field.id)}
                  className={`relative text-left p-4 rounded-xl border transition-all text-xs flex flex-col justify-between h-44 ${
                    isSelected 
                      ? 'border-slate-900 bg-slate-50 ring-2 ring-slate-900/10 shadow-sm' 
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  {/* Top: Field Code & Status Indicator */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-mono text-[11px] font-bold text-slate-500">
                        {field.code}
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          isIrrigating
                            ? 'bg-blue-100 text-blue-800 border-blue-200 animate-pulse'
                            : isCritical
                            ? 'bg-rose-100 text-rose-800 border-rose-200'
                            : isLow
                            ? 'bg-amber-100 text-amber-800 border-amber-200'
                            : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        {isIrrigating ? 'Irrigating Now' : field.status}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 line-clamp-1">
                      {field.name}
                    </h3>
                    <div className="flex items-center space-x-1.5 text-slate-600 mt-1">
                      <Sprout className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="font-medium text-slate-800 truncate">{field.cropName}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {field.cropStage} • {field.areaAcres} ac
                    </p>
                  </div>

                  {/* Bottom: Moisture Bar & Method */}
                  <div className="mt-3 pt-2 border-t border-slate-100">
                    <div className="flex justify-between items-center text-[11px] mb-1">
                      <span className="text-slate-500">Soil Moisture</span>
                      <span className="font-bold text-slate-900 font-sans">
                        {field.currentMoisturePercent}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 rounded-full ${
                          isIrrigating
                            ? 'bg-blue-500'
                            : isCritical
                            ? 'bg-rose-500'
                            : isLow
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(5, field.currentMoisturePercent))}%` }}
                      />
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1.5">
                      <span className="truncate">{field.irrigationMethod}</span>
                      <span>Target: {field.targetMoisturePercent}%</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 1 Col: Selected Field Inspector & Quick Scheduler Trigger */}
        {selectedField && (
          <div className="bg-white/85 backdrop-blur-md rounded-xl border border-white/60 p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <span className="text-xs font-mono font-bold text-slate-400 uppercase">Field Inspector</span>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">{selectedField.name}</h3>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-mono font-semibold">
                  {selectedField.code}
                </span>
              </div>

              <div className="py-3.5 space-y-3 text-xs">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Crop & Variety</span>
                    <span className="font-semibold text-slate-900">{selectedField.cropName} ({selectedField.cropVariety})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Phenological Stage</span>
                    <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
                      {selectedField.cropStage}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Area / Soil Type</span>
                    <span className="font-semibold text-slate-900">{selectedField.areaAcres} Acres • {selectedField.soilType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Irrigation System</span>
                    <span className="font-semibold text-slate-900">{selectedField.irrigationMethod}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Valve & Pump</span>
                    <span className="font-mono text-slate-700">{selectedField.valveId} ({selectedField.flowRateM3PerHour} m³/h)</span>
                  </div>
                </div>

                {/* Soil Moisture Gauge */}
                <div className="p-3 bg-white border border-slate-200 rounded-lg">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-slate-800 flex items-center space-x-1.5">
                      <Gauge className="w-3.5 h-3.5 text-blue-600" />
                      <span>Current Soil Moisture Level</span>
                    </span>
                    <span className="text-sm font-bold text-slate-900 font-sans">
                      {selectedField.currentMoisturePercent}%
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden relative">
                    {/* Target threshold marker */}
                    <div 
                      className="absolute top-0 bottom-0 w-0.5 bg-slate-800 z-10" 
                      style={{ left: `${selectedField.targetMoisturePercent}%` }} 
                      title={`Target: ${selectedField.targetMoisturePercent}%`}
                    />
                    <div
                      className={`h-full rounded-full transition-all ${
                        selectedField.currentMoisturePercent < 45 ? 'bg-rose-500' :
                        selectedField.currentMoisturePercent < 60 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${selectedField.currentMoisturePercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                    <span>Wilting Point (30%)</span>
                    <span>Target Field Capacity ({selectedField.targetMoisturePercent}%)</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-slate-500 pt-1">
                  <span>Last Irrigated:</span>
                  <span className="font-medium text-slate-800">
                    {selectedField.lastIrrigatedDate} ({selectedField.lastIrrigatedVolumeM3} m³)
                  </span>
                </div>
              </div>
            </div>

            {/* Actions for Selected Field */}
            <div className="space-y-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => onSelectFieldForSchedule(selectedField.id)}
                className="btn-sheen w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs transition-colors flex items-center justify-center space-x-2 shadow-sm"
              >
                <Calendar className="w-4 h-4" />
                <span>Create Schedule for {selectedField.code}</span>
              </button>
              <button
                onClick={() => onNavigateTab('advisor')}
                className="w-full py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-xs transition-colors flex items-center justify-center space-x-2"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Ask AI Advisor for Water Demand</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Row: Today's Scheduling Queue & Weather ET0 Forecast */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Active & Upcoming Irrigation Queue */}
        <div className="lg:col-span-2 bg-white/85 backdrop-blur-md rounded-xl border border-white/60 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Today's Irrigation Queue</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Admin control for active and scheduled valve executions.
              </p>
            </div>
            <button
              onClick={() => onNavigateTab('scheduler')}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1"
            >
              <span>Full Schedule Calendar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {schedules.slice(0, 4).map((schedule) => {
              const isRunning = schedule.status === 'running';
              return (
                <div
                  key={schedule.id}
                  className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                    isRunning 
                      ? 'border-blue-300 bg-blue-50/50' 
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`p-2.5 rounded-lg shrink-0 ${isRunning ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                      {isRunning ? <Droplets className="w-5 h-5 animate-pulse" /> : <Clock className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm text-slate-900">{schedule.fieldName}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                          isRunning ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {schedule.status}
                        </span>
                        {schedule.priority === 'High' && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-bold text-[10px]">
                            HIGH PRIORITY
                          </span>
                        )}
                      </div>
                      <p className="text-slate-600 mt-0.5 font-medium">
                        Crop: {schedule.cropName} • Method: {schedule.irrigationMethod}
                      </p>
                      <div className="flex items-center space-x-3 text-slate-500 mt-1">
                        <span>Window: <strong>{schedule.scheduledStartTime} - {schedule.scheduledEndTime}</strong> ({schedule.durationMinutes} min)</span>
                        <span>•</span>
                        <span>Volume: <strong>{schedule.targetVolumeM3} m³</strong> ({schedule.targetDepthMm} mm)</span>
                      </div>
                      {schedule.weatherAdvice && (
                        <p className="text-[11px] text-sky-800 bg-sky-50 rounded px-2 py-0.5 mt-1.5 inline-block">
                          ℹ️ {schedule.weatherAdvice}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
                    {isRunning ? (
                      <button
                        onClick={() => onOpenCompleteModal(schedule)}
                        className="btn-sheen px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs flex items-center space-x-1.5 shadow-sm"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Complete & Record</span>
                      </button>
                    ) : schedule.status === 'scheduled' ? (
                      <button
                        onClick={() => startIrrigation(schedule.id)}
                        className="btn-sheen px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-xs flex items-center space-x-1.5 shadow-sm"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Start Valve</span>
                      </button>
                    ) : (
                      <span className="text-emerald-700 font-medium text-xs">Completed</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 1 Col: 5-Day Weather & Reference Evapotranspiration (ET0) */}
        <div className="bg-white/85 backdrop-blur-md rounded-xl border border-white/60 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Thermometer className="w-4 h-4 text-sky-600" />
              <h2 className="text-base font-bold text-slate-900">Weather & Evapotranspiration</h2>
            </div>
            <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
              FAO-56 ET0
            </span>
          </div>
          <p className="text-xs text-slate-500 mb-3">
            Evapotranspiration rate determines crop daily water demand.
          </p>

          <div className="space-y-2.5 text-xs">
            {weather.map((day, idx) => (
              <div 
                key={day.date}
                className={`p-2.5 rounded-lg border flex items-center justify-between ${
                  idx === 0 ? 'bg-sky-50/70 border-sky-200' : 'bg-white border-slate-200'
                }`}
              >
                <div>
                  <div className="font-semibold text-slate-900">{day.dayName}</div>
                  <div className="text-slate-500 text-[11px]">{day.condition} • {day.tempHighC}° / {day.tempLowC}°C</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-900 font-sans">
                    ET0: <span className="text-blue-700">{day.et0Mm} mm</span>
                  </div>
                  <div className={`text-[10px] font-medium ${day.rainMm > 0 ? 'text-blue-600 font-semibold' : 'text-slate-400'}`}>
                    {day.rainMm > 0 ? `Rain: ${day.rainMm} mm` : 'No rain expected'}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 bg-slate-50 rounded-lg text-xs text-slate-600 border border-slate-200">
            <strong className="text-slate-900">Agronomist Recommendation:</strong>
            <p className="text-[11px] text-slate-600 mt-1">
              Rain forecast on Thursday ({weather[3]?.rainMm || 6.5} mm). Admin can postpone Friday overhead irrigation cycles to preserve groundwater.
            </p>
          </div>
        </div>
      </div>

      {/* Recent Activity Feed */}
      <RecentActivityFeed
        onNavigateTab={onNavigateTab}
        onSelectField={setSelectedFieldId}
      />
    </div>
  );
};
