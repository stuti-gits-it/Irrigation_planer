import React, { useState } from 'react';
import { X, CheckCircle2, TrendingUp, Zap, FileText } from 'lucide-react';
import { useIrrigation } from '../../context/IrrigationContext';
import { IrrigationSchedule, ExecutionQuality } from '../../types';

interface CompleteRunModalProps {
  isOpen: boolean;
  onClose: () => void;
  schedule: IrrigationSchedule | null;
}

export const CompleteRunModal: React.FC<CompleteRunModalProps> = ({
  isOpen,
  onClose,
  schedule,
}) => {
  const { completeIrrigationAndRecord, fields } = useIrrigation();

  if (!isOpen || !schedule) return null;

  const targetField = fields.find(f => f.id === schedule.fieldId);
  const currentMoisture = targetField?.currentMoisturePercent || 48;

  // Form states initialized with planned values
  const [actualDurationMinutes, setActualDurationMinutes] = useState<number>(schedule.durationMinutes);
  const [actualVolumeM3, setActualVolumeM3] = useState<number>(schedule.targetVolumeM3);
  const [moistureBeforePercent, setMoistureBeforePercent] = useState<number>(currentMoisture);
  const [moistureAfterPercent, setMoistureAfterPercent] = useState<number>(
    Math.min(92, currentMoisture + Math.round(schedule.targetDepthMm * 1.5))
  );
  const [energyKwh, setEnergyKwh] = useState<number>(Math.round(schedule.targetVolumeM3 * 0.22));
  const [executionQuality, setExecutionQuality] = useState<ExecutionQuality>('optimal');
  const [auditNotes, setAuditNotes] = useState<string>(
    'Valve cycle completed successfully. System pressure remained within nominal range; visual check confirmed even distribution.'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    completeIrrigationAndRecord(schedule.id, {
      actualDurationMinutes,
      actualVolumeM3,
      moistureBeforePercent,
      moistureAfterPercent,
      energyKwh,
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
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">Complete & Log Irrigation Cycle</h3>
              <p className="text-[11px] text-slate-500">Record actual runtime and water application into permanent audit ledger</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {/* Target Summary */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Field & Crop:</span>
              <strong className="text-slate-900">{schedule.fieldName} • {schedule.cropName}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Planned Targets:</span>
              <span className="text-slate-700">
                {schedule.durationMinutes} min • {schedule.targetVolumeM3} m³ ({schedule.targetDepthMm} mm)
              </span>
            </div>
          </div>

          {/* Actual Duration & Actual Volume */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Actual Run Duration (min)</label>
              <input
                type="number"
                min="1"
                max="1440"
                value={actualDurationMinutes}
                onChange={(e) => setActualDurationMinutes(Number(e.target.value))}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                {(actualDurationMinutes / 60).toFixed(1)} hours
              </span>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Actual Delivered Volume (m³)</label>
              <input
                type="number"
                min="1"
                step="5"
                value={actualVolumeM3}
                onChange={(e) => setActualVolumeM3(Number(e.target.value))}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Target was {schedule.targetVolumeM3} m³
              </span>
            </div>
          </div>

          {/* Soil Moisture Delta */}
          <div className="grid grid-cols-2 gap-3 p-3 bg-blue-50/50 rounded-xl border border-blue-100">
            <div>
              <label className="block text-blue-900 font-semibold mb-1">Soil Moisture Before (%)</label>
              <input
                type="number"
                min="10"
                max="90"
                value={moistureBeforePercent}
                onChange={(e) => setMoistureBeforePercent(Number(e.target.value))}
                required
                className="w-full px-3 py-2 border border-blue-200 rounded-lg bg-white text-slate-800 font-medium"
              />
            </div>

            <div>
              <label className="block text-blue-900 font-semibold mb-1">Soil Moisture After (%)</label>
              <input
                type="number"
                min="10"
                max="100"
                value={moistureAfterPercent}
                onChange={(e) => setMoistureAfterPercent(Number(e.target.value))}
                required
                className="w-full px-3 py-2 border border-blue-200 rounded-lg bg-white text-slate-800 font-medium font-bold text-emerald-800"
              />
            </div>
            <div className="col-span-2 text-[10px] text-blue-700 flex items-center space-x-1">
              <TrendingUp className="w-3 h-3" />
              <span>Net saturation uplift: +{moistureAfterPercent - moistureBeforePercent}%</span>
            </div>
          </div>

          {/* Energy & Execution Quality */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Power / Pump Usage (kWh)</label>
              <input
                type="number"
                min="0"
                step="1"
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

          {/* Audit Notes */}
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Admin Process Record Notes</label>
            <textarea
              rows={2}
              value={auditNotes}
              onChange={(e) => setAuditNotes(e.target.value)}
              placeholder="Record any valve deviations, pressure drop observations, or emitter maintenance..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Actions */}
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
              Commit to Process Ledger
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
