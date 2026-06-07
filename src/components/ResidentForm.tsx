/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, MapPin, Contact, FileText, CheckCircle, 
  Upload, HelpCircle, ArrowRight, ArrowLeft, ClipboardCheck,
  AlertCircle, ShieldCheck, Mail, Phone, Calendar, Heart, Award
} from 'lucide-react';
import { ClearanceRequest, BarangaySettings } from '../types';
import { generateReferenceNumber } from '../mockData';

interface ResidentFormProps {
  settings: BarangaySettings;
  onSubmitSuccess: (request: ClearanceRequest) => void;
  onGoBack: () => void;
}

const CONSTANT_PURPOSES = [
  "Employment (Local)",
  "Employment (Abroad)",
  "Business Requirement / Permit",
  "Local Identification (ID Application)",
  "Financial Assistance / Social Pension",
  "Police / NBI Clearance Requirement",
  "Scholarship / Postal ID",
  "Travel / Passport Application",
  "Bank Account Opening",
  "Other"
];

const CONSTANT_IDS = [
  "National ID (PhilID / ePhilID)",
  "Philippine Passport",
  "Social Security System (SSS) ID",
  "Unified Multi-Purpose ID (UMID)",
  "Driver's License",
  "Senior Citizen ID",
  "Postal ID",
  "Voter's ID",
  "Student ID (Active Enrollment)",
  "Other Government Issued ID"
];

export default function ResidentForm({ settings, onSubmitSuccess, onGoBack }: ResidentFormProps) {
  const [step, setStep] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Form states
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [civilStatus, setCivilStatus] = useState<'Single' | 'Married' | 'Widowed' | 'Separated'>('Single');
  const [yearsOfResidency, setYearsOfResidency] = useState<number | ''>('');
  const [voterStatus, setVoterStatus] = useState<'Registered' | 'Not Registered'>('Registered');

  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [purpose, setPurpose] = useState(CONSTANT_PURPOSES[0]);
  const [customPurpose, setCustomPurpose] = useState('');

  const [idType, setIdType] = useState(CONSTANT_IDS[0]);
  const [idNumber, setIdNumber] = useState('');
  const [idFile, setIdFile] = useState<{ name: string; size: string; url: string } | null>(null);

  // Validation
  const validateStep = (currentStep: number) => {
    const newErrors: Record<string, string> = {};

    if (currentStep === 1) {
      if (!fullName.trim()) newErrors.fullName = "Full name is required";
      if (!dob) newErrors.dob = "Date of birth is required";
      if (yearsOfResidency === '' || yearsOfResidency < 0) {
        newErrors.yearsOfResidency = "Please enter valid years of residency";
      }
    } else if (currentStep === 2) {
      if (!address.trim()) newErrors.address = "Complete address is required";
      if (!phone.trim()) newErrors.phone = "Contact number is required";
      if (!email.trim()) {
        newErrors.email = "Email address is required";
      } else if (!/\S+@\S+\.\S+/.test(email)) {
        newErrors.email = "Invalid email format";
      }
      if (purpose === 'Other' && !customPurpose.trim()) {
        newErrors.customPurpose = "Please specify your purpose";
      }
    } else if (currentStep === 3) {
      if (!idNumber.trim()) newErrors.idNumber = "ID number is required";
      if (!idFile) {
        newErrors.idFile = "Please upload or auto-generate a valid ID attachment";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setStep(prev => prev - 1);
  };

  // Convert uploaded file to base64
  const processFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
      const sizeString = file.size > 1024 * 1024 ? `${sizeInMB} MB` : `${Math.round(file.size / 1024)} KB`;

      reader.onload = (e) => {
        setIdFile({
          name: file.name,
          size: sizeString,
          url: e.target?.result as string
        });
        setErrors(prev => ({ ...prev, idFile: '' }));
      };
      reader.readAsDataURL(file);
    } else {
      setErrors(prev => ({ ...prev, idFile: 'Only image files (JPG, PNG) are supported' }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  // Auto-generate a beautiful mock identity credential for easy demo testing
  const generateMockID = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 250;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Draw standard Philippine Local ID layout
      const grad = ctx.createLinearGradient(0, 0, 400, 250);
      grad.addColorStop(0, '#1e3a8a');
      grad.addColorStop(1, '#3b82f6');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 400, 250);

      // Card Header
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('REPUBLIC OF THE PHILIPPINES', 20, 35);
      ctx.font = '10px sans-serif';
      ctx.fillText(`PROVINCE OF ${settings.province.toUpperCase()}`, 20, 50);
      ctx.fillText(`MUNICIPALITY OF ${settings.cityMunicipality.toUpperCase()}`, 20, 62);
      ctx.fillText(`BARANGAY ${settings.barangayName.toUpperCase()}`, 20, 74);

      // Gold Seal Ring
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(330, 55, 25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 8px sans-serif';
      ctx.fillText('OFFICIAL', 312, 53);
      ctx.fillText('SEAL', 320, 63);

      // Photo Frame
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.fillRect(20, 95, 90, 110);
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(20, 95, 90, 110);

      // Draw standard human silhouette shape
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(65, 130, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(65, 185, 30, Math.PI, 0);
      ctx.fill();

      // Card Body text details
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('RESIDENT RECORD ID', 130, 110);
      
      ctx.font = '14px sans-serif';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(fullName || 'SAMPLE RESIDENT', 130, 130);

      ctx.font = '9px sans-serif';
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(`ID Type: ${idType}`, 130, 155);
      ctx.fillText(`ID No: ${idNumber || 'PH-2026-X812B'}`, 130, 170);
      ctx.fillText(`Address: ${address ? address.substring(0, 38) + (address.length > 38 ? '...' : '') : 'Barangay Address'}`, 130, 185);
      ctx.fillText(`Voter Status: ${voterStatus}`, 130, 200);

      // Footer line
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.fillRect(0, 225, 400, 25);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 8px sans-serif';
      ctx.fillText('BARANGAY SAN ANTONIO RESIDENT SYSTEM SECURITY FIRST', 20, 240);

      const url = canvas.toDataURL('image/jpeg');
      setIdFile({
        name: `mock_${idType.toLowerCase().replace(/[^a-z0-9]/g, '_')}.jpg`,
        size: '42 KB',
        url: url
      });
      setErrors(prev => ({ ...prev, idFile: '' }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep(3)) {
      const referenceId = generateReferenceNumber();
      const newRequest: ClearanceRequest = {
        id: referenceId,
        fullName: fullName.trim(),
        address: address.trim(),
        contactNumber: phone.trim(),
        email: email.trim(),
        purpose: purpose === 'Other' ? `Other: ${customPurpose}` : purpose,
        dateOfBirth: dob,
        gender,
        civilStatus,
        yearsOfResidency: Number(yearsOfResidency),
        idType,
        idNumber: idNumber.trim(),
        voterStatus,
        status: 'Pending',
        createdAt: new Date().toISOString(),
        idAttachmentName: idFile?.name,
        idAttachmentSize: idFile?.size,
        idAttachmentUrl: idFile?.url
      };

      onSubmitSuccess(newRequest);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
      {/* Banner / Header */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-800 px-6 py-8 md:px-12 text-white relative">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Award size={140} />
        </div>
        <button 
          onClick={onGoBack}
          className="inline-flex items-center text-sm text-blue-200 hover:text-white mb-4 transition-colors font-medium bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full"
        >
          <ArrowLeft size={16} className="mr-1" /> Back to Main
        </button>
        <span className="text-blue-300 text-xs font-bold uppercase tracking-widest bg-blue-950/40 px-3 py-1 rounded-full">
          Public Request Portal
        </span >
        <h1 id="portal-title" className="text-2xl md:text-3xl font-bold tracking-tight mt-2">
          Barangay Resident Clearance Application
        </h1>
        <p className="text-blue-100 text-sm mt-1 max-w-2xl">
          Apply for an official Barangay Clearance certificate online. Secure, efficient, and direct. Standard processing time is 1-2 business days.
        </p>
      </div>

      {/* Step Indicator */}
      <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 md:px-12 flex justify-between items-center text-sm">
        <div className="flex space-x-1 sm:space-x-4">
          <button 
            type="button" 
            onClick={() => step > 1 && setStep(1)}
            disabled={step <= 1}
            className={`flex items-center ${step === 1 ? 'text-blue-800 font-semibold' : 'text-slate-500 cursor-pointer hover:text-slate-700'}`}
          >
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs mr-2 border-2 ${step >= 1 ? 'bg-blue-800 border-blue-800 text-white' : 'border-slate-300 text-slate-500'}`}>1</span>
            <span className="hidden sm:inline">Personal Info</span>
          </button>
          
          <div className="w-4 sm:w-8 h-[2px] bg-slate-200 self-center" />

          <button 
            type="button" 
            onClick={() => step > 2 && setStep(2)}
            disabled={step <= 2}
            className={`flex items-center ${step === 2 ? 'text-blue-800 font-semibold' : 'text-slate-500 ' + (step > 2 ? 'cursor-pointer hover:text-slate-700' : 'cursor-not-allowed')}`}
          >
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs mr-2 border-2 ${step >= 2 ? 'bg-blue-800 border-blue-800 text-white' : 'border-slate-300 text-slate-500'}`}>2</span>
            <span className="hidden sm:inline">Purpose & Contact</span>
          </button>

          <div className="w-4 sm:w-8 h-[2px] bg-slate-200 self-center" />

          <div className={`flex items-center ${step === 3 ? 'text-blue-800 font-semibold' : 'text-slate-500'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs mr-2 border-2 ${step >= 3 ? 'bg-blue-800 border-blue-800 text-white' : 'border-slate-300 text-slate-500'}`}>3</span>
            <span className="hidden sm:inline">ID Certification</span>
          </div>
        </div>
        <div className="text-slate-400 font-mono text-xs font-semibold">
          Step {step} of 3
        </div>
      </div>

      {/* Main Form Body */}
      <form onSubmit={handleSubmit} className="p-6 md:p-12">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div className="flex items-center space-x-2 text-slate-800 font-semibold border-b border-slate-100 pb-2">
                <User size={20} className="text-blue-800" />
                <h2>Personal Information</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label htmlFor="fullName" className="block text-sm font-medium text-slate-700 mb-1">
                    Full Legal Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="fullName"
                    placeholder="e.g. Juan Perez Dela Cruz"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={`w-full px-4.5 py-3 border rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-shadow outline-hidden ${errors.fullName ? 'border-red-500 focus:ring-red-200' : 'border-slate-200'}`}
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-500 mt-1 flex items-center">
                      <AlertCircle size={12} className="mr-1" /> {errors.fullName}
                    </p>
                  )}
                  <p className="text-xs text-slate-400 mt-1">Please enter your complete legal name exactly as printed on your government IDs.</p>
                </div>

                <div>
                  <label htmlFor="dob" className="block text-sm font-medium text-slate-700 mb-1">
                    Date of Birth <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    id="dob"
                    max={new Date().toISOString().split('T')[0]}
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className={`w-full px-4.5 py-3 border rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-hidden ${errors.dob ? 'border-red-500' : 'border-slate-200'}`}
                  />
                  {errors.dob && (
                    <p className="text-xs text-red-500 mt-1 flex items-center">
                      <AlertCircle size={12} className="mr-1" /> {errors.dob}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="gender" className="block text-sm font-medium text-slate-700 mb-1">
                    Gender <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="gender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full px-4.5 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-hidden bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other / Rather Not Say</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="civilStatus" className="block text-sm font-medium text-slate-700 mb-1">
                    Civil Status <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="civilStatus"
                    value={civilStatus}
                    onChange={(e) => setCivilStatus(e.target.value as any)}
                    className="w-full px-4.5 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-hidden bg-white"
                  >
                    <option value="Single">Single</option>
                    <option value="Married">Married</option>
                    <option value="Widowed">Widowed</option>
                    <option value="Separated">Separated</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="yearsOfResidency" className="block text-sm font-medium text-slate-700 mb-1">
                    Years of Residency in Barangay <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    id="yearsOfResidency"
                    placeholder="e.g. 5"
                    min="0"
                    max="100"
                    value={yearsOfResidency}
                    onChange={(e) => setYearsOfResidency(e.target.value === '' ? '' : Number(e.target.value))}
                    className={`w-full px-4.5 py-3 border rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-hidden ${errors.yearsOfResidency ? 'border-red-500' : 'border-slate-200'}`}
                  />
                  {errors.yearsOfResidency && (
                    <p className="text-xs text-red-500 mt-1 flex items-center">
                      <AlertCircle size={12} className="mr-1" /> {errors.yearsOfResidency}
                    </p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Voter Registration Status <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-4">
                    <label className={`flex-1 border rounded-xl p-3.5 flex cursor-pointer items-center justify-between transition-all ${voterStatus === 'Registered' ? 'border-blue-600 bg-blue-50/50 text-blue-900 font-medium' : 'border-slate-200 text-slate-600'}`}>
                      <span className="flex items-center">
                        <input
                          type="radio"
                          name="voterStatus"
                          value="Registered"
                          checked={voterStatus === 'Registered'}
                          onChange={() => setVoterStatus('Registered')}
                          className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500"
                        />
                        Registered Voter in this Barangay
                      </span>
                      <ShieldCheck size={18} className={voterStatus === 'Registered' ? "text-blue-700" : "text-slate-300"} />
                    </label>
                    
                    <label className={`flex-1 border rounded-xl p-3.5 flex cursor-pointer items-center justify-between transition-all ${voterStatus === 'Not Registered' ? 'border-amber-500 bg-amber-50/20 text-amber-900 font-medium' : 'border-slate-200 text-slate-600'}`}>
                      <span className="flex items-center">
                        <input
                          type="radio"
                          name="voterStatus"
                          value="Not Registered"
                          checked={voterStatus === 'Not Registered'}
                          onChange={() => setVoterStatus('Not Registered')}
                          className="mr-3 h-4 w-4 text-amber-600 focus:ring-amber-500"
                        />
                        Not Registered / Youth Resident
                      </span>
                      <HelpCircle size={18} className={voterStatus === 'Not Registered' ? "text-amber-500" : "text-slate-300"} />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  type="button"
                  onClick={handleNext}
                  className="bg-blue-800 hover:bg-blue-900 text-white font-medium px-6 py-2.5 rounded-xl inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  Next Step <ArrowRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div className="flex items-center space-x-2 text-slate-800 font-semibold border-b border-slate-100 pb-2">
                <MapPin size={20} className="text-blue-800" />
                <h2>Barangay Verification & Request Purpose</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label htmlFor="address" className="block text-sm font-medium text-slate-700 mb-1">
                    Complete Address within Barangay <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="address"
                    rows={2}
                    placeholder={`e.g. Unit 302, Greenlane Condo, Diamond St., Barangay ${settings.barangayName}, ${settings.cityMunicipality}`}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className={`w-full px-4.5 py-3 border rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-hidden ${errors.address ? 'border-red-500' : 'border-slate-200'}`}
                  />
                  {errors.address && (
                    <p className="text-xs text-red-500 mt-1 flex items-center">
                      <AlertCircle size={12} className="mr-1" /> {errors.address}
                    </p>
                  )}
                  <p className="text-xs text-slate-400 mt-1">Must be physically located in Barangay {settings.barangayName}. Please provide house/street/building number and subdivision/area.</p>
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1">
                    Contact / Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-4.5 top-3.5 text-slate-400 text-sm font-medium select-none">+63</span>
                    <input
                      type="tel"
                      id="phone"
                      placeholder="917 123 4567"
                      value={phone.replace(/^\+63\s?/, '')}
                      onChange={(e) => setPhone(`+63 ${e.target.value}`)}
                      className={`w-full pl-13 pr-4.5 py-3 border rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-hidden ${errors.phone ? 'border-red-500' : 'border-slate-200'}`}
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-xs text-red-500 mt-1 flex items-center">
                      <AlertCircle size={12} className="mr-1" /> {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    placeholder="e.g. patron@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full px-4.5 py-3 border rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-hidden ${errors.email ? 'border-red-500' : 'border-slate-200'}`}
                  />
                  {errors.email && (
                    <p className="text-xs text-red-500 mt-1 flex items-center">
                      <AlertCircle size={12} className="mr-1" /> {errors.email}
                    </p>
                  )}
                  <p className="text-xs text-slate-400 mt-1">Your approved reference ID and certificate update notifications will be sent here.</p>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="purpose" className="block text-sm font-medium text-slate-700 mb-1">
                    Purpose of Clearance Requirement <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="purpose"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    className="w-full px-4.5 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-hidden bg-white"
                  >
                    {CONSTANT_PURPOSES.map((pOpt) => (
                      <option key={pOpt} value={pOpt}>{pOpt}</option>
                    ))}
                  </select>
                </div>

                {purpose === 'Other' && (
                  <div className="md:col-span-2">
                    <label htmlFor="customPurpose" className="block text-sm font-medium text-slate-700 mb-1">
                      Please specify your custom purpose <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="customPurpose"
                      placeholder="e.g. Bank Loan Application, Scholarship"
                      value={customPurpose}
                      onChange={(e) => setCustomPurpose(e.target.value)}
                      className={`w-full px-4.5 py-3 border rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-hidden ${errors.customPurpose ? 'border-red-500' : 'border-slate-200'}`}
                    />
                    {errors.customPurpose && (
                      <p className="text-xs text-red-500 mt-1 flex items-center">
                        <AlertCircle size={12} className="mr-1" /> {errors.customPurpose}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex justify-between pt-4">
                <button
                  type="button"
                  onClick={handleBack}
                  className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium px-6 py-2.5 rounded-xl inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowLeft size={16} /> Back
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="bg-blue-800 hover:bg-blue-900 text-white font-medium px-6 py-2.5 rounded-xl inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  Next Step <ArrowRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div className="flex items-center space-x-2 text-slate-800 font-semibold border-b border-slate-100 pb-2">
                <ShieldCheck size={20} className="text-blue-800" />
                <h2>Identity Verification & Document Upload</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="idType" className="block text-sm font-medium text-slate-700 mb-1">
                    Presented Government Identification <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="idType"
                    value={idType}
                    onChange={(e) => setIdType(e.target.value)}
                    className="w-full px-4.5 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-hidden bg-white"
                  >
                    {CONSTANT_IDS.map((idOpt) => (
                      <option key={idOpt} value={idOpt}>{idOpt}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="idNumber" className="block text-sm font-medium text-slate-700 mb-1">
                    ID Reference Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="idNumber"
                    placeholder="e.g. CRN-023-8182 or Passport No."
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value)}
                    className={`w-full px-4.5 py-3 border rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-hidden ${errors.idNumber ? 'border-red-500' : 'border-slate-200'}`}
                  />
                  {errors.idNumber && (
                    <p className="text-xs text-red-500 mt-1 flex items-center">
                      <AlertCircle size={12} className="mr-1" /> {errors.idNumber}
                    </p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Proof of Location ID Image Attachment <span className="text-red-500">*</span>
                  </label>

                  <div 
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all relative ${dragActive ? 'border-blue-500 bg-blue-50/30' : 'border-slate-200 bg-slate-50/50'} ${errors.idFile ? 'border-red-300 bg-red-50/10' : ''}`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      id="idAttachment"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    {idFile ? (
                      <div className="flex flex-col items-center">
                        <div className="w-56 h-36 rounded-xl border border-slate-200 overflow-hidden shadow-xs mb-3 bg-slate-100 flex items-center justify-center relative group">
                          <img 
                            src={idFile.url} 
                            alt="Attachment ID Preview" 
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="bg-white text-slate-800 text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm hover:bg-slate-100 cursor-pointer"
                            >
                              Replace Image
                            </button>
                          </div>
                        </div>
                        <p className="text-sm font-medium text-slate-700">{idFile.name}</p>
                        <p className="text-xs text-slate-400 font-mono mt-0.5">{idFile.size}</p>
                        <button
                          type="button"
                          onClick={() => setIdFile(null)}
                          className="text-xs text-red-500 hover:text-red-700 font-medium mt-2 cursor-pointer"
                        >
                          Remove Attachment
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <div className="p-3 bg-white rounded-full shadow-xs border border-slate-100 text-blue-800 mb-3">
                          <Upload size={24} />
                        </div>
                        <p className="text-sm font-medium text-slate-700">
                          Drag and drop your ID image here, or{' '}
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="text-blue-800 hover:underline font-semibold cursor-pointer"
                          >
                            browse files
                          </button>
                        </p>
                        <p className="text-xs text-slate-400 mt-1 max-w-sm">
                          Supports PNG, JPG, or JPEG. Make sure the ID details, name, and address are clearly legible.
                        </p>
                        
                        <div className="relative flex py-4 items-center w-full max-w-sm">
                          <span className="flex-grow border-t border-slate-200"></span>
                          <span className="flex-shrink mx-3 text-slate-400 text-xs font-medium uppercase font-mono tracking-wider">or</span>
                          <span className="flex-grow border-t border-slate-200"></span>
                        </div>

                        <button
                          type="button"
                          onClick={generateMockID}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4.5 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                        >
                          <Award size={14} className="text-blue-800" />
                          Auto-Generate Mock Resident ID Card (For Fast Demo)
                        </button>
                      </div>
                    )}
                  </div>
                  {errors.idFile && (
                    <p className="text-xs text-red-500 mt-1.5 flex items-center justify-center">
                      <AlertCircle size={12} className="mr-1" /> {errors.idFile}
                    </p>
                  )}
                </div>
              </div>

              <div className="p-4 bg-sky-50 border border-sky-100 rounded-xl flex gap-3 text-sky-900 leading-relaxed text-xs">
                <ShieldCheck size={18} className="text-sky-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Privacy & Security Guarantee:</span> Your submitted information, ID number, and digital image attachment are encrypted and securely stored locally. They are exclusively accessible by authorized Barangay Officers for processing this clearance and are automatically deleted based on government document holding guidelines.
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <button
                  type="button"
                  onClick={handleBack}
                  className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium px-6 py-2.5 rounded-xl inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowLeft size={16} /> Back
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-3 rounded-xl inline-flex items-center gap-2 transition-all cursor-pointer shadow-sm hover:shadow-md"
                >
                  <ClipboardCheck size={18} /> Submit Official Application
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </div>
  );
}
