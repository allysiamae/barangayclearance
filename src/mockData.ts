/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ClearanceRequest, BarangaySettings } from './types';

export const DEFAULT_SETTINGS: BarangaySettings = {
  barangayName: "Namalpalan",
  cityMunicipality: "Magsingal",
  province: "Ilocos Sur",
  barangayCaptain: "Hon. Ernesto T. Ramos",
  secretaries: ["Maria Corazon Tecson", "Andres Bonifacio Jr."],
  councilors: [
    "Kagawad Juan Dela Cruz",
    "Kagawad Elena Santos",
    "Kagawad Roberto Reyes",
    "Kagawad Cynthia Alcantara",
    "Kagawad Ricardo Lim",
    "Kagawad Sofia Gonzales",
    "SK Chairman Joshua Peralta"
  ],
  clearanceFee: 80,
  contactEmail: "info@namalpalanmagsingal.gov.ph",
  contactPhone: "+63 (077) 722-1234"
};

export const INITIAL_REQUESTS: ClearanceRequest[] = [
  {
    id: "BRGY-2026-6081",
    fullName: "Jonathan David Alcantara",
    address: "Unit 1205, Sapphire Heights, Emerald Avenue, San Antonio",
    contactNumber: "+63 917 123 4567",
    email: "j.alcantara@gmail.com",
    purpose: "Employment",
    dateOfBirth: "1994-08-15",
    gender: "Male",
    civilStatus: "Single",
    yearsOfResidency: 4,
    idType: "Unified Multi-Purpose ID (UMID)",
    idNumber: "UMID-4112-901844-3",
    voterStatus: "Registered",
    status: "Pending",
    createdAt: "2026-06-01T10:30:00Z",
    idAttachmentName: "umid_card_front.jpg",
    idAttachmentSize: "324 KB"
  },
  {
    id: "BRGY-2026-6012",
    fullName: "Maria Clara Lopez-Dizon",
    address: "45-A Pearl Street, San Antonio, Pasig City",
    contactNumber: "+63 920 888 2211",
    email: "clara.dizon@outlook.com",
    purpose: "Business Requirement",
    dateOfBirth: "1988-12-03",
    gender: "Female",
    civilStatus: "Married",
    yearsOfResidency: 12,
    idType: "Philippine Passport",
    idNumber: "P9812423A",
    voterStatus: "Registered",
    status: "Approved",
    createdAt: "2026-05-28T14:15:00Z",
    approvedAt: "2026-05-29T09:30:00Z",
    approvedBy: "Maria Corazon Tecson (Secretary)",
    orNumber: "OR-2026-98122",
    amountPaid: 80,
    remarks: "Cleared for Business Permit Application. Complete documentation verified.",
    idAttachmentName: "passport_bio.jpg",
    idAttachmentSize: "512 KB"
  },
  {
    id: "BRGY-2026-5991",
    fullName: "Fernando 'Nanding' Cabahug",
    address: "12 Joy Street, San Antonio, Pasig City",
    contactNumber: "+63 909 333 4455",
    email: "fcabahug45@yahoo.com",
    purpose: "Financial Assistance",
    dateOfBirth: "1955-03-24",
    gender: "Male",
    civilStatus: "Widowed",
    yearsOfResidency: 28,
    idType: "Senior Citizen ID",
    idNumber: "SC-Pasig-88219",
    voterStatus: "Registered",
    status: "Approved",
    createdAt: "2026-05-24T08:20:00Z",
    approvedAt: "2026-05-24T11:00:00Z",
    approvedBy: "Hon. Raymond S. Lising (Captain)",
    orNumber: "OR-2026-97994",
    amountPaid: 0, // Waived fee for Senior Citizens
    remarks: "Waived clearance fee for Senior Citizen. Verified resident of 28 years.",
    idAttachmentName: "sr_citizen_id.png",
    idAttachmentSize: "215 KB"
  },
  {
    id: "BRGY-2026-5812",
    fullName: "Kristine Joy Mendoza",
    address: "Block 8, Lot 14, San Antonio Relocation Area",
    contactNumber: "+63 945 777 8123",
    email: "kristine.joy@gmail.com",
    purpose: "Local Identification",
    dateOfBirth: "2001-10-15",
    gender: "Female",
    civilStatus: "Single",
    yearsOfResidency: 1,
    idType: "Student ID",
    idNumber: "STUD-Pasig-2021-098",
    voterStatus: "Not Registered",
    status: "Rejected",
    createdAt: "2026-05-15T16:45:00Z",
    rejectionReason: "Proof of address mismatch. The submitted utility bills indicate a different Barangay (Pineda, Pasig). Please verify your address and re-submit.",
    idAttachmentName: "school_id.png",
    idAttachmentSize: "180 KB"
  },
  {
    id: "BRGY-2026-6102",
    fullName: "Mark Anthony Sy",
    address: "Penthouse C, Gold Loop Towers, Escriva Drive, San Antonio",
    contactNumber: "+63 918 999 0000",
    email: "markanthonysy@gmail.com",
    purpose: "Travel Abroad",
    dateOfBirth: "1991-05-19",
    gender: "Male",
    civilStatus: "Single",
    yearsOfResidency: 3,
    idType: "PhilID (National ID)",
    idNumber: "1192-3814-9901-8273",
    voterStatus: "Not Registered",
    status: "Pending",
    createdAt: "2026-06-02T22:15:00Z",
    idAttachmentName: "national_id_front.jpg",
    idAttachmentSize: "420 KB"
  }
];

export function getStoredSettings(): BarangaySettings {
  const data = localStorage.getItem('barangay_settings');
  if (data) {
    try {
      return JSON.parse(data);
    } catch (e) {
      return DEFAULT_SETTINGS;
    }
  }
  return DEFAULT_SETTINGS;
}

export function saveStoredSettings(settings: BarangaySettings) {
  localStorage.setItem('barangay_settings', JSON.stringify(settings));
}

export function getStoredRequests(): ClearanceRequest[] {
  const data = localStorage.getItem('clearance_requests');
  if (data) {
    try {
      return JSON.parse(data);
    } catch (e) {
      return INITIAL_REQUESTS;
    }
  }
  return INITIAL_REQUESTS;
}

export function saveStoredRequests(requests: ClearanceRequest[]) {
  localStorage.setItem('clearance_requests', JSON.stringify(requests));
}

export function generateReferenceNumber(): string {
  const randNum = Math.floor(1000 + Math.random() * 9000);
  const currentYear = new Date().getFullYear();
  return `BRGY-${currentYear}-${randNum}`;
}
