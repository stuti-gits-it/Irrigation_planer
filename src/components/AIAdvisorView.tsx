import React, { useState } from 'react';
import { 
  Sparkles, 
  Send, 
  Droplets, 
  Clock, 
  Calendar, 
  CheckCircle2, 
  AlertCircle, 
  Layers, 
  Cpu, 
  HelpCircle,
  ArrowRight
} from 'lucide-react';
import { useIrrigation } from '../context/IrrigationContext';
import { Field } from '../types';

interface AIAdvisorViewProps {
  initialFieldId?: string;
  onApplyToSchedule: (recommendation: {
    fieldId: string;
    fieldName: string;
    cropName: string;
    durationMinutes: number;
    targetVolumeM3: number;
    targetDepthMm: number;
    irrigationMethod: any;
    notes: string;
    scheduledStartTime: string;
  }) => void;
}

export const AIAdvisorView: React.FC<AIAdvisorViewProps> = ({
  initialFieldId,
  onApplyToSchedule,
}) => {
  const { fields, weather, adminProfile } = useIrrigation();
  const [selectedFieldId, setSelectedFieldId] = useState<string>(initialFieldId || fields[0]?.id || '');
  const [userQuestion, setUserQuestion] = useState<string>('Calculate optimal watering depth, duration, and time window based on current crop phenology and weather.');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [adviceResult, setAdviceResult] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedField = fields.find(f => f.id === selectedFieldId) || fields[0];

  const handleRequestAdvice = async () => {
    if (!selectedField) return;
    setIsLoading(true);
    setErrorMsg(null);

    const weatherSummary = `${weather[0]?.condition || 'Sunny'}, ${weather[0]?.tempHighC || 30}°C, ET0: ${weather[0]?.et0Mm || 5.5} mm/day, Rain chance: ${weather[0]?.rainMm > 0 ? `${weather[0].rainMm} mm` : '0 mm'}`;

    try {
      const response = await fetch('/api/gemini/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fieldName: selectedField.name,
          cropName: selectedField.cropName,
          cropStage: selectedField.cropStage,
          soilType: selectedField.soilType,
          irrigationMethod: selectedField.irrigationMethod,
          soilMoisture: selectedField.currentMoisturePercent,
          areaAcres: selectedField.areaAcres,
          weatherSummary,
          recentWaterMm: selectedField.lastIrrigatedVolumeM3 ? +(selectedField.lastIrrigatedVolumeM3 / (selectedField.areaAcres * 4.04)).toFixed(1) : 10,
          userPrompt: userQuestion,
        }),
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || 'Advisor calculation failed');
      }
      setAdviceResult(data);
    } catch (err: any) {
      console.error('Advisor error:', err);
      setErrorMsg(err.message || 'Failed to fetch recommendation');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    if (!adviceResult || !selectedField) return;

    const durationMinutes = Math.round((adviceResult.recommendedRunHours || 4) * 60);
    const targetVolumeM3 = adviceResult.waterVolumeM3 || Math.round((selectedField.areaAcres * 4046.86 * (adviceResult.waterVolumeMm || 15)) / 1000);
    const targetDepthMm = adviceResult.waterVolumeMm || 15;

    // Parse start time if suggested
    let startTime = '05:00';
    if (adviceResult.bestTiming && adviceResult.bestTiming.includes('04:00')) startTime = '04:00';
    if (adviceResult.bestTiming && adviceResult.bestTiming.includes('21:00')) startTime = '21:00';

    onApplyToSchedule({
      fieldId: selectedField.id,
      fieldName: selectedField.name,
      cropName: selectedField.cropName,
      durationMinutes,
      targetVolumeM3,
      targetDepthMm,
      irrigationMethod: selectedField.irrigationMethod,
      notes: `AI Agronomist Recommendation: ${adviceResult.recommendedAction || 'Cycle applied'}. ${adviceResult.analysis || ''}`,
      scheduledStartTime: startTime,
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white/85 backdrop-blur-md p-5 rounded-xl border border-white/60 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">AI Agronomic Irrigation Advisor</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Powered by Gemini agronomy models and FAO-56 Penman-Monteith crop water balance calculations.
          </p>
        </div>
        <div className="flex items-center space-x-2 text-xs text-slate-600 bg-white/70 px-3 py-1.5 rounded-lg border border-white/60">
          <Cpu className="w-4 h-4 text-emerald-600" />
          <span>Model: <strong>gemini-3.8-flash</strong> (Full-Stack Server Proxy)</span>
        </div>
      </div>

      {/* Input Configuration Card */}
      <div className="bg-white/85 backdrop-blur-md p-5 rounded-xl border border-white/60 shadow-sm space-y-4">
        <h3 className="font-bold text-sm text-slate-900">Select Field for Agronomic Water Analysis</h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-slate-600 font-semibold mb-1">Target Field Block</label>
            <select
              value={selectedFieldId}
              onChange={(e) => {
                setSelectedFieldId(e.target.value);
                setAdviceResult(null);
              }}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
            >
              {fields.map(f => (
                <option key={f.id} value={f.id}>
                  {f.code}: {f.name} ({f.cropName} - {f.currentMoisturePercent}%)
                </option>
              ))}
            </select>
          </div>

          {selectedField && (
            <>
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <span className="text-slate-400 block text-[10px]">Crop & Stage</span>
                <strong className="text-slate-800 text-xs block">{selectedField.cropName}</strong>
                <span className="text-[11px] text-slate-500">{selectedField.cropStage}</span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <span className="text-slate-400 block text-[10px]">Soil & Current Moisture</span>
                <strong className="text-slate-800 text-xs block">{selectedField.soilType}</strong>
                <span className={`text-[11px] font-semibold ${selectedField.currentMoisturePercent < 50 ? 'text-amber-700' : 'text-emerald-700'}`}>
                  {selectedField.currentMoisturePercent}% (Target: {selectedField.targetMoisturePercent}%)
                </span>
              </div>
            </>
          )}
        </div>

        <div>
          <label className="block text-slate-600 font-semibold mb-1 text-xs">Specific Guidance / Operational Query</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={userQuestion}
              onChange={(e) => setUserQuestion(e.target.value)}
              placeholder="e.g., Should I irrigate before tomorrow's heatwave? What is the optimal run duration?"
              className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            <button
              onClick={handleRequestAdvice}
              disabled={isLoading}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white rounded-lg font-semibold text-xs flex items-center space-x-1.5 shadow-2xs transition-colors shrink-0"
            >
              {isLoading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Computing Water Balance...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Run Agronomic Analysis</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Preset quick queries */}
        <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
          <span className="text-slate-400">Quick queries:</span>
          {[
            'Optimize run duration to replenish soil root depth',
            'Evaluate weather forecast & evapotranspiration deficit',
            'Prevent fruit split during sizing stage',
            'Low evaporation night-cycle recommendation',
          ].map((preset) => (
            <button
              key={preset}
              onClick={() => setUserQuestion(preset)}
              className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Result Display */}
      {adviceResult && (
        <div className="bg-white p-5 rounded-xl border border-emerald-200 shadow-sm space-y-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <span className="p-1.5 bg-emerald-100 text-emerald-800 rounded-md">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <h4 className="font-bold text-sm text-slate-900">
                  {adviceResult.recommendedAction || 'Recommended Irrigation Action'}
                </h4>
                <span className="text-[11px] text-slate-400">
                  Source: {adviceResult.source} • FAO-56 Standard
                </span>
              </div>
            </div>

            <button
              onClick={handleApply}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs flex items-center space-x-1.5 shadow-2xs transition-colors self-start sm:self-auto"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Apply Directly to Scheduler</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-emerald-50/50 p-3.5 rounded-lg border border-emerald-100 text-slate-800 leading-relaxed">
            <strong className="text-emerald-950 block mb-1">Agronomic Status Analysis:</strong>
            {adviceResult.analysis}
          </div>

          {/* Metric cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
              <span className="text-slate-400 block text-[10px]">Recommended Depth</span>
              <strong className="text-base font-bold text-slate-900 font-sans">
                {adviceResult.waterVolumeMm || 18} mm
              </strong>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
              <span className="text-slate-400 block text-[10px]">Total Required Volume</span>
              <strong className="text-base font-bold text-slate-900 font-sans">
                {(adviceResult.waterVolumeM3 || 650).toLocaleString()} m³
              </strong>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
              <span className="text-slate-400 block text-[10px]">Recommended Duration</span>
              <strong className="text-base font-bold text-slate-900 font-sans">
                {adviceResult.recommendedRunHours || 4} Hours
              </strong>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
              <span className="text-slate-400 block text-[10px]">Optimal Timing Window</span>
              <strong className="text-xs font-bold text-slate-900 block truncate">
                {adviceResult.bestTiming || 'Pre-Dawn (04:00 - 08:00)'}
              </strong>
            </div>
          </div>

          {adviceResult.weatherImpact && (
            <div className="bg-sky-50/70 p-3 rounded-lg border border-sky-100 text-sky-900 text-xs">
              <strong>Weather Forecast Impact:</strong> {adviceResult.weatherImpact}
            </div>
          )}

          {adviceResult.agronomicNotes && adviceResult.agronomicNotes.length > 0 && (
            <div className="space-y-1 pt-2">
              <span className="font-semibold text-slate-800">Operational Directives:</span>
              <ul className="list-disc list-inside space-y-1 text-slate-600 text-[11px]">
                {adviceResult.agronomicNotes.map((note: string, idx: number) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
