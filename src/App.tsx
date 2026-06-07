/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building, ChevronRight, Award, FileSearch, ShieldAlert,
  ClipboardCopy, Check, AlertTriangle, ArrowLeft, ArrowUpRight,
  Printer, CheckCircle2, XCircle, Clock, MapPin, Contact, Mail, Info
} from 'lucide-react';
import { ClearanceRequest, BarangaySettings, AdminCredentials } from './types';
import { 
  getStoredSettings, 
  saveStoredSettings, 
  getStoredRequests, 
  saveStoredRequests 
} from './mockData';
import ResidentForm from './components/ResidentForm';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'submit_request' | 'admin_login' | 'admin_dashboard'>('landing');
  const [requests, setRequests] = useState<ClearanceRequest[]>([]);
  const [settings, setSettings] = useState<BarangaySettings>(getStoredSettings());
  const [adminUser, setAdminUser] = useState<AdminCredentials | null>(null);

  // States for landing page features
  const [trackingId, setTrackingId] = useState('');
  const [trackingResult, setTrackingResult] = useState<ClearanceRequest | null>(null);
  const [trackingError, setTrackingError] = useState('');
  
  // Successful submission receipt view trigger
  const [submittedRequest, setSubmittedRequest] = useState<ClearanceRequest | null>(null);

  // Initialize and load persistent localized storage
  useEffect(() => {
    setRequests(getStoredRequests());
    setSettings(getStoredSettings());
  }, []);

  // Update Settings handler
  const handleUpdateSettings = (newSettings: BarangaySettings) => {
    setSettings(newSettings);
    saveStoredSettings(newSettings);
  };

  // Add search/update item handler
  const handleUpdateRequest = (id: string, updatedFields: Partial<ClearanceRequest>) => {
    const updated = requests.map(req => {
      if (req.id === id) {
        return { ...req, ...updatedFields };
      }
      return req;
    });
    setRequests(updated);
    saveStoredRequests(updated);

    // Update current active trackers/modal state
    if (trackingResult && trackingResult.id === id) {
      setTrackingResult({ ...trackingResult, ...updatedFields });
    }
  };

  // FIXED: Add delete request handler
  const handleDeleteRequest = (id: string) => {
    console.log('Deleting request with ID:', id);
    
    // Filter out the deleted request
    const updatedRequests = requests.filter(req => req.id !== id);
    setRequests(updatedRequests);
    saveStoredRequests(updatedRequests);
    
    // If the tracking result is the deleted request, clear it
    if (trackingResult && trackingResult.id === id) {
      setTrackingResult(null);
      setTrackingId('');
    }
    
    // Optional: Show success notification
    // You can add a toast notification here if you want
  };

  // Submission handler from the form
  const handleFormSubmitSuccess = (newRequest: ClearanceRequest) => {
    const updated = [newRequest, ...requests];
    setRequests(updated);
    saveStoredRequests(updated);
    
    // Switch to Receipt success screen
    setSubmittedRequest(newRequest);
    setCurrentView('landing');
  };

  // Resident Tracking Status lookup
  const handleTrackRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setTrackingError('');
    setTrackingResult(null);

    if (!trackingId.trim()) {
      setTrackingError('Please enter a valid Reference Number.');
      return;
    }

    const trimmed = trackingId.trim().toUpperCase();
    const found = requests.find(r => r.id === trimmed || r.id.endsWith(trimmed));

    if (found) {
      setTrackingResult(found);
    } else {
      setTrackingError('No record found with that Reference Number. Verify spelling (e.g. BRGY-2026-6081).');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col justify-between font-sans">
      
      {/* Dynamic Main Routing Container */}
      <div className="flex-1 w-full px-4 py-8 md:py-12">
        <AnimatePresence mode="wait">
          
          {/* THE PRIMARY LANDING VIEW */}
          {currentView === 'landing' && !submittedRequest && (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-5xl mx-auto space-y-8"
            >
              {/* Main Branding Header banner */}
              <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-8 md:p-14 text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none select-none">
                  <Building size={200} />
                </div>
                
                <div className="max-w-2xl space-y-4">
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold px-3 py-1 bg-white/10 text-blue-200 uppercase tracking-widest rounded-full">
                    <Award size={13} className="text-amber-400" /> Official Barangay Clearance Services
                  </span>
                  
                  <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-none">
                    Barangay <span className="text-amber-400">{settings.barangayName}</span> Portal
                  </h1>
                  
                  <p className="text-sm md:text-base text-blue-100 leading-relaxed max-w-lg">
                    Submit digital application requests for official Barangay certificates. Fast-tracked verification, digital receipt tracking, and streamlined administrative clearances.
                  </p>
                </div>
              </div>

              {/* Grid Options Layout */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Option 1: Submission Form */}
                <div className="bg-white rounded-2xl border border-slate-100 p-6 md:p-8 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div className="space-y-4">
                    <div className="w-12 h-12 bg-blue-50 text-blue-800 rounded-2xl flex items-center justify-center font-bold">
                      <Check className="stroke-[3]" size={22} />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-800">Clearance Request Form</h2>
                      <p className="text-xs text-slate-400 font-medium py-1">PUBLIC FORM APPLICATION</p>
                      <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                        Access our three-step digital application workspace. Upload location credentials and select processing parameters securely.
                      </p>
                    </div>

                    <div className="p-3.5 bg-slate-50 rounded-xl space-y-1.5 text-[11px] text-slate-500 font-medium">
                      <p className="flex items-center gap-2"><MapPin size={13} className="text-indigo-800 shrink-0" /> Residence status proof required</p>
                      <p className="flex items-center gap-2"><Award size={13} className="text-indigo-800 shrink-0" /> Government ID documentation verification</p>
                      <p className="flex items-center gap-2"><Info size={13} className="text-indigo-800 shrink-0" /> standard local processing: ₱{settings.clearanceFee}.00 cost</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setCurrentView('submit_request')}
                    className="w-full bg-blue-800 hover:bg-blue-900 text-white font-bold py-3 px-4 rounded-xl shadow-xs hover:shadow-md flex items-center justify-center gap-1.5 mt-6 transition-all cursor-pointer text-sm"
                  >
                    File New Application <ArrowUpRight size={16} />
                  </button>
                </div>

                {/* Option 2: Admin Office */}
                <div className="bg-white rounded-2xl border border-slate-100 p-6 md:p-8 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div className="space-y-4">
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-900 rounded-2xl flex items-center justify-center font-bold">
                      <Building size={20} />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-800">Administrative Office</h2>
                      <p className="text-xs text-indigo-600 font-bold tracking-tight uppercase py-1">SECURED COUNCIL CONSOLE</p>
                      <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                        Secure interface workspace reserved for authorized Punong Barangay, Secretaries, and local officials for request processing, revenue review, and template parameters.
                      </p>
                    </div>

                    <div className="p-3.5 bg-slate-50 rounded-xl block text-[11px] text-slate-500 space-y-1.5 font-medium">
                      <p className="flex items-center gap-2"><CheckCircle2 size={13} className="text-indigo-900 shrink-0" /> Interactive clearance auditing dashboard</p>
                      <p className="flex items-center gap-2"><Printer size={13} className="text-indigo-900 shrink-0" /> High-contrast official certificate printing</p>
                      <p className="flex items-center gap-2"><Building size={13} className="text-indigo-900 shrink-0" /> Council officials customization configs</p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (adminUser) {
                        setCurrentView('admin_dashboard');
                      } else {
                        setCurrentView('admin_login');
                      }
                    }}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-800 font-bold py-3 px-4 rounded-xl shadow-xs flex items-center justify-center gap-1.5 mt-6 transition-all cursor-pointer text-sm"
                  >
                    Access Officers Portal <ChevronRight size={16} />
                  </button>
                </div>

              </div>

              {/* Online Tracking Widget */}
              <div className="bg-white rounded-2xl border border-slate-150 p-6 md:p-8 shadow-md">
                <div className="flex items-center space-x-2 text-slate-800 font-bold border-b border-slate-100 pb-3 mb-4">
                  <FileSearch size={20} className="text-blue-800" />
                  <h2>Online Request Status Tracker</h2>
                </div>

                <p className="text-xs text-slate-500 mb-4 max-w-xl">
                  Submitted an application? Paste your unique reference receipt ID below (e.g. <span className="font-mono font-bold text-blue-900 select-all">BRGY-2026-6012</span>) to track its vetting status dynamically.
                </p>

                <form onSubmit={handleTrackRequest} className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    placeholder="Enter Reference Number (e.g., BRGY-2026-XXXX)"
                    value={trackingId}
                    onChange={(e) => setTrackingId(e.target.value)}
                    className="flex-1 px-4 py-2.5 border border-slate-200 outline-hidden focus:border-blue-800 focus:ring-1 focus:ring-blue-600/20 rounded-xl font-mono text-sm uppercase"
                  />
                  <button
                    type="submit"
                    className="bg-indigo-900 hover:bg-indigo-950 text-white font-bold px-6 py-2.5 rounded-xl text-xs sm:text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    Track Clearance
                  </button>
                </form>

                {trackingError && (
                  <p className="text-xs text-red-500 font-semibold mt-3 flex items-center">
                    <AlertTriangle size={14} className="mr-1 shrink-0" /> {trackingError}
                  </p>
                )}

                {/* TRACKING TIMELINE DISPLAY */}
                {trackingResult && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-6 border border-slate-150 rounded-xl p-5 md:p-6 bg-slate-50/50 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-[10px] text-slate-400 font-extrabold uppercase font-mono">{trackingResult.id}</span>
                        <h4 className="text-sm font-extrabold text-slate-800">{trackingResult.fullName}</h4>
                      </div>
                      <span className={`inline-flex items-center gap-1 self-start text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase border ${
                        trackingResult.status === 'Approved' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' :
                        trackingResult.status === 'Rejected' ? 'bg-red-50 border-red-100 text-red-600' :
                        'bg-amber-50 border-amber-200 text-amber-700'
                      }`}>
                        {trackingResult.status}
                      </span>
                    </div>

                    {/* Vetting Timeline */}
                    <div className="flex flex-col sm:flex-row gap-6 relative justify-between py-2">
                      
                      {/* Step 1: Submission */}
                      <div className="flex gap-3 sm:flex-col sm:items-center sm:text-center flex-1">
                        <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                          1
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">Application Filed</p>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                            {new Date(trackingResult.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {/* Step 2: Audit Review */}
                      <div className="flex gap-3 sm:flex-col sm:items-center sm:text-center flex-1">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow-sm ${
                          trackingResult.status !== 'Pending' ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white animate-pulse'
                        }`}>
                          2
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">Vetting Process</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {trackingResult.status === 'Pending' ? 'Active Review' : 'Vetting Completed'}
                          </p>
                        </div>
                      </div>

                      {/* Step 3: Closed Output */}
                      <div className="flex gap-3 sm:flex-col sm:items-center sm:text-center flex-1">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow-sm ${
                          trackingResult.status === 'Approved' ? 'bg-emerald-600 text-white' :
                          trackingResult.status === 'Rejected' ? 'bg-red-600 text-white' :
                          'bg-slate-200 text-slate-400'
                        }`}>
                          3
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">Final Outcome</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {trackingResult.status === 'Approved' ? 'Ready for Pickup' :
                             trackingResult.status === 'Rejected' ? 'Application Returned' :
                             'Pending Signoff'}
                          </p>
                        </div>
                      </div>

                    </div>

                    {/* Vetting Information Feedback */}
                    {trackingResult.status === 'Approved' && (
                      <div className="p-4 bg-emerald-50 text-emerald-950 border border-emerald-100 rounded-xl space-y-1.5 text-xs">
                        <p className="font-bold">✓ Clearance Issued and Approved!</p>
                        <p className="leading-relaxed text-emerald-800">
                          Please proceed to the Barangay Hall Administration window to collect your official physical copy.
                        </p>
                        <div className="pt-2 border-t border-emerald-900/10 grid grid-cols-2 gap-2 text-[11px] font-semibold text-slate-600">
                          <p>O.R. No: <span className="font-mono font-bold text-slate-800">{trackingResult.orNumber}</span></p>
                          <p>Amount Due: <span className="font-mono font-bold text-slate-800">₱{trackingResult.amountPaid}.00</span></p>
                        </div>
                      </div>
                    )}

                    {trackingResult.status === 'Rejected' && (
                      <div className="p-4 bg-red-50 text-red-950 border border-red-100 rounded-xl space-y-1 text-xs">
                        <p className="font-bold flex items-center text-red-700"><ShieldAlert size={14} className="mr-1 shrink-0" /> Application Correction Required</p>
                        <p className="leading-relaxed text-red-900">
                          Grounds: <span className="italic font-medium">"{trackingResult.rejectionReason}"</span>
                        </p>
                        <p className="text-[10px] mt-2 text-slate-400">Please lodge a new clearance application incorporating the corrections mentioned above.</p>
                      </div>
                    )}

                    {trackingResult.status === 'Pending' && (
                      <div className="p-4 bg-slate-100 border border-slate-200 rounded-xl text-xs space-y-1">
                        <p className="font-bold text-slate-700">⌛ System Verification in Progress</p>
                        <p className="text-slate-500 leading-relaxed">
                          Your clearance application is presently in queue with local administrators. Please hold your reference ID securely and check back in a few hours.
                        </p>
                      </div>
                    )}

                  </motion.div>
                )}
              </div>

            </motion.div>
          )}

          {/* SYSTEM APPLICATION RECEIPT SUCCESS SCREEN */}
          {submittedRequest && (
            <motion.div
              key="receipt"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden"
            >
              <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-8 text-center text-white relative">
                <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 size={32} className="text-white" />
                </div>
                <h2 className="text-xl md:text-2xl font-black">Application Successfully Lodged!</h2>
                <p className="text-xs text-emerald-100 mt-1 uppercase font-semibold tracking-wider font-mono">Reference No: {submittedRequest.id}</p>
              </div>

              <div className="p-6 md:p-10 space-y-6">
                
                <div className="space-y-1 text-center py-2">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase font-mono tracking-wider">Assigned Reference Key</span>
                  <div className="text-2xl font-black text-slate-900 tracking-tight font-mono p-3 bg-slate-50 rounded-xl border border-dashed border-slate-200 select-all flex items-center justify-center gap-2">
                    {submittedRequest.id}
                  </div>
                  <p className="text-[11px] text-slate-400 italic">Copy this code immediately. Use it in the landing page tracker to monitor validation status.</p>
                </div>

                <div className="border border-slate-100 rounded-2xl p-5 space-y-3.5 text-xs">
                  <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                    <Info size={14} className="text-emerald-600" /> Vetting & Processing Next Steps:
                  </h3>
                  <div className="space-y-2.5 text-slate-600 leading-relaxed">
                    <p className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0 mt-2" />
                      Our secretariat reviews applications on standard timetrees (typically 1 business day).
                    </p>
                    <p className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0 mt-2" />
                      Make sure to bring your actual credential (<span className="font-bold font-mono">{submittedRequest.idType}</span> No. <span className="font-bold font-mono">{submittedRequest.idNumber}</span>) for visual verification upon pickup.
                    </p>
                    <p className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0 mt-2" />
                      A standard processing fee of <span className="font-bold text-slate-800">₱{settings.clearanceFee}.00</span> is due upon collection at the local treasury branch.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-500 border-t border-slate-100 pt-6">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-mono pb-0.5">Applicant</span>
                    <p className="text-slate-800">{submittedRequest.fullName}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-mono pb-0.5">Purpose</span>
                    <p className="text-slate-800">{submittedRequest.purpose}</p>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => {
                      setSubmittedRequest(null);
                    }}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-xl text-center text-sm cursor-pointer transition-all border border-slate-200"
                  >
                    Done / Back to Portal
                  </button>
                  
                  <button
                    onClick={() => {
                      // Set reference tracking and close
                      setTrackingId(submittedRequest.id);
                      setSubmittedRequest(null);
                      // Trigger automatic tracking view click
                      const found = requests.find(r => r.id === submittedRequest.id);
                      if (found) {
                        setTrackingResult(found);
                      }
                    }}
                    className="flex-1 bg-indigo-900 hover:bg-indigo-950 text-white font-bold py-3 px-4 rounded-xl text-center text-sm cursor-pointer transition-all shadow-sm"
                  >
                    Track Status Now
                  </button>
                </div>

              </div>
            </motion.div>
          )}

          {/* VIEW: REQUEST FORM SUBMISSION WORKSPACE */}
          {currentView === 'submit_request' && (
            <motion.div
              key="submit_request"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <ResidentForm 
                settings={settings}
                onSubmitSuccess={handleFormSubmitSuccess} 
                onGoBack={() => setCurrentView('landing')}
              />
            </motion.div>
          )}

          {/* VIEW: ADMIN LOGIN GATEWAY */}
          {currentView === 'admin_login' && (
            <motion.div
              key="admin_login"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <AdminLogin 
                settings={settings}
                onLoginSuccess={(authedAdmin) => {
                  setAdminUser(authedAdmin);
                  setCurrentView('admin_dashboard');
                }}
                onGoBack={() => setCurrentView('landing')}
              />
            </motion.div>
          )}

          {/* VIEW: ADMIN SECURE DASHBOARD WORKSPACE - FIXED: Added onDeleteRequest prop */}
          {currentView === 'admin_dashboard' && adminUser && (
            <motion.div
              key="admin_dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <AdminDashboard 
                requests={requests}
                settings={settings}
                onUpdateRequest={handleUpdateRequest}
                onUpdateSettings={handleUpdateSettings}
                onLogout={() => {
                  setAdminUser(null);
                  setCurrentView('landing');
                }}
                onDeleteRequest={handleDeleteRequest} // FIXED: Added missing prop
                adminUser={adminUser}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Styled Human Footer */}
      <footer className="py-6 border-t border-slate-100 bg-white text-center text-[11px] text-slate-400 font-medium select-none uppercase font-mono tracking-widest mt-8">
        <div>
          Official Barangay Clearance Issuing Network © {new Date().getFullYear()} • All Rights Reserved
        </div>
        <div className="text-[10px] text-indigo-505 font-bold text-indigo-900/30 mt-1">
          Barangay {settings.barangayName}, {settings.cityMunicipality}, {settings.province}
        </div>
      </footer>

    </div>
  );
}