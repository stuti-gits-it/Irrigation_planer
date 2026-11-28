import React, { useState } from 'react';
import { 
  Sprout, 
  Plus, 
  Calendar, 
  Sliders, 
  Trash2, 
  Check, 
  Sparkles,
  Info,
  Layers
} from 'lucide-react';
import { useIrrigation } from '../context/IrrigationContext';
import { Field, GrowthStage } from '../types';

interface FieldsViewProps {
  onOpenAddFieldModal: () => void;
  onSelectFieldForSchedule: (fieldId: string) => void;
  onOpenAdvisorForField: (field: Field) => void;
}

const GROWTH_STAGES: GrowthStage[] = [
  'Germination / Seedling',
  'Vegetative Growth',
  'Flowering / Pollination',
  'Fruit / Grain Sizing',
  'Ripening / Maturation',
  'Post-Harvest Dormancy',
];

export const FieldsView: React.FC<FieldsViewProps> = ({
  onOpenAddFieldModal,
  onSelectFieldForSchedule,
  onOpenAdvisorForField,
}) => {
  const { fields, updateField, updateFieldMoisture, deleteField } = useIrrigation();
  const [editingMoistureId, setEditingMoistureId] = useState<string | null>(null);
  const [tempMoisture, setTempMoisture] = useState<number>(50);

  const handleStartEditMoisture = (field: Field) => {
    setEditingMoistureId(field.id);
    setTempMoisture(field.currentMoisturePercent);
  };

  const handleSaveMoisture = (fieldId: string) => {
    updateFieldMoisture(fieldId, tempMoisture);
    setEditingMoistureId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white/85 backdrop-blur-md p-5 rounded-xl border border-white/60 shadow-sm">
        <div>
          <div className="flex items-center space-x-2">
            <Sprout className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">Fields & Crop Management</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure field parameters, crop phenological stages, soil capacity, and telemetry sensors.
          </p>
        </div>

        <button
          onClick={onOpenAddFieldModal}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow-2xs transition-colors self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Field Block</span>
        </button>
      </div>

      {/* Field Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {fields.map((field) => {
          const isLow = field.currentMoisturePercent < 55 && field.status !== 'Irrigating';
          const isCritical = field.currentMoisturePercent < 40 && field.status !== 'Irrigating';

          return (
            <div
              key={field.id}
              className="bg-white/85 backdrop-blur-md rounded-xl border border-white/60 p-5 shadow-sm hover:border-emerald-300 transition-all flex flex-col justify-between text-xs"
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-bold text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      {field.code}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      field.status === 'Irrigating' 
                        ? 'bg-blue-100 text-blue-800 animate-pulse'
                        : isCritical
                        ? 'bg-rose-100 text-rose-800'
                        : isLow
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {field.status}
                    </span>
                  </div>

                  <button
                    onClick={() => deleteField(field.id)}
                    className="text-slate-300 hover:text-rose-600 p-1 transition-colors"
                    title="Delete field"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Title & Zone */}
                <div className="mt-3">
                  <h3 className="font-bold text-base text-slate-900">{field.name}</h3>
                  <p className="text-slate-500 text-[11px]">{field.zone} • {field.areaAcres} Acres</p>
                </div>

                {/* Crop & Growth Stage Selector */}
                <div className="mt-3 bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Planted Crop:</span>
                    <strong className="text-slate-900 font-semibold">{field.cropName}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Variety:</span>
                    <span className="text-slate-700">{field.cropVariety}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                    <span className="text-slate-500 font-medium">Phenology Stage:</span>
                    <select
                      value={field.cropStage}
                      onChange={(e) => updateField(field.id, { cropStage: e.target.value as GrowthStage })}
                      className="text-[11px] font-medium bg-white border border-slate-300 rounded px-2 py-1 text-slate-800 focus:ring-1 focus:ring-emerald-500 max-w-[170px]"
                    >
                      {GROWTH_STAGES.map(stage => (
                        <option key={stage} value={stage}>{stage}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Irrigation Infrastructure Specs */}
                <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2 rounded bg-slate-50/70 border border-slate-100">
                    <span className="text-slate-400 block text-[10px]">Method</span>
                    <strong className="text-slate-800 truncate block">{field.irrigationMethod}</strong>
                  </div>
                  <div className="p-2 rounded bg-slate-50/70 border border-slate-100">
                    <span className="text-slate-400 block text-[10px]">Soil Profile</span>
                    <strong className="text-slate-800 truncate block">{field.soilType}</strong>
                  </div>
                  <div className="p-2 rounded bg-slate-50/70 border border-slate-100">
                    <span className="text-slate-400 block text-[10px]">Valve Code</span>
                    <strong className="text-slate-800 font-mono block">{field.valveId}</strong>
                  </div>
                  <div className="p-2 rounded bg-slate-50/70 border border-slate-100">
                    <span className="text-slate-400 block text-[10px]">Flow Rate</span>
                    <strong className="text-slate-800 block">{field.flowRateM3PerHour} m³/h</strong>
                  </div>
                </div>

                {/* Soil Moisture Interactive Probe Calibration */}
                <div className="mt-4 p-3 bg-white border border-slate-200 rounded-lg">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-slate-800 flex items-center space-x-1">
                      <Sliders className="w-3.5 h-3.5 text-slate-500" />
                      <span>Telemetry Moisture Probe</span>
                    </span>
                    {editingMoistureId === field.id ? (
                      <div className="flex items-center space-x-1.5">
                        <span className="font-bold text-slate-900 font-sans">{tempMoisture}%</span>
                        <button
                          onClick={() => handleSaveMoisture(field.id)}
                          className="p-1 bg-emerald-600 text-white rounded hover:bg-emerald-700"
                          title="Save sensor calibration"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleStartEditMoisture(field)}
                        className="font-bold text-slate-900 font-sans hover:text-emerald-700 underline text-xs"
                        title="Click to calibrate/update reading"
                      >
                        {field.currentMoisturePercent}% (Calibrate)
                      </button>
                    )}
                  </div>

                  {editingMoistureId === field.id ? (
                    <div className="py-1">
                      <input
                        type="range"
                        min="20"
                        max="95"
                        value={tempMoisture}
                        onChange={(e) => setTempMoisture(Number(e.target.value))}
                        className="w-full accent-emerald-600"
                      />
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Dry (20%)</span>
                        <span>Field Capacity (80%)</span>
                        <span>Saturated (95%)</span>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          field.currentMoisturePercent < 45 ? 'bg-rose-500' :
                          field.currentMoisturePercent < 60 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${field.currentMoisturePercent}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Card Actions */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center space-x-2">
                <button
                  onClick={() => onSelectFieldForSchedule(field.id)}
                  className="flex-1 py-2 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs flex items-center justify-center space-x-1.5 transition-colors shadow-2xs"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Schedule Water</span>
                </button>
                <button
                  onClick={() => onOpenAdvisorForField(field)}
                  className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                  title="Consult AI Agronomist on this crop"
                >
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
