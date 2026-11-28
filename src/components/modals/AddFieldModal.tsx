import React, { useState } from 'react';
import { X, Sprout } from 'lucide-react';
import { useIrrigation } from '../../context/IrrigationContext';
import { SoilType, IrrigationMethod, GrowthStage } from '../../types';

interface AddFieldModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddFieldModal: React.FC<AddFieldModalProps> = ({ isOpen, onClose }) => {
  const { addField, fields } = useIrrigation();

  const nextCodeNum = fields.length + 1;
  const [code, setCode] = useState<string>(`FLD-G${nextCodeNum}`);
  const [name, setName] = useState<string>('');
  const [zone, setZone] = useState<string>('Zone Central - Sector 5');
  const [areaAcres, setAreaAcres] = useState<number>(30);
  const [cropName, setCropName] = useState<string>('Sweet Corn');
  const [cropVariety, setCropVariety] = useState<string>('Golden Pride F1');
  const [cropStage, setCropStage] = useState<GrowthStage>('Vegetative Growth');
  const [soilType, setSoilType] = useState<SoilType>('Loam');
  const [irrigationMethod, setIrrigationMethod] = useState<IrrigationMethod>('Drip / Micro-irrigation');
  const [currentMoisturePercent, setCurrentMoisturePercent] = useState<number>(65);
  const [targetMoisturePercent, setTargetMoisturePercent] = useState<number>(75);
  const [flowRateM3PerHour, setFlowRateM3PerHour] = useState<number>(120);
  const [valveId, setValveId] = useState<string>(`VLV-G${nextCodeNum}-01`);
  const [pumpStation, setPumpStation] = useState<string>('Main Reservoir Pump (50 HP)');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    addField({
      code,
      name: name || `Field Block ${code}`,
      zone,
      areaAcres,
      cropId: `crop-custom-${Date.now()}`,
      cropName,
      cropVariety,
      cropStage,
      soilType,
      irrigationMethod,
      currentMoisturePercent,
      targetMoisturePercent,
      flowRateM3PerHour,
      valveId,
      pumpStation,
      status: currentMoisturePercent < 50 ? 'Moisture Deficit' : 'Optimal',
      lastIrrigatedDate: '2026-09-20',
      lastIrrigatedVolumeM3: 0,
      gridX: fields.length % 3,
      gridY: Math.floor(fields.length / 3),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 text-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <Sprout className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900">Add New Agricultural Field Block</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Field Code</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Field Name / Label</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. East Highland Plateau"
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Planted Crop</label>
              <input
                type="text"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Crop Variety</label>
              <input
                type="text"
                value={cropVariety}
                onChange={(e) => setCropVariety(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Phenological Growth Stage</label>
              <select
                value={cropStage}
                onChange={(e) => setCropStage(e.target.value as GrowthStage)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              >
                <option value="Germination / Seedling">Germination / Seedling</option>
                <option value="Vegetative Growth">Vegetative Growth</option>
                <option value="Flowering / Pollination">Flowering / Pollination</option>
                <option value="Fruit / Grain Sizing">Fruit / Grain Sizing</option>
                <option value="Ripening / Maturation">Ripening / Maturation</option>
                <option value="Post-Harvest Dormancy">Post-Harvest Dormancy</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Area (Acres)</label>
              <input
                type="number"
                min="1"
                max="500"
                value={areaAcres}
                onChange={(e) => setAreaAcres(Number(e.target.value))}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Soil Type</label>
              <select
                value={soilType}
                onChange={(e) => setSoilType(e.target.value as SoilType)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              >
                <option value="Sandy Loam">Sandy Loam</option>
                <option value="Loam">Loam</option>
                <option value="Silt Loam">Silt Loam</option>
                <option value="Clay Loam">Clay Loam</option>
                <option value="Clay">Clay</option>
                <option value="Sandy">Sandy</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Irrigation Method</label>
              <select
                value={irrigationMethod}
                onChange={(e) => setIrrigationMethod(e.target.value as IrrigationMethod)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              >
                <option value="Drip / Micro-irrigation">Drip / Micro-irrigation</option>
                <option value="Center Pivot">Center Pivot</option>
                <option value="Overhead Sprinkler">Overhead Sprinkler</option>
                <option value="Subsurface Drip">Subsurface Drip</option>
                <option value="Furrow / Flood">Furrow / Flood</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Current Moisture %</label>
              <input
                type="number"
                min="10"
                max="95"
                value={currentMoisturePercent}
                onChange={(e) => setCurrentMoisturePercent(Number(e.target.value))}
                required
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Target Moisture %</label>
              <input
                type="number"
                min="40"
                max="95"
                value={targetMoisturePercent}
                onChange={(e) => setTargetMoisturePercent(Number(e.target.value))}
                required
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Flow Rate (m³/h)</label>
              <input
                type="number"
                min="10"
                value={flowRateM3PerHour}
                onChange={(e) => setFlowRateM3PerHour(Number(e.target.value))}
                required
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>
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
              Register Field
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
