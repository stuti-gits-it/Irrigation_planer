import React, { useState } from 'react';
import { 
  Droplets, 
  ShieldCheck, 
  Sprout, 
  Calendar, 
  FileSpreadsheet, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  Lock, 
  User, 
  KeyRound, 
  Building, 
  Eye, 
  EyeOff, 
  Zap,
  Check,
  Cpu,
  Layers,
  BarChart3,
  Clock,
  MessageSquare,
  PhoneCall
} from 'lucide-react';
import { useIrrigation, DEMO_USERS } from '../context/IrrigationContext';
import { UserRole } from '../types';

interface HomePageProps {
  onEnterConsole: () => void;
  onOpenContact?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onEnterConsole, onOpenContact }) => {
  const { 
    currentUser, 
    isAuthenticated, 
    login, 
    loginAsDemoUser, 
    register, 
    logout,
    fields,
    records,
    schedules 
  } = useIrrigation();

  const [authMode, setAuthMode] = useState<'demo' | 'signin' | 'register'>('demo');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole>('admin');
  const [name, setName] = useState('');
  const [farmName, setFarmName] = useState('Verdant Horizon Agro-Ventures');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!email || !email.includes('@')) {
      setAuthError('Please provide a valid administrative email address.');
      return;
    }
    if (!password || password.length < 4) {
      setAuthError('Password must be at least 4 characters.');
      return;
    }

    login(email, password, role);
    setAuthSuccess('Authentication successful! Entering system...');
    setTimeout(() => {
      onEnterConsole();
    }, 500);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!name.trim()) {
      setAuthError('Please enter your full name.');
      return;
    }
    if (!email || !email.includes('@')) {
      setAuthError('Please provide a valid email address.');
      return;
    }
    if (!password || password.length < 4) {
      setAuthError('Password must be at least 4 characters.');
      return;
    }

    register(name, email, role, farmName);
    setAuthSuccess('Account created and authenticated! Entering system...');
    setTimeout(() => {
      onEnterConsole();
    }, 500);
  };

  const handleDemoLogin = (userRole: UserRole) => {
    loginAsDemoUser(userRole);
    setAuthSuccess(`Logged in as ${DEMO_USERS[userRole].name} (${DEMO_USERS[userRole].roleTitle})`);
    setTimeout(() => {
      onEnterConsole();
    }, 400);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-900 relative">
      {/* Background Leaves with Droplets Wallpaper Layer */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none">
        <img 
          src="/leaves-droplets-bg.jpg" 
          alt="Leaves with fresh water droplets" 
          className="w-full h-full object-cover object-center"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-slate-950/20 backdrop-blur-[0.5px]" />
      </div>

      {/* Top Navigation Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-white/40 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* UPPER PART: Prominent Logo and Name (Uncluttered, high visibility) */}
          <div className="py-4 border-b border-slate-200/50 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-13 h-13 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white shadow-md ring-4 ring-emerald-50 flex-shrink-0">
                <Droplets className="w-7 h-7 sm:w-9 sm:h-9" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 font-sans">
                    Irrigation Planner
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100/90 text-emerald-800 border border-emerald-200 tracking-wide uppercase">
                    Agri-OS
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">
                  Field Scheduling & Compliance Audit Ledger System • Precision Agricultural Water Control
                </p>
              </div>
            </div>

            <div className="hidden lg:flex items-center space-x-2 text-xs text-slate-600 bg-white/70 px-3 py-1.5 rounded-full border border-white/60 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-semibold text-slate-700">Enterprise Edition Active</span>
            </div>
          </div>

          {/* LOWER PART: All action and navigation buttons placed below */}
          <div className="py-2.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {isAuthenticated && currentUser ? (
                <button
                  onClick={onEnterConsole}
                  className="btn-sheen px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-md transition-colors"
                >
                  <span>Open Operational Console</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <a
                  href="#auth-portal"
                  className="btn-sheen px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-md transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Sign In to Console</span>
                </a>
              )}

              {onOpenContact && (
                <button
                  onClick={onOpenContact}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:text-emerald-800 hover:bg-emerald-50/80 bg-white/60 border border-white/60 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                  <span>Admin Contact & Feedback</span>
                </button>
              )}

              <a
                href="#features-matrix"
                className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-white/60 transition-colors"
              >
                <span>Platform Capabilities</span>
              </a>
            </div>

            {isAuthenticated && currentUser ? (
              <div className="flex items-center space-x-2.5 bg-white/70 px-3 py-1.5 rounded-lg border border-white/60">
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-900">{currentUser.name}</span>
                  <span className="text-[11px] text-slate-500 ml-1.5">({currentUser.roleTitle.split('&')[0]})</span>
                </div>
                <button
                  onClick={logout}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-medium transition-colors"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center space-x-2 text-xs text-slate-600 bg-white/60 px-3 py-1.5 rounded-full border border-white/60">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>FAO-56 Certified Audit Trail</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section Container (Floating Glass with outer margins showing leaf & droplet background) */}
      <section className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto bg-white/80 backdrop-blur-md rounded-3xl border border-white/60 shadow-xl p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Value Proposition */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center space-x-2 px-3 py-1 bg-emerald-50 border border-emerald-200/80 rounded-full text-xs font-semibold text-emerald-800">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Agricultural Water District & FAO-56 Certified</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                Precision Irrigation Scheduling & Process Audit Records.
              </h1>

              <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                A purpose-built operational platform for farm administrators and irrigation controllers. 
                Schedule multi-zone valve cycles across distinct crops and phenology stages, dynamically balance 
                pump station load, and maintain an immutable historical record of every water application.
              </p>

              {/* Quick Feature Checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-700">
                <div className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>24h Valve Dispatch Timeline & Gantt</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Permanent Process Audit Ledger</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Soil Moisture Telemetry Calibration</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>AI Agronomist Water Balance Model</span>
                </div>
              </div>

              {/* Status Ticker */}
              <div className="pt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <div className="flex items-center space-x-2 bg-white px-3 py-2 rounded-lg border border-slate-200">
                  <Sprout className="w-4 h-4 text-emerald-600" />
                  <span><strong>{fields.length}</strong> Active Field Blocks</span>
                </div>
                <div className="flex items-center space-x-2 bg-white px-3 py-2 rounded-lg border border-slate-200">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span><strong>{schedules.length}</strong> Scheduled Cycles</span>
                </div>
                <div className="flex items-center space-x-2 bg-white px-3 py-2 rounded-lg border border-slate-200">
                  <FileSpreadsheet className="w-4 h-4 text-purple-600" />
                  <span><strong>{records.length}</strong> Verified Audit Records</span>
                </div>
              </div>
            </div>

            {/* Right Column: Authentication Card */}
            <div id="auth-portal" className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
                {/* Auth Card Header */}
                <div className="p-5 border-b border-slate-100 bg-slate-50/70">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="p-1.5 bg-emerald-100 text-emerald-800 rounded-lg">
                        <Lock className="w-4 h-4" />
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-slate-900">Operator Authentication Portal</h2>
                        <p className="text-[11px] text-slate-500">Secure role-based access to field controls</p>
                      </div>
                    </div>
                  </div>

                  {/* Mode Tabs */}
                  <div className="grid grid-cols-3 gap-1 bg-slate-200/70 p-1 rounded-xl mt-4 text-xs font-semibold">
                    <button
                      onClick={() => { setAuthMode('demo'); setAuthError(null); }}
                      className={`py-1.5 rounded-lg transition-all ${
                        authMode === 'demo' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Demo Logins
                    </button>
                    <button
                      onClick={() => { setAuthMode('signin'); setAuthError(null); }}
                      className={`py-1.5 rounded-lg transition-all ${
                        authMode === 'signin' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      onClick={() => { setAuthMode('register'); setAuthError(null); }}
                      className={`py-1.5 rounded-lg transition-all ${
                        authMode === 'register' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Register
                    </button>
                  </div>
                </div>

                <div className="p-5 text-xs">
                  {/* Feedback notices */}
                  {authError && (
                    <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs font-medium">
                      {authError}
                    </div>
                  )}
                  {authSuccess && (
                    <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-medium flex items-center space-x-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{authSuccess}</span>
                    </div>
                  )}

                  {/* Tab 1: One-Click Demo Access */}
                  {authMode === 'demo' && (
                    <div className="space-y-3">
                      <p className="text-[11px] text-slate-500 mb-2">
                        Select a verified role below for instant authenticated access to the irrigation system:
                      </p>

                      {/* Admin Demo */}
                      <button
                        onClick={() => handleDemoLogin('admin')}
                        className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 transition-all flex items-start justify-between group"
                      >
                        <div className="flex items-start space-x-3">
                          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs mt-0.5">
                            👑
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 flex items-center space-x-1.5">
                              <span>Marcus Sterling</span>
                              <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded">
                                Admin
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-500 block">Chief Agronomist & Irrigation Lead</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">Full control: Schedules, Fields, AI Advisor & Records</span>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-colors shrink-0 mt-2" />
                      </button>

                      {/* Operator Demo */}
                      <button
                        onClick={() => handleDemoLogin('operator')}
                        className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/40 transition-all flex items-start justify-between group"
                      >
                        <div className="flex items-start space-x-3">
                          <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-xs mt-0.5">
                            🚜
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 flex items-center space-x-1.5">
                              <span>Carlos Vega</span>
                              <span className="text-[10px] font-semibold bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded">
                                Operator
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-500 block">Field Valve & Pump Operator</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">Valve activation, telemetry checks, completion logs</span>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0 mt-2" />
                      </button>

                      {/* Auditor Demo */}
                      <button
                        onClick={() => handleDemoLogin('auditor')}
                        className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-purple-500 hover:bg-purple-50/40 transition-all flex items-start justify-between group"
                      >
                        <div className="flex items-start space-x-3">
                          <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center font-bold text-xs mt-0.5">
                            📋
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 flex items-center space-x-1.5">
                              <span>Dr. Sarah Jenkins</span>
                              <span className="text-[10px] font-semibold bg-purple-100 text-purple-800 px-1.5 py-0.2 rounded">
                                Auditor
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-500 block">State Water Conservation Inspector</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">Audit ledger inspection, volume verification & CSV export</span>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 transition-colors shrink-0 mt-2" />
                      </button>

                      {isAuthenticated && (
                        <div className="pt-2">
                          <button
                            onClick={onEnterConsole}
                            className="btn-sheen w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold flex items-center justify-center space-x-2 transition-colors shadow-md"
                          >
                            <span>Continue to Console as {currentUser?.name}</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tab 2: Standard Sign In */}
                  {authMode === 'signin' && (
                    <form onSubmit={handleSignIn} className="space-y-3">
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Administrative Email</label>
                        <div className="relative">
                          <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@valleyaqua.ag"
                            required
                            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Password</label>
                        <div className="relative">
                          <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                            className="w-full pl-9 pr-9 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Authorized Role</label>
                        <select
                          value={role}
                          onChange={(e) => setRole(e.target.value as UserRole)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
                        >
                          <option value="admin">Administrator / Agronomist (Full Access)</option>
                          <option value="operator">Field Valve & Pump Operator</option>
                          <option value="auditor">Water District Compliance Auditor</option>
                        </select>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 py-1">
                        <label className="flex items-center space-x-1.5 cursor-pointer">
                          <input type="checkbox" defaultChecked className="rounded text-emerald-600" />
                          <span>Remember this terminal session</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setEmail('marcus.sterling@valleyaqua.ag');
                            setPassword('irrigate2026');
                          }}
                          className="text-emerald-700 hover:underline"
                        >
                          Fill sample credentials
                        </button>
                      </div>

                      <button
                        type="submit"
                        className="btn-sheen w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center justify-center space-x-2 transition-colors shadow-md"
                      >
                        <Lock className="w-4 h-4" />
                        <span>Authenticate & Open Console</span>
                      </button>
                    </form>
                  )}

                  {/* Tab 3: Register New User */}
                  {authMode === 'register' && (
                    <form onSubmit={handleRegister} className="space-y-3">
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Full Legal Name</label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Elena Rostova"
                          required
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Official Email</label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="elena@agrifarm.com"
                          required
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Farm / Agribusiness Name</label>
                        <input
                          type="text"
                          value={farmName}
                          onChange={(e) => setFarmName(e.target.value)}
                          placeholder="Highland Valley Estates"
                          required
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">System Role</label>
                        <select
                          value={role}
                          onChange={(e) => setRole(e.target.value as UserRole)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 font-medium"
                        >
                          <option value="admin">Administrator / Lead Agronomist</option>
                          <option value="operator">Field Valve Operator</option>
                          <option value="auditor">Water Conservation Auditor</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Create Password</label>
                        <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="At least 6 characters"
                          required
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>

                      <button
                        type="submit"
                        className="btn-sheen w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center justify-center space-x-2 transition-colors shadow-md"
                      >
                        <span>Create Account & Log In</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>
                  )}
                </div>

                <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
                  <span>Encrypted session persistence</span>
                  <span className="font-semibold text-emerald-700">RBAC Enabled</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Core Operational Capabilities Bento */}
      <section className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-8 bg-white/80 backdrop-blur-md p-6 rounded-2xl border border-white/60 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Engineered for Rigorous Field Irrigation Management
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 font-medium">
              Everything required to manage complex multi-crop watering schedules and maintain compliance audits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <div className="p-6 rounded-2xl bg-white/80 backdrop-blur-md border border-white/60 hover:bg-white/90 hover:border-emerald-400 hover:shadow-xl transition-all">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-4 shadow-2xs">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-1.5">24h Valve Dispatch Timeline</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Visual Gantt-style timeline across all 6 field sectors. Prevents simultaneous valve openings that cause hydraulic line pressure collapse.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center text-[11px] font-semibold text-emerald-700">
                <span>Integrated valve status telemetry</span>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-2xl bg-white/80 backdrop-blur-md border border-white/60 hover:bg-white/90 hover:border-blue-400 hover:shadow-xl transition-all">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center mb-4 shadow-2xs">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-1.5">Verified Process Audit Ledger</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Automatic generation of compliance records for every completed irrigation run: actual run duration, volume delivered in m³, soil moisture uplift, and energy kWh.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center text-[11px] font-semibold text-blue-700">
                <span>One-click CSV audit export</span>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-2xl bg-white/80 backdrop-blur-md border border-white/60 hover:bg-white/90 hover:border-purple-400 hover:shadow-xl transition-all">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center mb-4 shadow-2xs">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-1.5">AI Agronomic Water Advisor</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Leverages Gemini 3.8 Flash models calibrated to FAO-56 crop coefficients ($K_c$) and local reference evapotranspiration ($ET_0$) for intelligent scheduling recommendations.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center text-[11px] font-semibold text-purple-700">
                <span>Direct-to-schedule application</span>
              </div>
            </div>

            {/* Feature 4: Admin Contact & Farmer Feedback */}
            <div className="p-6 rounded-2xl bg-white/80 backdrop-blur-md border border-white/60 hover:bg-white/90 hover:border-amber-400 hover:shadow-xl transition-all">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center mb-4 shadow-2xs">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-1.5">Admin Contact & Grower Feedback</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Dedicated communications hub connecting field growers with Chief Agronomist Marcus Sterling, 24/7 pump breakdown line, and verified farmer issue logging.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                <button
                  onClick={onOpenContact}
                  className="font-semibold text-amber-700 hover:text-amber-900 flex items-center space-x-1"
                >
                  <span>Open Contact & Feedback</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Role-Based Access Overview */}
      <section className="py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white/85 backdrop-blur-md rounded-2xl border border-white/60 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 block">
                Security & Role Segregation
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-1">
                Role-Based Operational Access Control (RBAC)
              </h3>
              <p className="text-xs text-slate-600 mt-1 max-w-2xl font-medium">
                Ensures administrators retain configuration control over crop thresholds and pump capacities, operators focus on execution, and auditors verify compliance.
              </p>
            </div>

            <button
              onClick={onEnterConsole}
              className="btn-sheen px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center space-x-2 shadow-md transition-colors shrink-0"
            >
              <span>Launch Irrigation Console</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-white/80 backdrop-blur-md border-t border-white/40 py-6 text-xs text-slate-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <div className="w-5 h-5 rounded-md bg-emerald-600 flex items-center justify-center text-white">
              <Droplets className="w-3.5 h-3.5" />
            </div>
            <span className="font-semibold text-slate-800">Irrigation Planner Platform</span>
            <span>•</span>
            <span>Agri-OS v2.4</span>
          </div>

          <div className="flex items-center space-x-4 text-[11px]">
            {onOpenContact && (
              <button
                onClick={onOpenContact}
                className="text-slate-600 hover:text-emerald-700 font-medium transition-colors"
              >
                Admin Contact & Farmer Feedback
              </button>
            )}
            <span>•</span>
            <span>FAO-56 Water Standards</span>
            <span>•</span>
            <span>Encrypted Ledger Persistence</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
