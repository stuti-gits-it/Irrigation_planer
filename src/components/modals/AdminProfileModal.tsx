import React, { useState } from 'react';
import { X, UserCheck, ShieldCheck, RotateCcw, Building, Phone, Mail, MapPin } from 'lucide-react';
import { useIrrigation } from '../../context/IrrigationContext';

interface AdminProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminProfileModal: React.FC<AdminProfileModalProps> = ({ isOpen, onClose }) => {
  const { adminProfile, updateAdminProfile, resetToDefaults } = useIrrigation();

  const [name, setName] = useState(adminProfile.name);
  const [title, setTitle] = useState(adminProfile.title);
  const [email, setEmail] = useState(adminProfile.email);
  const [phone, setPhone] = useState(adminProfile.phone);
  const [farmName, setFarmName] = useState(adminProfile.farmName);
  const [location, setLocation] = useState(adminProfile.location);
  const [totalHectares, setTotalHectares] = useState(adminProfile.totalHectares);
  const [isSaved, setIsSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateAdminProfile({
      name,
      title,
      email,
      phone,
      farmName,
      location,
      totalHectares,
    });
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 600);
  };

  const handleReset = () => {
    if (window.confirm('Reset all fields, schedules, and process records back to initial realistic farm sample data?')) {
      resetToDefaults();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 text-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <UserCheck className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">Admin Irrigation Officer Profile</h3>
              <p className="text-[11px] text-slate-500">Responsible for field scheduling & process audit records</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 mt-4">
          <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-200/80 flex items-start space-x-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 block text-xs">Certified Irrigation Controller Access</span>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Authorized for direct valve telemetry dispatch, hydraulic balance verification, and regulatory compliance logging.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Administrator Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Operational Role Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Farm / Agribusiness Name</label>
              <input
                type="text"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Total Hectares Managed</label>
              <input
                type="number"
                value={totalHectares}
                onChange={(e) => setTotalHectares(Number(e.target.value))}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Official Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Operational Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Basin & Geographic Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
            />
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="text-slate-400 hover:text-rose-600 flex items-center space-x-1 text-xs self-start"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Sample Data</span>
            </button>

            <div className="flex items-center space-x-2 self-end">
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
                {isSaved ? 'Saved!' : 'Save Admin Profile'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
