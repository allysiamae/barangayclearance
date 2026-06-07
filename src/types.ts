/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type RequestStatus = 'Pending' | 'Approved' | 'Rejected';

export interface ClearanceRequest {
  id: string; // Reference Number (e.g. BRGY-2026-10023)
  fullName: string;
  address: string;
  contactNumber: string;
  email: string;
  purpose: string;
  customPurpose?: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  civilStatus: 'Single' | 'Married' | 'Widowed' | 'Separated';
  yearsOfResidency: number;
  idType: string;
  idNumber: string;
  voterStatus: 'Registered' | 'Not Registered';
  createdAt: string;
  status: RequestStatus;
  
  // Admin response fields
  orNumber?: string;
  amountPaid?: number;
  rejectionReason?: string;
  approvedAt?: string;
  approvedBy?: string;
  remarks?: string;
  
  // Base64 or mock file representation
  idAttachmentName?: string;
  idAttachmentSize?: string;
  idAttachmentUrl?: string; // Data URL for display
}

export interface BarangaySettings {
  barangayName: string;
  cityMunicipality: string;
  province: string;
  barangayCaptain: string;
  secretaries: string[];
  councilors: string[];
  clearanceFee: number;
  contactEmail: string;
  contactPhone: string;
}

export interface AdminCredentials {
  username: string;
  id: string;
  role: 'Administrator' | 'Secretary' | 'Captain';
}
