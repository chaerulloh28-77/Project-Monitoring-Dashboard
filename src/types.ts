export type SAPStatus = 'Not Yet' | 'Submit' | 'Approval Release' | 'UP' | 'NY';
export type AreaType = 'Jabo 1' | 'Jabo 2' | 'Jabo 3';
export type NetworkStatus = 'In Progress' | 'Done' | 'Teco Done' | 'NY Start' | 'Not Started';
export type POStatus = 'Not Yet' | 'Submit' | 'Approval' | 'Release' | 'RELEASED' | 'N/A' | 'Pending';
export type WorkStatus = 'Done' | 'Progress' | 'Not Yet' | 'Half Taken';
export type COActivityStatus = 'Done' | 'On Going' | 'Not Yet';
export type COType = 'FO' | 'Coax' | 'Fo & Coax' | 'Completed' | 'On Plan';
export type ProjectStatus = 'Open' | 'Closed';
export type PriorityLevel = 'P1' | 'P2' | 'P3';

export interface ProjectMaterial {
  statusApproval?: string;
  nomorMR?: string;
  materialAllocation?: string;
  panjangRelokasi?: number; // Panjang Relokasi (Meter)
  kebutuhanKabelFO?: number; // Total Kebutuhan Kabel FO (Meter)
  kebutuhanKabelCoax?: number; // Total Kebutuhan Kabel Coax (Meter)
  // Handhole (HH)
  hh60x60?: number;
  hh80x80?: number;
  hh100x100?: number;
  hh110x110?: number;
  hh120x120?: number;
  // Handbox (HB)
  hb60x60?: number;
  hb80x80?: number;
  hb100x100?: number;
  hb110x110?: number;
  hb120x120?: number;
  // Manhole (MH)
  mh60x60?: number;
  mh80x80?: number;
  mh100x100?: number;
  mh110x110?: number;
  mh120x120?: number;
  bcac0001Coax800?: number;
  bcac0002Coax500?: number;
  bcaf00001Fo96F?: number;
  bcaf00010Fo12Core?: number;
  bcaf00013Fo144Core?: number;
  bcaf00014Fo2CoreFlat?: number;
  bcaf00017Fo24Core?: number;
  bcaf00020Fo288Core?: number;
  bcaf00022Fo48Core?: number;
  bcaf00024Fo96Core?: number;
  bfocl0001Closure288?: number;
  bfocl0020Closure12?: number;
  bfocl0021Closure144?: number;
  bfocl0022Closure24?: number;
  bfocl0024Closure48?: number;
  bfocl0026Closure96?: number;
}

export interface ProjectItem {
  id: string;
  projectDefinition: string;
  projectDescription: string;
  vendorName: string;
  sap: SAPStatus;
  sapSubmitDate?: string; // Tanggal Submit SAP (YYYY-MM-DD atau DD/MM/YYYY)
  sapReleaseDate?: string; // Tanggal Release SAP (YYYY-MM-DD atau DD/MM/YYYY)
  area: AreaType;
  networkActivityStatus: NetworkStatus;
  poStatus: POStatus;
  poReleaseDate?: string; // Tanggal Release PO (YYYY-MM-DD atau DD/MM/YYYY)
  labourStatusSAP: WorkStatus;
  materialStatusSAP: WorkStatus;
  civilWork: WorkStatus;
  progressConstruction?: number; // Persentase Progress Construction (0 - 100%)
  cablePull: WorkStatus;
  years: number; // 2025 or 2026
  months?: string; // Jan, Feb, etc.
  terminationDate?: string; // e.g. 25/09/2026
  coActivity: COActivityStatus;
  planPhaseFO: number;
  phaseCompletedFO: number;
  coType: COType;
  projectStatus: ProjectStatus;
  updateRemarks: string;
  panjangRelokasi?: number; // Manual input: Panjang Relokasi (Meter)
  kebutuhanKabelFO?: number; // Manual input: Kebutuhan Kabel FO (Meter)
  kebutuhanKabelCoax?: number; // Manual input: Kebutuhan Kabel Coax (Meter)
  // Kebutuhan Handhole (HH)
  hh60x60?: number;
  hh80x80?: number;
  hh100x100?: number;
  hh110x110?: number;
  hh120x120?: number;
  // Kebutuhan Handbox (HB)
  hb60x60?: number;
  hb80x80?: number;
  hb100x100?: number;
  hb110x110?: number;
  hb120x120?: number;
  // Kebutuhan Manhole (MH)
  mh60x60?: number;
  mh80x80?: number;
  mh100x100?: number;
  mh110x110?: number;
  mh120x120?: number;
  priority?: PriorityLevel; // Priority P1, P2, P3
  material?: ProjectMaterial;
  createdAt?: string;
  updatedAt?: string;
}

export interface Header1Metrics {
  totalProjects: number;
  year2025: number;
  year2026: number;
  jabo1: number;
  jabo2: number;
  jabo3: number;
}

export interface Header2Metrics {
  sapUp: number; // Release / UP count
  sapNY: number; // Not Yet count
  sapSubmit?: number; // Submit count
  sapApprovalRelease?: number; // Approval Release count
  sapNotYet?: number; // Not Yet count
  statusClosed: number;
  statusOpen: number;
  phaseDone: number;
  phasePlan: number;
  phaseRemaining: number;
}

export interface Header3Metrics {
  coDone: number;
  coOnGoing: number;
  coNotYet: number;
}

export interface Header4Metrics {
  coTypeFO: number;
  coTypeCoax: number;
  coTypeFoCoax: number;
  coTypeOnPlan: number;
  totalCableLength: number;
  totalClosures: number;
}

export interface FilterState {
  search: string;
  area: string;
  sap: string;
  year: string;
  projectStatus: string;
  coActivity: string;
  coType: string;
  vendor: string;
  civilWork: string;
  cablePull: string;
  priority?: string;
  poStatus?: string;
}
