/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, CheckCircle2, XCircle, Clock, Search, Filter, 
  Eye, FileText, Settings, LogOut, Check, X, CreditCard,
  Building, Calendar, Phone, Mail, ChevronRight, UserCheck, RefreshCw, 
  ArrowLeft, Download, Printer, Lock, LayoutDashboard, Plus, Trash2, Edit2,
  AlertTriangle
} from 'lucide-react';
import { ClearanceRequest, BarangaySettings, AdminCredentials } from '../types';

interface AdminDashboardProps {
  requests: ClearanceRequest[];
  settings: BarangaySettings;
  onUpdateRequest: (id: string, updatedFields: Partial<ClearanceRequest>) => void;
  onUpdateSettings: (settings: BarangaySettings) => void;
  onLogout: () => void;
  onDeleteRequest: (id: string) => void; // Made required instead of optional
  adminUser: AdminCredentials;
}

export default function AdminDashboard({ 
  requests, 
  settings, 
  onUpdateRequest, 
  onUpdateSettings, 
  onLogout,
  onDeleteRequest, // Now required
  adminUser
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'Pending' | 'Approved' | 'Rejected'>('all');
  const [panelView, setPanelView] = useState<'dashboard' | 'settings'>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [purposeFilter, setPurposeFilter] = useState('All');
  const [voterFilter, setVoterFilter] = useState('All');
  
  // Selected request details modal
  const [selectedRequest, setSelectedRequest] = useState<ClearanceRequest | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [orNumber, setOrNumber] = useState('');
  const [amountPaid, setAmountPaid] = useState<number>(settings.clearanceFee);
  
  // Settings edit states
  const [editSettings, setEditSettings] = useState<BarangaySettings>({ ...settings });
  const [newCouncilor, setNewCouncilor] = useState('');
  const [showSettingsSuccess, setShowSettingsSuccess] = useState(false);

  // Print view state
  const [printRequest, setPrintRequest] = useState<ClearanceRequest | null>(null);

  // Deletion confirmation modal state
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Statistics
  const totalCount = requests.length;
  const pendingCount = requests.filter(r => r.status === 'Pending').length;
  const approvedCount = requests.filter(r => r.status === 'Approved').length;
  const rejectedCount = requests.filter(r => r.status === 'Rejected').length;

  // Waived fees calculation (when amountPaid is 0 or status approved and Senior/Waived)
  const totalRevenue = requests
    .filter(r => r.status === 'Approved' && r.amountPaid)
    .reduce((sum, r) => sum + (r.amountPaid || 0), 0);

  // Filter requests
  const filteredRequests = requests.filter(req => {
    const matchesSearch = 
      req.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.idNumber.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesTab = activeTab === 'all' || req.status === activeTab;
    const matchesPurpose = purposeFilter === 'All' || req.purpose === purposeFilter || (purposeFilter === 'Other' && req.purpose.startsWith('Other:'));
    const matchesVoter = voterFilter === 'All' || req.voterStatus === voterFilter;

    return matchesSearch && matchesTab && matchesPurpose && matchesVoter;
  });

  // Unique purposes for filtering dropdown
  const uniquePurposes = Array.from(new Set(requests.map(r => {
    if (r.purpose.startsWith('Other:')) return 'Other';
    return r.purpose;
  })));

  // Handle Approval Submission
  const handleApprove = (reqId: string) => {
    const generatedOR = orNumber.trim() || `OR-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    onUpdateRequest(reqId, {
      status: 'Approved',
      orNumber: generatedOR,
      amountPaid: Number(amountPaid),
      approvedAt: new Date().toISOString(),
      approvedBy: `${adminUser.username} (${adminUser.role})`,
      remarks: `Clearance request verified and officially approved.`
    });
    
    // Close / Update details
    const updated = requests.find(r => r.id === reqId);
    if (updated) {
      setSelectedRequest({
        ...updated,
        status: 'Approved',
        orNumber: generatedOR,
        amountPaid: Number(amountPaid),
        approvedAt: new Date().toISOString(),
        approvedBy: `${adminUser.username} (${adminUser.role})`,
      });
    }
    setIsProcessing(false);
    setOrNumber('');
  };

  // Handle Rejection Submission
  const handleReject = (reqId: string) => {
    if (!rejectionReason.trim()) return;
    onUpdateRequest(reqId, {
      status: 'Rejected',
      rejectionReason: rejectionReason.trim(),
      remarks: `Request returned. Reason: ${rejectionReason.trim()}`
    });

    const updated = requests.find(r => r.id === reqId);
    if (updated) {
      setSelectedRequest({
        ...updated,
        status: 'Rejected',
        rejectionReason: rejectionReason.trim()
      });
    }
    setIsProcessing(false);
    setRejectionReason('');
  };

  // Handle Delete Request - FIXED: Now properly calls onDeleteRequest
  const handleDelete = (e: React.MouseEvent, reqId: string) => {
    e.stopPropagation();
    setDeleteConfirmId(reqId);
  };

  // Handle confirmed deletion - FIXED: Removed the conditional check
  const handleConfirmDelete = () => {
    if (deleteConfirmId) {
      console.log('Deleting request with ID:', deleteConfirmId);
      onDeleteRequest(deleteConfirmId); // Now directly called since it's required
      
      // Close the detail drawer if the deleted request is open
      if (selectedRequest && selectedRequest.id === deleteConfirmId) {
        setSelectedRequest(null);
        setIsProcessing(false);
      }
      
      setDeleteConfirmId(null);
    }
  };

  // Handle Save Settings
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(editSettings);
    setShowSettingsSuccess(true);
    setTimeout(() => setShowSettingsSuccess(false), 3000);
  };

  const addCouncilor = () => {
    if (newCouncilor.trim()) {
      setEditSettings(prev => ({
        ...prev,
        councilors: [...prev.councilors, newCouncilor.trim()]
      }));
      setNewCouncilor('');
    }
  };

  const removeCouncilor = (index: number) => {
    setEditSettings(prev => ({
      ...prev,
      councilors: prev.councilors.filter((_, i) => i !== index)
    }));
  };

  // Inline dynamic SVG Charts
  const getPurposeStats = () => {
    const counts: Record<string, number> = {};
    requests.forEach(r => {
      const p = r.purpose.startsWith('Other:') ? 'Other' : r.purpose;
      counts[p] = (counts[p] || 0) + 1;
    });

    const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(counts).map(([name, count]) => ({
      name,
      count,
      percent: Math.round((count / total) * 100)
    })).sort((a, b) => b.count - a.count);
  };

  const purposeStats = getPurposeStats();

  // If viewing printable certificate, render a gorgeous official template
  if (printRequest) {
    return (
      <div className="min-h-screen bg-slate-100 py-10 px-4 flex flex-col items-center">
        {/* Actions header (Hidden on print) */}
        <div className="w-full max-w-[800px] mb-6 flex justify-between items-center bg-white p-4 rounded-xl shadow-xs print:hidden">
          <button 
            onClick={() => setPrintRequest(null)}
            className="inline-flex items-center text-sm font-semibold text-slate-700 hover:text-blue-900 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} className="mr-2" /> Back to Dashboard
          </button>
          
          <button 
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-white bg-blue-800 hover:bg-blue-900 px-5 py-2.5 rounded-lg shadow-sm hover:shadow-md transition-all cursor-pointer"
          >
            <Printer size={16} /> Print Certificate
          </button>
        </div>

        {/* Certificate layout formatted for standardized A4 or Letter printing */}
        <div className="w-[800px] min-h-[1050px] bg-white border-[12px] border-double border-blue-900 p-10 relative overflow-hidden text-slate-900 font-serif flex flex-col shadow-2xl print:shadow-none print:border-[8px]">
          
          {/* Subtle Watermark seal */}
          <div className="absolute inset-x-0 top-[35%] mx-auto w-96 h-96 opacity-[0.04] pointer-events-none select-none flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full fill-blue-900">
              <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2" fill="none" />
              <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="1" strokeDasharray="2,2" fill="none" />
              <path d="M 50,15 L 50,85 M 15,50 L 85,50" stroke="currentColor" strokeWidth="1" />
              <text x="50" y="45" font-family="sans-serif" font-weight="bold" font-size="6" text-anchor="middle">OFFICIAL</text>
              <text x="50" y="55" font-family="sans-serif" font-weight="bold" font-size="6" text-anchor="middle">SEAL</text>
              <text x="50" y="65" font-family="sans-serif" font-size="4" text-anchor="middle">SAN ANTONIO</text>
            </svg>
          </div>

          {/* Certificate Header wrapper */}
          <div className="flex justify-between items-center border-b-4 border-blue-900 pb-5 mb-6">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center border-2 border-slate-200 p-1">
              {/* Left Logo placeholder (Standard Philippine seal styling) */}
             <img
          src="/philippinelogo.png"
           alt="Logo"
          className="w-full h-full object-contain"
            />
            </div>

            <div className="text-center flex-1 px-4 font-sans">
              <h4 className="text-xs uppercase tracking-widest font-semibold text-slate-500">Republic of the Philippines</h4>
              <h2 className="text-base font-bold text-slate-800 mt-0.5 uppercase">Province of {settings.province}</h2>
              <h2 className="text-base font-bold text-slate-800 uppercase">Municipality of Magsingal</h2>
              <h1 className="text-xl font-extrabold text-blue-900 uppercase mt-1 tracking-tight">Office of the Barangay Captain</h1>
              <p className="text-xs text-slate-500 mt-1 italic">Barangay {settings.barangayName}</p>
            </div>

            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center border-2 border-slate-200 p-1">
              {/* Right seal placeholder */}
              <img
                src="/brgylogo.jpg"
              alt="Logo"
               className="w-full h-full object-contain"
                />
            </div>
          </div>

          {/* Certificate Main Grid */}
          <div className="flex flex-1 gap-8">
            
            {/* Left sidebar: Barangay Officials */}
            <div className="w-64 border-r-2 border-blue-900 pr-5 flex flex-col font-sans select-none text-[11px] leading-relaxed">
              <div className="text-center py-2 bg-blue-900 text-white rounded-md font-bold uppercase mb-4 text-[10px] tracking-wider">
                Barangay Council
              </div>
              
              <div className="text-center mb-4">
                <p className="font-extrabold text-blue-950 uppercase text-xs">{settings.barangayCaptain}</p>
                <p className="text-[10px] text-amber-600 font-bold tracking-tight uppercase">Barangay Captain</p>
              </div>

              <div className="space-y-3">
                {settings.councilors.map((c, i) => (
                  <div key={i} className="border-b border-dashed border-slate-200 pb-1.5 min-h-[30px]">
                    <p className="font-bold text-slate-800">{c.replace(/^(Kagawad|SK Chairman)\s+/, '')}</p>
                    <p className="text-[9px] text-slate-400 font-semibold uppercase">{c.startsWith('SK') ? 'SK Chairman' : 'Kagawad / Councilor'}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t-2 border-blue-900 space-y-3">
                {settings.secretaries.map((sec, i) => (
                  <div key={i}>
                    <p className="font-bold text-slate-800">{sec}</p>
                    <p className="text-[9px] text-slate-400 font-semibold uppercase">Barangay Secretary</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right side: Body Text */}
            <div className="flex-1 pl-4 flex flex-col justify-between">
              <div>
                <div className="text-center mt-4 mb-8">
                  <h1 className="text-3xl font-extrabold text-blue-900 uppercase tracking-widest font-sans underline decoration-amber-500 decoration-2 underline-offset-8">
                    Barangay Clearance
                  </h1>
                </div>

                <div className="space-y-5 text-sm leading-relaxed text-justify text-slate-800 font-serif">
                  <p className="font-sans font-bold text-xs uppercase text-slate-500 tracking-wider">To Whom It May Concern:</p>
                  
                  <p>
                    This is to certify that <span className="font-bold text-base text-slate-950 underline underline-offset-2 uppercase">{printRequest.fullName}</span>, 
                    of legal age, <span className="font-bold">{printRequest.civilStatus.toLowerCase()}</span>, a citizen of the Philippines, is a 
                    bonafide resident of <span className="font-semibold underline underline-offset-2">{printRequest.address}</span>, located within the territorial jurisdiction of this Barangay.
                  </p>

                  <p>
                    According to the records of this office, <span className="font-bold text-slate-900">{printRequest.fullName.split(' ')[0]}</span> is a person of 
                    good moral character, peaceful, law-abiding, and active citizen of this community. He/She has not been convicted of any crime or misdemeanor, and 
                    has no pending derogatory or administrative case record filed against him/her in the Barangay Lupon Tagapamayapa.
                  </p>

                  <p>
                    This certification is being issued upon his/her request in connection with his/her application for:
                  </p>
                  
                  <div className="my-4 py-2 px-6 bg-slate-50 border border-slate-100 rounded-md font-sans text-center font-extrabold text-sm text-blue-950 uppercase tracking-wider select-all">
                    {printRequest.purpose}
                  </div>

                  <p>
                    Issued this <span className="font-bold">{new Date(printRequest.approvedAt || '').getDate()}th</span> day of 
                    {' '}<span className="font-bold">{new Date(printRequest.approvedAt || '').toLocaleString('default', { month: 'long' })}</span>, 
                    <span className="font-bold">{new Date(printRequest.approvedAt || '').getFullYear()}</span> at the Office of Barangay {settings.barangayName}.
                  </p>
                </div>
              </div>

              {/* Signatures & Footer info */}
              <div className="mt-12">
                <div className="flex justify-between items-end mb-10">
                  {/* Left Thumbmark area
                  <div className="w-28 text-center select-none font-sans">
                    <div className="w-24 h-24 border border-slate-300 rounded-md mx-auto mb-1 bg-slate-50" />
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Applicant's Thumbmark</p>
                  </div> */}

                  {/* Dynamic Seal and info */}
                  <div className="w-24 h-24 border-2 border-red-600 rounded-full flex items-center justify-center relative select-none opacity-80 rotate-[-12deg] z-10 font-sans border-dashed">
                    <div className="text-[8px] font-black text-red-600 text-center uppercase tracking-tight">
                      BARANGAY SEAL<br/>
                  
                      <span className="text-[7px]">DRY SEAL APPROVED</span>
                    </div>
                  </div>

                  {/* Right Captain signature placeholder */}
                  <div className="w-60 text-center font-sans">
                    <div className="h-10 relative">
                      {/* Fake stylized digital script signature overlay */}
                      <span className="absolute inset-x-0 bottom-0 text-slate-400 font-mono text-xs select-none opacity-30 italic">
                      
                      </span>
                    </div>
                    <div className="border-t-2 border-slate-800 font-bold uppercase text-slate-900 text-xs py-1">
                      {settings.barangayCaptain}
                    </div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Punong Barangay / Captain</p>
                  </div>
                </div>

                {/* Receipts Details box */}
                <div className="border-t border-slate-300 pt-3 flex justify-between font-sans text-[10px] uppercase font-bold text-slate-500 select-all">
                  <div>
                    <span className="text-slate-400">ID Reference:</span> {printRequest.id}
                  </div>
                  <div>
                    <span className="text-slate-400">Presented ID:</span> {printRequest.idType} ({printRequest.idNumber})
                  </div>
                  <div>
                    <span className="text-slate-400">O.R. No:</span> {printRequest.orNumber}
                  </div>
                  <div>
                    <span className="text-slate-400">Amount Paid:</span> ₱{printRequest.amountPaid}.00
                  </div>
                </div>
              </div>

            </div>

          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-800">
      
      {/* Navigation Topbar */}
      <nav className="bg-white border-b border-slate-100 shadow-xs sticky top-0 z-40 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-indigo-900 text-white rounded-xl flex items-center justify-center font-bold font-mono text-base shadow-sm">
            B
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
              Barangay {settings.barangayName}
              <span className="bg-indigo-50 text-indigo-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase border border-indigo-100">Portal Admin</span>
            </h1>
            <p className="text-[10.5px] text-slate-400 uppercase font-bold tracking-wider">{settings.cityMunicipality}</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right hidden md:block">
            <p className="text-xs font-bold text-slate-800">{adminUser.username}</p>
            <p className="text-[10px] text-slate-400 font-medium uppercase font-mono">{adminUser.role}</p>
          </div>
          <div className="h-6 w-px bg-slate-200 hidden md:block" />
          
          <button
            onClick={() => setPanelView(panelView === 'dashboard' ? 'settings' : 'dashboard')}
            className={`p-2 rounded-xl transition-all ${panelView === 'settings' ? 'bg-indigo-50 text-indigo-800 font-semibold' : 'text-slate-500 hover:bg-slate-100'}`}
            title="Barangay Configuration"
          >
            <Settings size={20} />
          </button>

          <button
            onClick={onLogout}
            className="p-2 cursor-pointer rounded-xl text-red-500 hover:bg-red-50 transition-colors"
            title="Log Out Security Session"
          >
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      {/* Main Admin Content wrap */}
      <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
        
        {/* VIEW 1: Settings Configurator panel */}
        {panelView === 'settings' ? (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-slate-100 shadow-md p-6 md:p-10 max-w-4xl mx-auto"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-5 mb-6">
              <div>
                <h1 className="text-xl font-extrabold text-slate-800 flex items-center gap-2">
                  <Building className="text-indigo-900" size={24} /> Barangay Settings & Secretariat Setup
                </h1>
                <p className="text-xs text-slate-400 mt-1">Configure official clearance templates, council structures, and processing fee constraints.</p>
              </div>
              <button
                onClick={() => setPanelView('dashboard')}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-colors"
              >
                Exit settings
              </button>
            </div>

            {showSettingsSuccess && (
              <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl text-sm font-semibold flex items-center gap-2">
                <CheckCircle2 size={16} /> Barangay configuration saved successfully. Official clearance certificates will immediately reflect these changes.
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="settingBrgyName" className="block text-sm font-bold text-slate-700 mb-1">Barangay Name</label>
                  <input
                    type="text"
                    id="settingBrgyName"
                    value={editSettings.barangayName}
                    onChange={(e) => setEditSettings({ ...editSettings, barangayName: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 outline-hidden"
                  />
                </div>

                <div>
                  <label htmlFor="settingCaptain" className="block text-sm font-bold text-slate-700 mb-1">Punong Barangay (Captain)</label>
                  <input
                    type="text"
                    id="settingCaptain"
                    value={editSettings.barangayCaptain}
                    onChange={(e) => setEditSettings({ ...editSettings, barangayCaptain: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 outline-hidden"
                  />
                </div>

                <div>
                  <label htmlFor="settingMunicipality" className="block text-sm font-bold text-slate-700 mb-1">City / Municipality</label>
                  <input
                    type="text"
                    id="settingMunicipality"
                    value={editSettings.cityMunicipality}
                    onChange={(e) => setEditSettings({ ...editSettings, cityMunicipality: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 outline-hidden"
                  />
                </div>

                <div>
                  <label htmlFor="settingProvince" className="block text-sm font-bold text-slate-700 mb-1">Province</label>
                  <input
                    type="text"
                    id="settingProvince"
                    value={editSettings.province}
                    onChange={(e) => setEditSettings({ ...editSettings, province: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 outline-hidden"
                  />
                </div>

                <div>
                  <label htmlFor="settingFee" className="block text-sm font-bold text-slate-700 mb-1">Default Clearance Processing Fee (₱)</label>
                  <input
                    type="number"
                    id="settingFee"
                    value={editSettings.clearanceFee}
                    onChange={(e) => setEditSettings({ ...editSettings, clearanceFee: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 outline-hidden font-mono"
                    min="0"
                  />
                </div>

                <div>
                  <label htmlFor="settingEmail" className="block text-sm font-bold text-slate-700 mb-1">Support Email Address</label>
                  <input
                    type="email"
                    id="settingEmail"
                    value={editSettings.contactEmail}
                    onChange={(e) => setEditSettings({ ...editSettings, contactEmail: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 outline-hidden"
                  />
                </div>
              </div>

              {/* Barangay Council Editor */}
              <div className="border-t border-slate-100 pt-6 space-y-4">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-800">Council Members (Kagawads)</h3>
                  <p className="text-[11px] text-slate-400">List of active councilors visible on the official certificate side margins.</p>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Kagawad Robert Rivera"
                    value={newCouncilor}
                    onChange={(e) => setNewCouncilor(e.target.value)}
                    className="flex-1 px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={addCouncilor}
                    className="bg-indigo-900 hover:bg-indigo-950 text-white font-bold px-4 rounded-xl flex items-center justify-center cursor-pointer gap-1 transition-colors"
                  >
                    <Plus size={16} /> Add Councilor
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-4">
                  {editSettings.councilors.map((councilor, i) => (
                    <div key={i} className="flex items-center justify-between p-3 border border-slate-100 bg-slate-50/50 rounded-xl">
                      <span className="text-sm font-medium text-slate-800">{councilor}</span>
                      <button
                        type="button"
                        onClick={() => removeCouncilor(i)}
                        className="text-red-500 hover:text-red-700 p-1 rounded-md hover:bg-red-50 cursor-pointer"
                        title="Delete council member"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  className="bg-blue-800 hover:bg-blue-900 text-white font-bold px-8 py-3 rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  Save Barangay Changes
                </button>
              </div>
            </form>
          </motion.div>
        ) : (
          /* VIEW 2: Standard Admin Dashboard with metrics & tables */
          <>
            {/* Dynamic Metric Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              
              <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider font-mono">Total Submitted</span>
                  <h3 className="text-2xl font-black text-slate-800 mt-1">{totalCount}</h3>
                  <p className="text-xs text-slate-500 mt-1">Incoming applications</p>
                </div>
                <div className="p-3 bg-blue-50 text-blue-800 rounded-2xl">
                  <LayoutDashboard size={24} />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-amber-500 font-extrabold uppercase tracking-wider font-mono">Pending Review</span>
                  <h3 className="text-2xl font-black text-amber-600 mt-1">{pendingCount}</h3>
                  <p className="text-xs text-slate-500 mt-1">Requires official audit</p>
                </div>
                <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
                  <Clock size={24} />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-emerald-600 font-extrabold uppercase tracking-wider font-mono">Approved & Issued</span>
                  <h3 className="text-2xl font-black text-emerald-600 mt-1">{approvedCount}</h3>
                  <p className="text-xs text-slate-500 mt-1">Cleared certification</p>
                </div>
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                  <CheckCircle2 size={24} />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-red-500 font-extrabold uppercase tracking-wider font-mono">Disapproved Requests</span>
                  <h3 className="text-2xl font-black text-red-600 mt-1">{rejectedCount}</h3>
                  <p className="text-xs text-slate-500 mt-1">Failed grounds/criteria</p>
                </div>
                <div className="p-3 bg-red-50 text-red-600 rounded-2xl">
                  <XCircle size={24} />
                </div>
              </div>

            </div>

            {/* Quick stats and SVGs */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Analytics Summary */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-5 flex flex-col md:col-span-2">
                <h3 className="text-xs font-black text-slate-400 font-mono uppercase tracking-wider mb-4">Request Demographics by Purpose</h3>
                <div className="space-y-3.5 flex-1 flex flex-col justify-center">
                  {purposeStats.slice(0, 4).map((stat, i) => (
                    <div key={i}>
                      <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                        <span>{stat.name}</span>
                        <span>{stat.count} requests ({stat.percent}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-indigo-900 h-full rounded-full transition-all duration-500"
                          style={{ width: `${stat.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  {purposeStats.length === 0 && (
                    <p className="text-xs text-slate-400 text-center italic py-10">No clearance records loaded to calculate trends.</p>
                  )}
                </div>
              </div>

              {/* Fee collection overview */}
              <div className="bg-gradient-to-br from-indigo-950 to-blue-900 rounded-2xl border border-indigo-900 shadow-md p-6 text-white flex flex-col justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] text-indigo-300 font-extrabold uppercase tracking-wider font-mono">Total Collection Turnover</span>
                  <h1 className="text-3xl font-black tracking-tight mt-1 text-amber-400">₱{totalRevenue.toLocaleString()}.00</h1>
                  <p className="text-[11px] text-indigo-200">Local Treasury funds acquired through processed Clearance applications</p>
                </div>

                <div className="mt-6 pt-4 border-t border-indigo-800/40 grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[9px] text-indigo-300 uppercase font-bold tracking-tight">Voter Ratio</span>
                    <p className="text-xs font-bold text-white mt-0.5">
                      {Math.round((requests.filter(r => r.voterStatus === 'Registered').length / (totalCount || 1)) * 100)}% Voters
                    </p>
                  </div>
                  <div>
                    <span className="text-[9px] text-indigo-300 uppercase font-bold tracking-tight">Active Base Fee</span>
                    <p className="text-xs font-bold text-white mt-0.5">₱{settings.clearanceFee}.00 / issue</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Main Interactive Table & Filter Box */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-md overflow-hidden">
              
              {/* Filter controls bar */}
              <div className="p-4 md:p-6 border-b border-slate-100 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  
                  {/* Tab Selector */}
                  <div className="flex gap-1.5 p-1 bg-slate-100 rounded-xl self-start">
                    <button 
                      onClick={() => setActiveTab('all')}
                      className={`px-4 py-2 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${activeTab === 'all' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      All Requests ({totalCount})
                    </button>
                    <button 
                      onClick={() => setActiveTab('Pending')}
                      className={`px-4 py-2 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${activeTab === 'Pending' ? 'bg-amber-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      Pending ({pendingCount})
                    </button>
                    <button 
                      onClick={() => setActiveTab('Approved')}
                      className={`px-4 py-2 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${activeTab === 'Approved' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      Approved ({approvedCount})
                    </button>
                    <button 
                      onClick={() => setActiveTab('Rejected')}
                      className={`px-4 py-2 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${activeTab === 'Rejected' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      Rejected ({rejectedCount})
                    </button>
                  </div>

                  {/* Search Query */}
                  <div className="relative w-full md:w-80">
                    <Search className="absolute left-3.5 top-3.5 text-slate-400" size={17} />
                    <input
                      type="text"
                      placeholder="Search resident, reference, or ID..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-900 rounded-xl outline-hidden text-sm transition-all shadow-inner/5"
                    />
                  </div>

                </div>

                {/* Secondary Filters Dropdowns */}
                <div className="flex flex-wrap gap-3 items-center pt-2">
                  <div className="flex items-center space-x-1 text-xs text-slate-400 font-bold uppercase tracking-wider font-mono">
                    <Filter size={13} />
                    <span>Quick Filter:</span>
                  </div>

                  {/* Purpose Dropdown */}
                  <select
                    value={purposeFilter}
                    onChange={(e) => setPurposeFilter(e.target.value)}
                    className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white outline-hidden cursor-pointer"
                  >
                    <option value="All">All Purposes</option>
                    {uniquePurposes.map((pOpt) => (
                      <option key={pOpt} value={pOpt}>{pOpt}</option>
                    ))}
                  </select>

                  {/* Voter Status Dropdown */}
                  <select
                    value={voterFilter}
                    onChange={(e) => setVoterFilter(e.target.value)}
                    className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white outline-hidden cursor-pointer"
                  >
                    <option value="All">All Voter Status</option>
                    <option value="Registered">Registered Voter</option>
                    <option value="Not Registered">Not Registered / Guest</option>
                  </select>

                  {/* Clear filter button if custom ones are active */}
                  {(purposeFilter !== 'All' || voterFilter !== 'All' || searchQuery) && (
                    <button
                      onClick={() => {
                        setPurposeFilter('All');
                        setVoterFilter('All');
                        setSearchQuery('');
                      }}
                      className="text-xs font-bold text-red-500 hover:text-red-700 cursor-pointer bg-red-50 transition-colors px-3 py-1.5 rounded-lg border border-red-100"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>

              </div>

              {/* Data Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 select-none text-[11px] font-black uppercase text-slate-400 tracking-wider">
                      <th className="py-4 px-6">Reference ID</th>
                      <th className="py-4 px-6 animate-pulse">Resident Name</th>
                      <th className="py-4 px-6">Date Filed</th>
                      <th className="py-4 px-6">Reason/Purpose</th>
                      <th className="py-4 px-6">Status</th>
                      <th className="py-4 px-6 text-right min-w-[170px]">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence mode="popLayout">
                      {filteredRequests.map((req) => (
                        <motion.tr
                          key={req.id}
                          layout
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors group cursor-pointer"
                          onClick={() => setSelectedRequest(req)}
                        >
                          <td className="py-4.5 px-6 font-mono text-xs font-extrabold text-indigo-950">
                            {req.id}
                          </td>
                          <td className="py-4.5 px-6 font-bold text-slate-800">
                            {req.fullName}
                          </td>
                          <td className="py-4.5 px-6 text-xs text-slate-400 font-mono">
                            {new Date(req.createdAt).toLocaleDateString(undefined, {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </td>
                          <td className="py-4.5 px-6 text-xs text-slate-500 max-w-[180px] break-all">
                            {req.purpose}
                          </td>
                          <td className="py-4.5 px-6">
                            <span className={`inline-flex items-center gap-1 text-[10.5px] font-extrabold px-2.5 py-1 rounded-full uppercase border ${
                              req.status === 'Approved' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
                              req.status === 'Rejected' ? 'bg-red-50 border-red-100 text-red-600' :
                              'bg-amber-50 border-amber-200 text-amber-700'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                req.status === 'Approved' ? 'bg-emerald-600' :
                                req.status === 'Rejected' ? 'bg-red-500' :
                                'bg-amber-500'
                              }`} />
                              {req.status}
                            </span>
                          </td>
                          <td className="py-4.5 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex justify-end items-center gap-1.5 flex-nowrap min-w-[170px]">
                              <button
                                onClick={() => setSelectedRequest(req)}
                                className="p-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg shadow-sm transition-all cursor-pointer"
                                title="View Request Details"
                              >
                                <Eye size={15} />
                              </button>
                              
                              {req.status === 'Approved' ? (
                                <button
                                  onClick={() => setPrintRequest(req)}
                                  className="px-3 py-1.5 bg-blue-800 hover:bg-blue-900 border border-blue-900 text-white font-extrabold text-xs rounded-lg inline-flex items-center gap-1 transition-all shadow-sm hover:shadow-md cursor-pointer"
                                  title="Print Barangay Clearance Certificate"
                                >
                                  <FileText size={13} /> Clearance
                                </button>
                              ) : req.status === 'Pending' ? (
                                <button
                                  onClick={() => {
                                    setSelectedRequest(req);
                                    setIsProcessing(true);
                                  }}
                                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-lg transition-all shadow-sm cursor-pointer"
                                  title="Approve / Reject"
                                >
                                  Audit Form
                                </button>
                              ) : (
                                <button
                                  disabled
                                  className="px-3 py-1.5 select-none bg-slate-100 text-slate-400 font-bold text-xs rounded-lg cursor-not-allowed border border-slate-200"
                                >
                                  Closed
                                </button>
                              )}

                              <button
                                onClick={(e) => handleDelete(e, req.id)}
                                className="p-2 border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 rounded-lg shadow-sm transition-all cursor-pointer"
                                title="Delete Clearance Request"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>

                    {filteredRequests.length === 0 && (
                      <tr>
                        <td colSpan={6} className="text-center py-16 text-slate-400 italic">
                          No clearance applications match the selected status or filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

            </div>

          </>
        )}

      </main>

      {/* DETAIL DRAWER / SLIDE-OUT PANEL */}
      <AnimatePresence>
        {selectedRequest && !printRequest && (
          <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
            
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setSelectedRequest(null);
                setIsProcessing(false);
              }}
              className="absolute inset-0 bg-black transition-opacity cursor-pointer"
            />

            {/* Slider container */}
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-xl md:max-w-2xl bg-white h-full shadow-2xl flex flex-col z-10"
            >
              
              {/* Drawer Header */}
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider font-mono">{selectedRequest.id}</span>
                  <h2 className="text-lg font-bold text-slate-800">{selectedRequest.fullName}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => handleDelete(e, selectedRequest.id)}
                    className="p-2 border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-350 rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
                    title="Delete Clearance Request"
                  >
                    <Trash2 size={15} />
                    <span>Delete Record</span>
                  </button>
                  <button
                    onClick={() => {
                      setSelectedRequest(null);
                      setIsProcessing(false);
                    }}
                    className="bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 p-2 rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>

              {/* Drawer Body Area */}
              <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
                
                {/* Status Indicator Banner */}
                <div className={`p-4 rounded-xl flex items-center justify-between border ${
                  selectedRequest.status === 'Approved' ? 'bg-emerald-50 border-emerald-100 text-emerald-900' :
                  selectedRequest.status === 'Rejected' ? 'bg-red-50 border-red-100 text-red-900' :
                  'bg-amber-50 border-amber-100 text-amber-900 animate-pulse'
                }`}>
                  <span className="text-xs font-bold leading-none flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${
                      selectedRequest.status === 'Approved' ? 'bg-emerald-600' :
                      selectedRequest.status === 'Rejected' ? 'bg-red-500' :
                      'bg-amber-500'
                    }`} />
                    Status: {selectedRequest.status}
                  </span>

                  {selectedRequest.status === 'Approved' && (
                    <button
                      onClick={() => setPrintRequest(selectedRequest)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-lg shadow-xs cursor-pointer inline-flex items-center gap-1"
                    >
                      <Printer size={13} /> Print Certificate
                    </button>
                  )}
                </div>

                {/* Grid details */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="border border-slate-100 bg-slate-50/30 p-3.5 rounded-xl">
                    <span className="text-[9.5px] text-slate-400 font-extrabold uppercase font-mono tracking-wide">Purpose</span>
                    <p className="text-sm font-semibold text-slate-800 mt-1">{selectedRequest.purpose}</p>
                  </div>
                  <div className="border border-slate-100 bg-slate-50/30 p-3.5 rounded-xl">
                    <span className="text-[9.5px] text-slate-400 font-extrabold uppercase font-mono tracking-wide">Voter Status</span>
                    <p className="text-sm font-semibold text-slate-800 mt-1">{selectedRequest.voterStatus}</p>
                  </div>
                  <div className="border border-slate-100 bg-slate-50/30 p-3.5 rounded-xl">
                    <span className="text-[9.5px] text-slate-400 font-extrabold uppercase font-mono tracking-wide">Date of Birth</span>
                    <p className="text-sm font-semibold text-slate-800 mt-1">{selectedRequest.dateOfBirth}</p>
                  </div>
                  <div className="border border-slate-100 bg-slate-50/30 p-3.5 rounded-xl">
                    <span className="text-[9.5px] text-slate-400 font-extrabold uppercase font-mono tracking-wide">Gender / Civil Status</span>
                    <p className="text-sm font-semibold text-slate-800 mt-1">{selectedRequest.gender} / {selectedRequest.civilStatus}</p>
                  </div>
                  <div className="border border-slate-100 bg-slate-50/30 p-3.5 rounded-xl">
                    <span className="text-[9.5px] text-slate-400 font-extrabold uppercase font-mono tracking-wide">Years of Residency</span>
                    <p className="text-sm font-semibold text-slate-800 mt-1">{selectedRequest.yearsOfResidency} Years</p>
                  </div>
                  <div className="border border-slate-100 bg-slate-50/30 p-3.5 rounded-xl">
                    <span className="text-[9.5px] text-slate-400 font-extrabold uppercase font-mono tracking-wide">Presented Identification</span>
                    <p className="text-sm font-semibold text-slate-800 mt-1 truncate" title={`${selectedRequest.idType} (${selectedRequest.idNumber})`}>
                      {selectedRequest.idType} ({selectedRequest.idNumber})
                    </p>
                  </div>
                </div>

                <div className="border border-slate-100 bg-slate-50/30 p-4 rounded-xl space-y-2">
                  <span className="text-[9.5px] text-slate-400 font-extrabold uppercase font-mono tracking-wide">Contact Details</span>
                  <div className="flex flex-col gap-1.5 text-xs text-slate-700">
                    <p className="flex items-center gap-1.5"><Phone size={13} className="text-slate-400" /> {selectedRequest.contactNumber}</p>
                    <p className="flex items-center gap-1.5"><Mail size={13} className="text-slate-400" /> {selectedRequest.email}</p>
                    <p className="flex items-center gap-1.5"><Building size={13} className="text-slate-400" /> {selectedRequest.address}</p>
                  </div>
                </div>

                {/* Uploaded ID Panel */}
                <div className="border border-slate-150 rounded-xl overflow-hidden shadow-xs">
                  <div className="p-3.5 bg-slate-50 border-b border-slate-100 text-xs font-extrabold text-slate-600 font-mono tracking-wider flex justify-between items-center">
                    <span>Uploaded Location Proof ID Image</span>
                    {selectedRequest.idAttachmentSize && <span className="text-slate-400 font-normal">{selectedRequest.idAttachmentSize}</span>}
                  </div>
                  <div className="bg-slate-100 flex items-center justify-center p-3">
                    {selectedRequest.idAttachmentUrl ? (
                      <div className="max-w-full rounded-lg overflow-hidden border border-slate-200 shadow-xs max-h-[300px]">
                        <img 
                          src={selectedRequest.idAttachmentUrl} 
                          alt="Presented Resident ID Identity" 
                          className="w-full h-full object-contain max-h-[300px]"
                        />
                      </div>
                    ) : (
                      <div className="text-center py-10">
                        <Lock size={32} className="text-slate-300 mx-auto mb-2" />
                        <p className="text-xs text-slate-400 italic">No Identity Attachment graphic provided.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Audit notes and results */}
                {selectedRequest.status === 'Approved' && (
                  <div className="p-4 bg-emerald-50/30 border border-emerald-100 rounded-xl space-y-2">
                    <h4 className="text-xs font-bold text-emerald-800 uppercase font-mono tracking-wider">Processed Clearance Credentials</h4>
                    <div className="grid grid-cols-2 gap-3 text-xs text-emerald-950 font-semibold">
                      <p>O.R. Code: <span className="font-mono text-slate-800">{selectedRequest.orNumber}</span></p>
                      <p>Turnover Fee Paid: <span className="font-mono text-slate-800">₱{selectedRequest.amountPaid}.00</span></p>
                      <p className="col-span-2">Approved By: <span className="text-slate-800">{selectedRequest.approvedBy}</span></p>
                      <p className="col-span-2">Approved On: <span className="text-slate-800">{new Date(selectedRequest.approvedAt || '').toLocaleString()}</span></p>
                    </div>
                  </div>
                )}

                {selectedRequest.status === 'Rejected' && (
                  <div className="p-4 bg-red-50 text-red-950 border border-red-100 rounded-xl space-y-1">
                    <h4 className="text-xs font-bold text-red-700 uppercase font-mono tracking-wider">Rejection Grounds</h4>
                    <p className="text-xs font-medium leading-relaxed">{selectedRequest.rejectionReason}</p>
                  </div>
                )}

                {/* Process Dialog options */}
                {isProcessing && selectedRequest.status === 'Pending' && (
                  <div className="border-t border-slate-150 pt-5 space-y-4">
                    <h3 className="text-sm font-extrabold text-slate-800">Perform Official Action</h3>

                    <div className="grid grid-cols-1 gap-4">
                      {/* Approve fields */}
                      <div className="border border-slate-200 rounded-xl p-4 bg-emerald-50/20 text-slate-800 space-y-3">
                        <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-widest font-mono flex items-center gap-1">
                          <CheckCircle2 size={14} /> Action A: Issue & Clear Request
                        </h4>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">Receipt O.R. Number (Optional)</label>
                            <input
                              type="text"
                              placeholder="Auto-Generates if blank"
                              value={orNumber}
                              onChange={(e) => setOrNumber(e.target.value)}
                              className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg outline-hidden focus:ring-1 focus:ring-blue-600 bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">Clearance Fee (₱)</label>
                            <input
                              type="number"
                              value={amountPaid}
                              onChange={(e) => setAmountPaid(Number(e.target.value))}
                              className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg outline-hidden focus:ring-1 focus:ring-blue-600 bg-white"
                              min="0"
                            />
                          </div>
                        </div>

                        <button
                          onClick={() => handleApprove(selectedRequest.id)}
                          className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer"
                        >
                          Approve and Create Certificate
                        </button>
                      </div>

                      {/* Reject fields */}
                      <div className="border border-slate-200 rounded-xl p-4 bg-red-50/20 text-slate-800 space-y-3">
                        <h4 className="text-xs font-bold text-red-700 uppercase tracking-widest font-mono flex items-center gap-1">
                          <XCircle size={14} /> Action B: Returned / Disapproved Grounds
                        </h4>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">Disapproval / Correction Requirements Details</label>
                          <textarea
                            rows={2}
                            placeholder="Reason for return (mismatch of proof of address, unreadable photo ID, etc.)"
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg outline-hidden focus:ring-1 focus:ring-red-600 bg-white"
                          />
                        </div>

                        <button
                          onClick={() => handleReject(selectedRequest.id)}
                          disabled={!rejectionReason.trim()}
                          className={`w-full py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${rejectionReason.trim() ? 'bg-red-600 hover:bg-red-700 text-white shadow-sm' : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'}`}
                        >
                          Disapprove Application
                        </button>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* Drawer Footer controls */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between gap-3">
                {selectedRequest.status === 'Pending' && !isProcessing && (
                  <button
                    onClick={() => setIsProcessing(true)}
                    className="flex-1 bg-indigo-900 hover:bg-indigo-950 text-white font-bold text-sm py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer text-center"
                  >
                    Auditing Clearance Form
                  </button>
                )}
                
                {isProcessing && (
                  <button
                    onClick={() => setIsProcessing(false)}
                    className="flex-1 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-sm py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer text-center"
                  >
                    Cancel audit action
                  </button>
                )}

                <button
                  onClick={() => {
                    setSelectedRequest(null);
                    setIsProcessing(false);
                  }}
                  className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold px-5 text-sm py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Close Panel
                </button>
              </div>

            </motion.div>

          </div>
        )}
      </AnimatePresence>

      {/* CUSTOM CONFIRM DELETION MODAL - FIXED with handleConfirmDelete */}
      <AnimatePresence>
        {deleteConfirmId && (
          <div className="fixed inset-0 z-[60] overflow-hidden flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirmId(null)}
              className="absolute inset-0 bg-black cursor-pointer"
            />
            
            {/* Modal Box */}
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white rounded-2xl max-w-sm md:max-w-md w-full p-6 shadow-2xl z-10 space-y-4 border border-slate-100"
            >
              <div className="flex items-center gap-3 text-red-600">
                <div className="p-2.5 bg-red-50 rounded-xl">
                  <AlertTriangle size={24} />
                </div>
                <h3 className="text-base font-extrabold text-slate-800">Confirm Deletion</h3>
              </div>
              
              <p className="text-xs text-slate-500 leading-relaxed">
                Are you sure you want to permanently delete clearance request with ID <span className="font-mono font-bold text-red-700">{deleteConfirmId}</span>? This action is irreversible and the request information will be removed from your database.
              </p>
              
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(null)}
                  className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete} // FIXED: Using the new handler
                  className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer text-center"
                >
                  Yes, Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}