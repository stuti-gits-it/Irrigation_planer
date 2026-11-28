import React, { useState } from 'react';
import { X, FileSpreadsheet, Droplets } from 'lucide-react';
import { useIrrigation } from '../../context/IrrigationContext';
import { ExecutionQuality } from '../../types';

interface ManualRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ManualRecordModal: React.FC<ManualRecordModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { fields, addManualRecord, adminProfile } = useIrrigation();

  const [fieldId, setFieldId] = useState<string>(fields[0]?.id || '');
  const [executedDate, setExecutedDate] = useState<string>('2026-09-21');
  const [startTime, setStartTime] = useState<string>('06:00');
  const [endTime, setEndTime] = useState<string>('10:30');
  const [actualDurationMinutes, setActualDurationMinutes] = useState<number>(270);
  const [actualVolumeM3, setActualVolumeM3] = useState<number>(600);
  const [waterDepthMm, setWaterDepthMm] = useState<number>(14);
  const [moistureBeforePercent, setMoistureBeforePercent] = useState<number>(45);
  const [moistureAfterPercent, setMoistureAfterPercent] = useState<number>(75);
  const [energyKwh, setEnergyKwh] = useState<number>(130);
  const [executionQuality, setExecutionQuality] = useState<ExecutionQuality>('optimal');
  const [auditNotes, setAuditNotes] = useState<string>('Manual log entry: irrigation cycle verified by soil moisture probe telemetry.');

  if (!isOpen) return null;

  const selectedField = fields.find(f => f.id === fieldId) || fields[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    addManualRecord({
      fieldId: selectedField.id,
      fieldName: selectedField.name,
      cropName: selectedField.cropName,
      executedDate,
      startTime,
      endTime,
      actualDurationMinutes,
      scheduledDurationMinutes: actualDurationMinutes,
      actualVolumeM3,
      targetVolumeM3: actualVolumeM3,
      waterDepthMm,
      flowRateAvgM3H: actualDurationMinutes > 0 ? +((actualVolumeM3 / (actualDurationMinutes / 60)).toFixed(1)) : 100,
      moistureBeforePercent,
      moistureAfterPercent,
      energyKwh,
      operatorAdmin: adminProfile.name,
      valveStatusOk: true,
      executionQuality,
      auditNotes,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 text-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">Log Completed Irrigation Record</h3>
              <p className="text-[11px] text-slate-500">Manual entry for past, ad-hoc, or emergency irrigation runs</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {/* Field Selection */}
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Field & Crop</label>
            <select
              value={fieldId}
              onChange={(e) => setFieldId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
            >
              {fields.map(f => (
                <option key={f.id} value={f.id}>
                  {f.code}: {f.name} ({f.cropName})
                </option>
              ))}
            </select>
          </div>

          {/* Date and Times */}
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Date</label>
              <input
                type="date"
                value={executedDate}
                onChange={(e) => setExecutedDate(e.target.value)}
                required
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Start Time</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">End Time</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>
          </div>

          {/* Volume, Depth & Duration */}
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Volume (m³)</label>
              <input
                type="number"
                min="1"
                value={actualVolumeM3}
                onChange={(e) => setActualVolumeM3(Number(e.target.value))}
                required
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Depth (mm)</label>
              <input
                type="number"
                min="1"
                value={waterDepthMm}
                onChange={(e) => setWaterDepthMm(Number(e.target.value))}
                required
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Duration (min)</label>
              <input
                type="number"
                min="1"
                value={actualDurationMinutes}
                onChange={(e) => setActualDurationMinutes(Number(e.target.value))}
                required
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>
          </div>

          {/* Moisture Delta */}
          <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Soil Moisture Before (%)</label>
              <input
                type="number"
                min="10"
                max="90"
                value={moistureBeforePercent}
                onChange={(e) => setMoistureBeforePercent(Number(e.target.value))}
                required
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-800 font-medium"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Soil Moisture After (%)</label>
              <input
                type="number"
                min="10"
                max="100"
                value={moistureAfterPercent}
                onChange={(e) => setMoistureAfterPercent(Number(e.target.value))}
                required
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-800 font-medium"
              />
            </div>
          </div>

          {/* Energy & Quality */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Power Used (kWh)</label>
              <input
                type="number"
                min="0"
                value={energyKwh}
                onChange={(e) => setEnergyKwh(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Execution Quality</label>
              <select
                value={executionQuality}
                onChange={(e) => setExecutionQuality(e.target.value as ExecutionQuality)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium capitalize"
              >
                <option value="optimal">Optimal</option>
                <option value="under_watered">Under-watered</option>
                <option value="over_watered">Over-watered</option>
                <option value="rain_interrupted">Rain-interrupted</option>
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Audit Log Notes & Operator Sign-off</label>
            <textarea
              rows={2}
              value={auditNotes}
              onChange={(e) => setAuditNotes(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold shadow-2xs"
            >
              Commit Log Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
