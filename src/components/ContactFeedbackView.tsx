import React, { useState } from 'react';
import { useIrrigation } from '../context/IrrigationContext';
import { FarmerFeedback, FeedbackCategory, FeedbackStatus } from '../types';
import { 
  Phone, 
  Mail, 
  Radio, 
  MapPin, 
  Clock, 
  AlertTriangle, 
  MessageSquare, 
  Star, 
  Send, 
  CheckCircle2, 
  ShieldCheck, 
  User, 
  Layers, 
  Wrench, 
  Droplet, 
  ThumbsUp, 
  Building, 
  HelpCircle,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit3
} from 'lucide-react';

export const ContactFeedbackView: React.FC = () => {
  const { adminProfile, fields, feedbacks, addFeedback, updateFeedbackStatus, deleteFeedback, currentUser } = useIrrigation();

  // Filter & Search states
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Submit feedback form state
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [farmerName, setFarmerName] = useState(currentUser?.name || '');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState(currentUser?.email || '');
  const [fieldId, setFieldId] = useState(fields[0]?.id || '');
  const [category, setCategory] = useState<FeedbackCategory>('Water Pressure & Flow');
  const [rating, setRating] = useState<number>(5);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Admin reply modal / inline state
  const [replyingFeedbackId, setReplyingFeedbackId] = useState<string | null>(null);
  const [adminReplyText, setAdminReplyText] = useState('');
  const [adminReplyStatus, setAdminReplyStatus] = useState<FeedbackStatus>('Resolved');

  // Direct Message to Admin modal state
  const [isDirectMessageOpen, setIsDirectMessageOpen] = useState(false);
  const [directMsgSender, setDirectMsgSender] = useState(currentUser?.name || '');
  const [directMsgPhone, setDirectMsgPhone] = useState('');
  const [directMsgText, setDirectMsgText] = useState('');
  const [directMsgSent, setDirectMsgSent] = useState(false);

  // Filter feedback
  const filteredFeedbacks = feedbacks.filter(fb => {
    const matchesCategory = selectedCategory === 'all' || fb.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || fb.status === selectedStatus;
    const matchesSearch = searchQuery === '' || 
      fb.farmerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fb.fieldName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fb.cropName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fb.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fb.message.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesStatus && matchesSearch;
  });

  // Calculate stats
  const totalCount = feedbacks.length;
  const avgRating = totalCount > 0 
    ? (feedbacks.reduce((acc, f) => acc + f.rating, 0) / totalCount).toFixed(1)
    : '5.0';
  const resolvedCount = feedbacks.filter(f => f.status === 'Resolved').length;
  const resolutionRate = totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 100;

  const handleCreateFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!farmerName.trim() || !subject.trim() || !message.trim()) return;

    const selectedField = fields.find(f => f.id === fieldId) || fields[0];

    addFeedback({
      farmerName: farmerName.trim(),
      contactPhone: contactPhone.trim() || undefined,
      contactEmail: contactEmail.trim() || undefined,
      fieldCode: selectedField?.code || 'FLD-GEN',
      fieldName: selectedField?.name || 'General Farm Sector',
      cropName: selectedField?.cropName || 'General Crop',
      category,
      rating,
      subject: subject.trim(),
      message: message.trim(),
    });

    setSubmitSuccess(true);
    setTimeout(() => {
      setSubmitSuccess(false);
      setIsSubmitModalOpen(false);
      setSubject('');
      setMessage('');
    }, 1500);
  };

  const handleOpenReplyModal = (fb: FarmerFeedback) => {
    setReplyingFeedbackId(fb.id);
    setAdminReplyText(fb.adminResponse || '');
    setAdminReplyStatus(fb.status === 'Pending Review' ? 'Resolved' : fb.status);
  };

  const handleSaveAdminReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyingFeedbackId) return;
    updateFeedbackStatus(replyingFeedbackId, adminReplyStatus, adminReplyText.trim() || undefined);
    setReplyingFeedbackId(null);
    setAdminReplyText('');
  };

  const handleSendDirectMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!directMsgSender.trim() || !directMsgText.trim()) return;
    setDirectMsgSent(true);
    setTimeout(() => {
      setDirectMsgSent(false);
      setIsDirectMessageOpen(false);
      setDirectMsgText('');
    }, 1800);
  };

  const getCategoryIcon = (cat: FeedbackCategory) => {
    switch (cat) {
      case 'Water Pressure & Flow':
        return <Droplet className="w-4 h-4 text-sky-600" />;
      case 'Schedule & Timing':
        return <Clock className="w-4 h-4 text-amber-600" />;
      case 'Soil Saturation / Moisture':
        return <Layers className="w-4 h-4 text-emerald-600" />;
      case 'Leak / Valve Maintenance':
        return <Wrench className="w-4 h-4 text-rose-600" />;
      case 'General Suggestion / Compliment':
        return <ThumbsUp className="w-4 h-4 text-purple-600" />;
      default:
        return <MessageSquare className="w-4 h-4 text-slate-600" />;
    }
  };

  const getStatusBadge = (status: FeedbackStatus) => {
    switch (status) {
      case 'Resolved':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Resolved
          </span>
        );
      case 'Acknowledged by Admin':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
            <ShieldCheck className="w-3 h-3 mr-1" />
            Acknowledged by Admin
          </span>
        );
      case 'Scheduled for Maintenance':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            <Wrench className="w-3 h-3 mr-1" />
            Scheduled for Maintenance
          </span>
        );
      case 'Pending Review':
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-300">
            <Clock className="w-3 h-3 mr-1" />
            Pending Review
          </span>
        );
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-sans">
              Admin Contact & Farmer Feedback
            </h1>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
              Operations Center
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Direct communication directory for farm administration, emergency water line dispatch, and verified farmer field feedback.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsDirectMessageOpen(true)}
            className="inline-flex items-center space-x-2 px-3.5 py-2 text-xs font-semibold rounded-lg text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 shadow-2xs transition-colors"
          >
            <Mail className="w-4 h-4 text-slate-600" />
            <span>Send Direct Message</span>
          </button>
          <button
            onClick={() => setIsSubmitModalOpen(true)}
            className="inline-flex items-center space-x-2 px-4 py-2 text-xs font-semibold rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 shadow-2xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Submit Farmer Feedback</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: ADMIN CONTACT DIRECTORY & DISPATCH */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Admin Profile Card */}
        <div className="lg:col-span-2 bg-white/85 backdrop-blur-md rounded-xl border border-white/60 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-6 py-5 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="h-14 w-14 rounded-2xl bg-emerald-600 border-2 border-emerald-400 flex items-center justify-center text-white text-xl font-bold shadow-md">
                MS
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-lg font-bold text-white tracking-tight">{adminProfile.name}</h2>
                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    Lead Administrator
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-medium mt-0.5">
                  {adminProfile.title}
                </p>
                <p className="text-[11px] text-slate-400">
                  {adminProfile.farmName} • {adminProfile.location}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 sm:self-center">
              <a
                href={`tel:${adminProfile.phone}`}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Phone</span>
              </a>
              <a
                href={`mailto:${adminProfile.email}`}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold border border-slate-600 transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email</span>
              </a>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Direct Phone */}
            <div className="flex items-start space-x-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700 mt-0.5">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Direct Office Phone
                </span>
                <a 
                  href={`tel:${adminProfile.phone}`}
                  className="text-sm font-bold text-slate-900 hover:text-emerald-700 transition-colors"
                >
                  {adminProfile.phone}
                </a>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  Direct line to irrigation planning desk
                </span>
              </div>
            </div>

            {/* Official Email */}
            <div className="flex items-start space-x-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="p-2 rounded-lg bg-sky-100 text-sky-700 mt-0.5">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Official Email Address
                </span>
                <a 
                  href={`mailto:${adminProfile.email}`}
                  className="text-sm font-bold text-slate-900 hover:text-sky-700 transition-colors break-all"
                >
                  {adminProfile.email}
                </a>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  Average response window: &lt; 2 hours
                </span>
              </div>
            </div>

            {/* Radio / VHF Channel */}
            <div className="flex items-start space-x-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="p-2 rounded-lg bg-amber-100 text-amber-700 mt-0.5">
                <Radio className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Field Dispatch Radio (VHF)
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {adminProfile.radioChannel || 'VHF Agro-Dispatch Ch. 14 (154.570 MHz)'}
                </span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  Monitored continuously by field valve technicians
                </span>
              </div>
            </div>

            {/* Office & Gate Location */}
            <div className="flex items-start space-x-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="p-2 rounded-lg bg-indigo-100 text-indigo-700 mt-0.5">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Telemetry Headquarters
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {adminProfile.officeLocation || 'Main Reservoir Telemetry HQ, Gate 3, Sector 4'}
                </span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  Physical dispatch room & flow sensor calibration lab
                </span>
              </div>
            </div>

            {/* Operating Hours */}
            <div className="flex items-start space-x-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200 sm:col-span-2">
              <div className="p-2 rounded-lg bg-purple-100 text-purple-700 mt-0.5">
                <Clock className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Active Control Hours & Field Inspection Schedule
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {adminProfile.officeHours || 'Monday - Saturday: 05:00 - 18:30 | On-Call 24/7 for Valve Alerts'}
                </span>
                <p className="text-xs text-slate-500 mt-1">
                  Morning valve sweeps occur daily from 05:00 to 07:30. Midday evapotranspiration (ET0) calibrations update at 12:00.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 24/7 Urgent Emergency & Water District Card */}
        <div className="space-y-4">
          {/* Emergency Alert Box */}
          <div className="bg-rose-50 rounded-xl border-2 border-rose-300 p-5 shadow-2xs">
            <div className="flex items-center space-x-2 text-rose-800">
              <AlertTriangle className="w-5 h-5 text-rose-600 animate-bounce" />
              <h3 className="text-sm font-bold tracking-tight uppercase">
                24/7 Emergency Water Line
              </h3>
            </div>
            <p className="text-xs text-rose-900 mt-2 leading-relaxed">
              For major main-line bursts, pump station overpressure, electrical dropouts, or emergency shutoffs:
            </p>
            <div className="mt-3 p-3 bg-white rounded-lg border border-rose-200">
              <span className="text-[10px] uppercase font-bold text-rose-500 tracking-wider block">
                Immediate Dispatch Hotline
              </span>
              <a
                href="tel:15559112782"
                className="text-base font-extrabold text-rose-700 hover:text-rose-900 transition-colors flex items-center space-x-1.5 mt-0.5"
              >
                <Phone className="w-4 h-4" />
                <span>+1 (555) 911-AQUA (2782)</span>
              </a>
              <span className="text-[10px] text-slate-500 block mt-1">
                Direct relay to mobile valve response crew on duty
              </span>
            </div>
          </div>

          {/* Basin Water Allocation Card */}
          <div className="bg-white/85 backdrop-blur-md rounded-xl border border-white/60 p-5 shadow-sm">
            <div className="flex items-center space-x-2 text-slate-900 mb-3">
              <Building className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold">District Water Authority</h3>
            </div>
            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Basin Permit:</span>
                <span className="font-semibold text-slate-800">#CA-CV-40912-B</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Surface Rights:</span>
                <span className="font-semibold text-slate-800">420,000 m³ / year</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Allocated Area:</span>
                <span className="font-semibold text-slate-800">{adminProfile.totalHectares} ha (568 acres)</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Submersible Pumps:</span>
                <span className="font-semibold text-slate-800">6 Operating Units</span>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100">
              <button
                onClick={() => setIsDirectMessageOpen(true)}
                className="w-full py-2 px-3 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors flex items-center justify-center space-x-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Contact Admin Desk</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: FARMER FEEDBACK & TESTIMONIALS */}
      <div className="space-y-5">
        {/* Banner with Metrics */}
        <div className="bg-emerald-900 text-white rounded-2xl p-6 shadow-sm border border-emerald-800">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-800 text-emerald-200 uppercase tracking-wider border border-emerald-700">
                Grower Relations & Quality Assurance
              </span>
              <h2 className="text-xl font-bold tracking-tight text-white mt-1.5">
                Farmer Feedback & Field Issue Reports
              </h2>
              <p className="text-xs text-emerald-200 mt-1 max-w-xl">
                Real-world reports, moisture sensor cross-checks, pressure observations, and scheduling requests submitted by participating farm growers.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t md:border-t-0 md:border-l border-emerald-800 pt-4 md:pt-0 md:pl-6">
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1 text-amber-300">
                  <Star className="w-4 h-4 fill-amber-300" />
                  <span className="text-xl font-extrabold text-white">{avgRating}</span>
                </div>
                <span className="text-[11px] text-emerald-300 block">Avg Grower Rating</span>
              </div>
              <div className="text-center">
                <span className="text-xl font-extrabold text-white">{totalCount}</span>
                <span className="text-[11px] text-emerald-300 block">Reports Logged</span>
              </div>
              <div className="text-center">
                <span className="text-xl font-extrabold text-white">{resolutionRate}%</span>
                <span className="text-[11px] text-emerald-300 block">Resolution Rate</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Controls & Search */}
        <div className="bg-white/85 backdrop-blur-md rounded-xl border border-white/60 p-4 shadow-sm space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Search Bar */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by farmer name, field, crop, or keyword..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-slate-900"
              />
            </div>

            {/* Status and Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center space-x-1 text-xs">
                <Filter className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-slate-600 font-medium">Status:</span>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="all">All Statuses ({feedbacks.length})</option>
                  <option value="Pending Review">Pending Review</option>
                  <option value="Acknowledged by Admin">Acknowledged</option>
                  <option value="Scheduled for Maintenance">Maintenance</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              <button
                onClick={() => setIsSubmitModalOpen(true)}
                className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 shadow-2xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Write New Feedback</span>
              </button>
            </div>
          </div>

          {/* Category Chips */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none pt-2 border-t border-slate-100">
            <span className="text-[11px] font-semibold text-slate-500 shrink-0">Category:</span>
            {[
              'all',
              'Water Pressure & Flow',
              'Schedule & Timing',
              'Soil Saturation / Moisture',
              'Leak / Valve Maintenance',
              'General Suggestion / Compliment',
            ].map(cat => {
              const count = cat === 'all' 
                ? feedbacks.length 
                : feedbacks.filter(f => f.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium shrink-0 transition-colors ${
                    selectedCategory === cat
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat === 'all' ? 'All Categories' : cat} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Feedback List */}
        {filteredFeedbacks.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">No feedback entries found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              No reports match your selected filters. Try changing your search query or submit a new farmer feedback entry.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSelectedStatus('all');
                setSearchQuery('');
              }}
              className="mt-4 px-3 py-1.5 rounded-lg text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredFeedbacks.map((fb) => (
              <div 
                key={fb.id}
                className="bg-white/85 backdrop-blur-md rounded-xl border border-white/60 p-5 shadow-sm hover:border-emerald-300 transition-all space-y-4"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-bold text-sm">
                      {fb.farmerName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-bold text-slate-900">{fb.farmerName}</span>
                        <span className="text-xs text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-600">{fb.fieldCode} ({fb.fieldName})</span>
                      </div>
                      <div className="flex items-center space-x-2 mt-0.5">
                        <span className="text-[11px] text-emerald-700 font-medium bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">
                          {fb.cropName}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Submitted on {fb.submittedDate}
                        </span>
                        {fb.contactPhone && (
                          <span className="text-[11px] text-slate-400 hidden md:inline">
                            • {fb.contactPhone}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Status & Rating */}
                  <div className="flex items-center space-x-3 self-end sm:self-auto">
                    {/* Star Rating */}
                    <div className="flex items-center space-x-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= fb.rating
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>

                    {getStatusBadge(fb.status)}
                  </div>
                </div>

                {/* Content */}
                <div>
                  <div className="flex items-center space-x-2 mb-1.5">
                    <div className="p-1 rounded bg-slate-100">
                      {getCategoryIcon(fb.category)}
                    </div>
                    <span className="text-xs font-bold text-slate-800">{fb.subject}</span>
                    <span className="text-[10px] text-slate-400 px-1.5 py-0.5 rounded bg-slate-50 border border-slate-200">
                      {fb.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed pl-6">
                    {fb.message}
                  </p>
                </div>

                {/* Admin Response Box (if exists) */}
                {fb.adminResponse && (
                  <div className="ml-6 p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-200 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-700" />
                        <span className="text-xs font-bold text-emerald-950">
                          Admin Official Response — {adminProfile.name}
                        </span>
                      </div>
                      {fb.adminResponseDate && (
                        <span className="text-[10px] text-emerald-700 font-medium">
                          {fb.adminResponseDate}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-emerald-900 leading-relaxed">
                      {fb.adminResponse}
                    </p>
                  </div>
                )}

                {/* Card Actions Footer */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <div className="text-[11px] text-slate-500">
                    Report ID: <span className="font-mono">{fb.id}</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleOpenReplyModal(fb)}
                      className="inline-flex items-center space-x-1 px-2.5 py-1 rounded text-slate-700 hover:text-emerald-700 hover:bg-slate-100 font-semibold transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{fb.adminResponse ? 'Update Response' : 'Reply as Admin'}</span>
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete feedback from ${fb.farmerName}?`)) {
                          deleteFeedback(fb.id);
                        }
                      }}
                      className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Delete Feedback"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL: SUBMIT FARMER FEEDBACK */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Submit Farmer Field Feedback</h3>
                  <p className="text-xs text-slate-500">Share your observations with the irrigation control team</p>
                </div>
              </div>
              <button
                onClick={() => setIsSubmitModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            {submitSuccess ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h4 className="text-base font-bold text-slate-900">Feedback Submitted Successfully!</h4>
                <p className="text-xs text-slate-600 max-w-xs mx-auto">
                  Your feedback has been logged in the operational queue. Chief Agronomist Marcus Sterling will review your report.
                </p>
              </div>
            ) : (
              <form onSubmit={handleCreateFeedback} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Farmer / Grower Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={farmerName}
                      onChange={(e) => setFarmerName(e.target.value)}
                      placeholder="e.g. Liam O'Connor"
                      className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Contact Phone
                    </label>
                    <input
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Target Field / Block *
                    </label>
                    <select
                      value={fieldId}
                      onChange={(e) => setFieldId(e.target.value)}
                      className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden bg-white"
                    >
                      {fields.map(f => (
                        <option key={f.id} value={f.id}>
                          {f.code} - {f.name} ({f.cropName})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Feedback Category *
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                      className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden bg-white"
                    >
                      <option value="Water Pressure & Flow">Water Pressure & Flow</option>
                      <option value="Schedule & Timing">Schedule & Timing</option>
                      <option value="Soil Saturation / Moisture">Soil Saturation / Moisture</option>
                      <option value="Leak / Valve Maintenance">Leak / Valve Maintenance</option>
                      <option value="General Suggestion / Compliment">General Suggestion / Compliment</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Overall Satisfaction Rating (1 to 5 Stars)
                  </label>
                  <div className="flex items-center space-x-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRating(star)}
                        className="p-1.5 rounded hover:bg-slate-100 transition-colors"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= rating
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-slate-700 ml-2">
                      {rating} / 5 Stars
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Subject / Short Summary *
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Excellent drip distribution on north hill"
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Detailed Observations / Request *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe water uniformity, probe readings, crop canopy condition, or valve pressure issues..."
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>

                <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsSubmitModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-2xs transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Report</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL: ADMIN REPLY & STATUS UPDATE */}
      {replyingFeedbackId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Admin Response & Resolution</h3>
                  <p className="text-xs text-slate-500">Provide official feedback or update maintenance status</p>
                </div>
              </div>
              <button
                onClick={() => setReplyingFeedbackId(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveAdminReply} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Update Report Status
                </label>
                <select
                  value={adminReplyStatus}
                  onChange={(e) => setAdminReplyStatus(e.target.value as FeedbackStatus)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden bg-white"
                >
                  <option value="Pending Review">Pending Review</option>
                  <option value="Acknowledged by Admin">Acknowledged by Admin</option>
                  <option value="Scheduled for Maintenance">Scheduled for Maintenance</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Official Response to Farmer
                </label>
                <textarea
                  rows={4}
                  value={adminReplyText}
                  onChange={(e) => setAdminReplyText(e.target.value)}
                  placeholder="Explain actions taken (e.g. valve calibrated, schedule updated, sensor sweep scheduled)..."
                  className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setReplyingFeedbackId(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-2xs transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Save Response</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DIRECT MESSAGE TO ADMIN */}
      {isDirectMessageOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Send Direct Message to Admin</h3>
                  <p className="text-xs text-slate-500">Relayed to Marcus Sterling's mobile terminal</p>
                </div>
              </div>
              <button
                onClick={() => setIsDirectMessageOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            {directMsgSent ? (
              <div className="py-6 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">Message Dispatched!</h4>
                <p className="text-xs text-slate-500">
                  Your direct inquiry was sent to the lead agronomist desk.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendDirectMessage} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={directMsgSender}
                    onChange={(e) => setDirectMsgSender(e.target.value)}
                    placeholder="Your Name"
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone or Radio ID (for callback)
                  </label>
                  <input
                    type="text"
                    value={directMsgPhone}
                    onChange={(e) => setDirectMsgPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000 or VHF Mobile"
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Urgent Message / Inquiry *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={directMsgText}
                    onChange={(e) => setDirectMsgText(e.target.value)}
                    placeholder="State your question, schedule adjustment request, or field condition..."
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>

                <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsDirectMessageOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-2xs transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Message</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
