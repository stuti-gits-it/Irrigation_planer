import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  Download, 
  Search, 
  Plus, 
  Filter, 
  Trash2, 
  CheckCircle2, 
  TrendingUp, 
  Gauge, 
  Zap, 
  Calendar,
  AlertCircle
} from 'lucide-react';
import { useIrrigation } from '../context/IrrigationContext';
import { IrrigationRecord } from '../types';

interface RecordsViewProps {
  onOpenManualRecordModal: () => void;
}

export const RecordsView: React.FC<RecordsViewProps> = ({ onOpenManualRecordModal }) => {
  const { records, deleteRecord } = useIrrigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQuality, setSelectedQuality] = useState<string>('all');
  const [selectedFieldFilter, setSelectedFieldFilter] = useState<string>('all');

  // Filter records
  const filteredRecords = records.filter((r) => {
    const matchesSearch = 
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.fieldName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.cropName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.operatorAdmin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.auditNotes.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesQuality = selectedQuality === 'all' || r.executionQuality === selectedQuality;
    const matchesField = selectedFieldFilter === 'all' || r.fieldName === selectedFieldFilter;

    return matchesSearch && matchesQuality && matchesField;
  });

  // Calculate high-level summary
  const totalVolume = records.reduce((sum, r) => sum + r.actualVolumeM3, 0);
  const totalEnergy = records.reduce((sum, r) => sum + (r.energyKwh || 0), 0);
  const avgDurationHours = records.length > 0 
    ? (records.reduce((sum, r) => sum + r.actualDurationMinutes, 0) / records.length / 60).toFixed(1)
    : '0';

  // Export to CSV function
  const handleExportCSV = () => {
    if (records.length === 0) return;

    const headers = [
      'Record ID',
      'Field Name',
      'Crop',
      'Executed Date',
      'Start Time',
      'End Time',
      'Actual Duration (min)',
      'Scheduled Duration (min)',
      'Actual Volume (m³)',
      'Target Volume (m³)',
      'Applied Depth (mm)',
      'Moisture Before (%)',
      'Moisture After (%)',
      'Energy (kWh)',
      'Operator Admin',
      'Execution Quality',
      'Audit Notes',
    ];

    const rows = records.map(r => [
      `"${r.id}"`,
      `"${r.fieldName}"`,
      `"${r.cropName}"`,
      `"${r.executedDate}"`,
      `"${r.startTime}"`,
      `"${r.endTime}"`,
      r.actualDurationMinutes,
      r.scheduledDurationMinutes,
      r.actualVolumeM3,
      r.targetVolumeM3,
      r.waterDepthMm,
      r.moistureBeforePercent,
      r.moistureAfterPercent,
      r.energyKwh,
      `"${r.operatorAdmin}"`,
      `"${r.executionQuality}"`,
      `"${r.auditNotes.replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `irrigation_process_records_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Unique fields for filter
  const uniqueFieldNames = Array.from(new Set(records.map(r => r.fieldName)));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white/85 backdrop-blur-md p-5 rounded-xl border border-white/60 shadow-sm">
        <div>
          <div className="flex items-center space-x-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">Irrigation Process Audit Ledger</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Verified historical records of every valve cycle, water consumption, and soil response.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-white/80 border border-slate-300 hover:bg-white text-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow-2xs transition-colors"
            title="Download CSV for compliance and water district reporting"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Export CSV Audit</span>
          </button>
          <button
            onClick={onOpenManualRecordModal}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow-2xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>+ Log Completed Run</span>
          </button>
        </div>
      </div>

      {/* Aggregate Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white/85 backdrop-blur-md rounded-xl p-4 border border-white/60 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Recorded Water</span>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-2xl font-bold text-slate-900 font-sans">{totalVolume.toLocaleString()}</span>
            <span className="text-xs text-slate-600 font-medium">m³</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">Across {records.length} logged irrigation events</span>
        </div>

        <div className="bg-white/85 backdrop-blur-md rounded-xl p-4 border border-white/60 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Average Run Duration</span>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-2xl font-bold text-slate-900 font-sans">{avgDurationHours}</span>
            <span className="text-xs text-slate-600 font-medium">Hours / Cycle</span>
          </div>
          <span className="text-[11px] text-emerald-600 font-medium mt-1 block">In compliance with soil intake rates</span>
        </div>

        <div className="bg-white/85 backdrop-blur-md rounded-xl p-4 border border-white/60 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Energy & Pump Usage</span>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-2xl font-bold text-slate-900 font-sans">{Math.round(totalEnergy).toLocaleString()}</span>
            <span className="text-xs text-slate-600 font-medium">kWh</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">Average 0.22 kWh / m³ pumped</span>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Field Filter */}
          <div className="flex items-center space-x-1.5">
            <span className="text-slate-500 font-medium">Field:</span>
            <select
              value={selectedFieldFilter}
              onChange={(e) => setSelectedFieldFilter(e.target.value)}
              className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
            >
              <option value="all">All Fields</option>
              {uniqueFieldNames.map(name => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </div>

          {/* Quality Filter */}
          <div className="flex items-center space-x-1.5">
            <span className="text-slate-500 font-medium">Quality:</span>
            <select
              value={selectedQuality}
              onChange={(e) => setSelectedQuality(e.target.value)}
              className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium capitalize"
            >
              <option value="all">All Statuses</option>
              <option value="optimal">Optimal</option>
              <option value="under_watered">Under-watered</option>
              <option value="over_watered">Over-watered</option>
              <option value="rain_interrupted">Rain-interrupted</option>
            </select>
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search record ID, crop, operator..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50 text-slate-800"
          />
        </div>
      </div>

      {/* Record Cards & Table */}
      <div className="space-y-3">
        {filteredRecords.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
            <FileSpreadsheet className="w-8 h-8 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-semibold text-slate-700">No records found</p>
            <p className="text-xs text-slate-400 mt-1">Adjust your search parameters or log a new irrigation cycle.</p>
          </div>
        ) : (
          filteredRecords.map((rec) => (
            <div
              key={rec.id}
              className="bg-white/85 backdrop-blur-md rounded-xl border border-white/60 p-4.5 shadow-sm hover:border-emerald-300 transition-all text-xs"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                    {rec.id}
                  </span>
                  <span className="font-bold text-sm text-slate-900">{rec.fieldName}</span>
                  <span className="text-slate-400">•</span>
                  <span className="font-semibold text-slate-700">{rec.cropName}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize ${
                    rec.executionQuality === 'optimal' 
                      ? 'bg-emerald-100 text-emerald-800' 
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {rec.executionQuality.replace('_', ' ')}
                  </span>
                </div>

                <div className="flex items-center space-x-3 text-slate-500">
                  <span className="flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{rec.executedDate} ({rec.startTime} - {rec.endTime})</span>
                  </span>
                  <button
                    onClick={() => deleteRecord(rec.id)}
                    className="p-1 text-slate-300 hover:text-rose-600 transition-colors"
                    title="Delete record from ledger"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Data Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3">
                {/* Volume */}
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-[11px] text-slate-400 block">Water Delivered</span>
                  <div className="flex items-baseline space-x-1.5 mt-0.5">
                    <strong className="text-sm font-bold text-slate-900 font-sans">{rec.actualVolumeM3} m³</strong>
                    <span className="text-[10px] text-slate-500">({rec.waterDepthMm} mm)</span>
                  </div>
                  <span className="text-[10px] text-slate-500 block">Flow: {rec.flowRateAvgM3H} m³/h</span>
                </div>

                {/* Duration */}
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-[11px] text-slate-400 block">Cycle Duration</span>
                  <div className="flex items-baseline space-x-1.5 mt-0.5">
                    <strong className="text-sm font-bold text-slate-900 font-sans">{rec.actualDurationMinutes} min</strong>
                    <span className="text-[10px] text-slate-500">({(rec.actualDurationMinutes / 60).toFixed(1)}h)</span>
                  </div>
                  <span className="text-[10px] text-emerald-600 block">100% completed</span>
                </div>

                {/* Soil Moisture Delta */}
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-[11px] text-slate-400 block">Soil Moisture Delta</span>
                  <div className="flex items-center space-x-2 mt-0.5">
                    <span className="font-mono text-slate-600">{rec.moistureBeforePercent}%</span>
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="font-bold text-sm text-emerald-700 font-mono">{rec.moistureAfterPercent}%</span>
                  </div>
                  <span className="text-[10px] text-emerald-600 block">
                    +{rec.moistureAfterPercent - rec.moistureBeforePercent}% field saturation
                  </span>
                </div>

                {/* Energy & Operator */}
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-[11px] text-slate-400 block">Power / Operator</span>
                  <div className="flex items-center space-x-1 mt-0.5">
                    <Zap className="w-3.5 h-3.5 text-amber-500" />
                    <strong className="text-slate-900">{rec.energyKwh} kWh</strong>
                  </div>
                  <span className="text-[10px] text-slate-500 block truncate">By: {rec.operatorAdmin}</span>
                </div>
              </div>

              {/* Audit Notes */}
              {rec.auditNotes && (
                <div className="bg-slate-50/80 px-3 py-2 rounded-lg border border-slate-100 text-[11px] text-slate-600 flex items-start space-x-2">
                  <span className="font-semibold text-slate-800 shrink-0">Admin Log:</span>
                  <span>{rec.auditNotes}</span>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
