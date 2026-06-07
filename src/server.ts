/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

// Load environment variables
dotenv.config();

let workingDir = process.cwd();
try {
  const metaUrl = (import.meta as any).url;
  if (metaUrl) {
    workingDir = path.dirname(fileURLToPath(metaUrl));
  }
} catch (e) {
  // Fallback if __dirname is globally present
  if (typeof __dirname !== 'undefined') {
    workingDir = __dirname;
  }
}

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// ==========================================
// IN-MEMORY DATA STORE
// ==========================================
interface ISettings {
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

interface IRequest {
  id: string;
  fullName: string;
  address: string;
  contactNumber: string;
  email: string;
  purpose: string;
  customPurpose?: string;
  dateOfBirth: string;
  gender: string;
  civilStatus: string;
  yearsOfResidency: number;
  idType: string;
  idNumber: string;
  voterStatus: string;
  createdAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  orNumber?: string;
  amountPaid?: number;
  rejectionReason?: string;
  approvedAt?: string;
  approvedBy?: string;
  remarks?: string;
  idAttachmentName?: string;
  idAttachmentSize?: string;
  idAttachmentUrl?: string;
}

const DEFAULT_SETTINGS: ISettings = {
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

const INITIAL_REQUESTS: IRequest[] = [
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
    createdAt: "2026-06-01T10:30:00Z"
  }
];

let inMemorySettings: ISettings = { ...DEFAULT_SETTINGS };
let inMemoryRequests: IRequest[] = [...INITIAL_REQUESTS];

// ==========================================
// SECTOR API ROUTING GATEWAY
// ==========================================

// 1. Settings CRUD Endpoint
app.get('/api/settings', async (req, res) => {
  try {
    return res.json(inMemorySettings);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to load settings', details: err.message });
  }
});

app.post('/api/settings', async (req, res) => {
  try {
    const updatedSettings = req.body;
    inMemorySettings = { ...updatedSettings };
    return res.json(inMemorySettings);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update settings', details: err.message });
  }
});

// 2. Clearances CRUD Endpoint (Fetch all)
app.get('/api/requests', async (req, res) => {
  try {
    return res.json([...inMemoryRequests].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve clearance applications', details: err.message });
  }
});

// 3. File Clearance Application Endpoint (Insert single)
app.post('/api/requests', async (req, res) => {
  try {
    const payload = req.body;
    inMemoryRequests.unshift(payload);
    return res.status(201).json(payload);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to submit clearance application', details: err.message });
  }
});

// 4. Verification & Audit Signoff Endpoint (Update status/receipts)
app.put('/api/requests/:id', async (req, res) => {
  try {
    const targetId = req.params.id;
    const patchPayload = req.body;

    const idx = inMemoryRequests.findIndex(r => r.id === targetId);
    if (idx === -1) {
      return res.status(404).json({ error: `Request with ref ${targetId} not found` });
    }

    inMemoryRequests[idx] = { ...inMemoryRequests[idx], ...patchPayload };
    return res.json(inMemoryRequests[idx]);

  } catch (err: any) {
    res.status(500).json({ error: 'Failed to audit clearance application data', details: err.message });
  }
});

// 5. Delete Clearance Application Endpoint (Delete single)
app.delete('/api/requests/:id', async (req, res) => {
  try {
    const targetId = req.params.id;
    const idx = inMemoryRequests.findIndex(r => r.id === targetId);
    if (idx === -1) {
      return res.status(404).json({ error: `Request with ref ${targetId} not found` });
    }
    inMemoryRequests.splice(idx, 1);
    return res.json({ success: true, message: `Request ${targetId} permanently deleted.` });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to delete clearance application', details: err.message });
  }
});

// ==========================================
// FRONTEND STATIC VITE MIDDLEWARE ROUTER
// ==========================================
async function bootstrap() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Start the server
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n🚀  [Server Running] Barangay Clearance Portal Backend on http://localhost:${PORT}`);
    console.log('💡  [Database Mode] Pure In-Memory + Browser LocalStorage persistence activated.');
  });
}

bootstrap().catch(err => {
  console.error("Failed to bootstrap the backend server:", err);
});
