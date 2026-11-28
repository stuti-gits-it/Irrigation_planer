import React, { useState, useEffect } from 'react';
import { X, Calendar, Droplets, Clock, AlertTriangle } from 'lucide-react';
import { useIrrigation } from '../../context/IrrigationContext';
import { IrrigationMethod } from '../../types';

interface NewScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefill?: {
    fieldId?: string;
    fieldName?: string;
    cropName?: string;
    durationMinutes?: number;
    targetVolumeM3?: number;
    targetDepthMm?: number;
    irrigationMethod?: IrrigationMethod;
    notes?: string;
    scheduledStartTime?: string;
  };
}

export const NewScheduleModal: React.FC<NewScheduleModalProps> = ({
  isOpen,
  onClose,
  prefill,
}) => {
  const { fields, addSchedule, adminProfile } = useIrrigation();

  const [fieldId, setFieldId] = useState<string>(fields[0]?.id || '');
  const [scheduledDate, setScheduledDate] = useState<string>('2026-09-22');
  const [scheduledStartTime, setScheduledStartTime] = useState<string>('05:00');
  const [durationMinutes, setDurationMinutes] = useState<number>(240); // 4h
  const [targetDepthMm, setTargetDepthMm] = useState<number>(15);
  const [priority, setPriority] = useState<'High' | 'Normal' | 'Low'>('Normal');
  const [notes, setNotes] = useState<string>('');

  // Selected field details
  const selectedField = fields.find(f => f.id === fieldId) || fields[0];

  useEffect(() => {
    if (prefill) {
      if (prefill.fieldId) setFieldId(prefill.fieldId);
      if (prefill.durationMinutes) setDurationMinutes(prefill.durationMinutes);
      if (prefill.targetDepthMm) setTargetDepthMm(prefill.targetDepthMm);
      if (prefill.notes) setNotes(prefill.notes);
      if (prefill.scheduledStartTime) setScheduledStartTime(prefill.scheduledStartTime);
    }
  }, [prefill, isOpen]);

  if (!isOpen || !selectedField) return null;

  // Calculate target volume in m³: (depthMm * areaAcres * 4046.86) / 1000
  const calculatedVolumeM3 = Math.round(
    (targetDepthMm * selectedField.areaAcres * 4046.86) / 1000
  );

  // Calculate end time
  const [startH, startM] = scheduledStartTime.split(':').map(Number);
  const totalStartMinutes = startH * 60 + (startM || 0);
  const totalEndMinutes = (totalStartMinutes + durationMinutes) % (24 * 60);
  const endH = String(Math.floor(totalEndMinutes / 60)).padStart(2, '0');
  const endM = String(totalEndMinutes % 60).padStart(2, '0');
  const scheduledEndTime = `${endH}:${endM}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    addSchedule({
      fieldId: selectedField.id,
      fieldName: selectedField.name,
      cropName: selectedField.cropName,
      scheduledDate,
      scheduledStartTime,
      scheduledEndTime,
      durationMinutes,
      targetVolumeM3: calculatedVolumeM3,
      targetDepthMm,
      irrigationMethod: selectedField.irrigationMethod,
      status: 'scheduled',
      priority,
      createdBy: adminProfile.name,
      notes: notes || `Scheduled irrigation cycle for ${selectedField.cropName} (${selectedField.cropStage}).`,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 text-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900">Create Irrigation Schedule</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {/* Field Selection */}
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Target Field & Crop</label>
            <select
              value={fieldId}
              onChange={(e) => setFieldId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
            >
              {fields.map(f => (
                <option key={f.id} value={f.id}>
                  {f.code}: {f.name} — {f.cropName} ({f.currentMoisturePercent}% moisture, {f.areaAcres} ac)
                </option>
              ))}
            </select>
            <div className="flex justify-between text-[11px] text-slate-500 mt-1">
              <span>Method: {selectedField.irrigationMethod}</span>
              <span>Soil: {selectedField.soilType}</span>
            </div>
          </div>

          {/* Date & Start Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Scheduled Date</label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Start Time (24h)</label>
              <input
                type="time"
                value={scheduledStartTime}
                onChange={(e) => setScheduledStartTime(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>
          </div>

          {/* Duration and Depth */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Duration (Minutes)</label>
              <input
                type="number"
                min="30"
                max="1440"
                step="15"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Ends at ~{scheduledEndTime} ({(durationMinutes / 60).toFixed(1)} hours)
              </span>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Target Depth (mm)</label>
              <input
                type="number"
                min="2"
                max="80"
                step="1"
                value={targetDepthMm}
                onChange={(e) => setTargetDepthMm(Number(e.target.value))}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Gross water depth target
              </span>
            </div>
          </div>

          {/* Calculated Output Box */}
          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Droplets className="w-5 h-5 text-emerald-600" />
              <div>
                <span className="text-[11px] text-emerald-800 block font-semibold">Calculated Water Volume</span>
                <span className="text-[10px] text-emerald-700">Based on {selectedField.areaAcres} acres</span>
              </div>
            </div>
            <span className="text-lg font-bold text-emerald-900 font-sans">
              {calculatedVolumeM3.toLocaleString()} m³
            </span>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Dispatch Priority</label>
            <div className="flex space-x-2">
              {(['Normal', 'High', 'Low'] as const).map(p => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setPriority(p)}
                  className={`flex-1 py-1.5 rounded-lg border text-xs font-semibold ${
                    priority === p
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Admin / Operator Instructions</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Check secondary filter flush before opening main lateral..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Submit */}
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
              Confirm & Dispatch Schedule
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
