import * as XLSX from 'xlsx';
import { ProjectItem } from '../types';
import {
  getPanjangRelokasi,
  getKebutuhanKabelFO,
  getKebutuhanKabelCoax,
  getTotalKebutuhanKabel
} from './materialUtils';
import { calculateProjectPriority } from './priorityUtils';
import { getProjectDatelineInfo } from './dateUtils';
import { getProgressConstruction } from './constructionUtils';

export function exportProjectsToExcel(projects: ProjectItem[], filename = 'Project_Monitoring_Report.xlsx') {
  const wb = XLSX.utils.book_new();

  // ==========================================
  // SHEET 1: Overview & Area Proyek
  // ==========================================
  const sheet1Rows = projects.map((p, idx) => {
    const prio = calculateProjectPriority(p);
    const dateline = getProjectDatelineInfo(p);
    const progressVal = getProgressConstruction(p);
    return {
      'No': idx + 1,
      'Project ID': p.id,
      'Project Definition': p.projectDefinition,
      'Priority': prio.level,
      'Keterangan Priority': prio.reason,
      'Project Description': p.projectDescription,
      'Progress Construction (%)': `${progressVal}%`,
      'Civil Work Status': p.civilWork,
      'Dateline / Tanggal Pemutusan': dateline.dateString,
      'Status Dateline': dateline.statusLabel,
      'Vendor Name': p.vendorName,
      'Area': p.area,
      'Tahun': p.years,
      'Bulan': p.months || '-',
      'Target Selesai': p.terminationDate || '-',
      'Status Proyek': p.projectStatus,
      'Status SAP': p.sap,
      'Status CO Activity': p.coActivity,
      'Tipe CO': p.coType,
      'Panjang Relokasi (m)': getPanjangRelokasi(p),
      'Kebutuhan Kabel FO (m)': getKebutuhanKabelFO(p),
      'Kebutuhan Kabel Coax (m)': getKebutuhanKabelCoax(p),
      'Total Kabel (m)': getTotalKebutuhanKabel(p),
      'Update Remarks': p.updateRemarks || '-'
    };
  });

  const ws1 = XLSX.utils.json_to_sheet(sheet1Rows);
  ws1['!cols'] = [
    { wch: 5 },  // No
    { wch: 14 }, // Project ID
    { wch: 18 }, // Project Definition
    { wch: 10 }, // Priority
    { wch: 28 }, // Keterangan Priority
    { wch: 40 }, // Description
    { wch: 24 }, // Progress Construction %
    { wch: 18 }, // Civil Work Status
    { wch: 26 }, // Dateline
    { wch: 16 }, // Status Dateline
    { wch: 30 }, // Vendor
    { wch: 10 }, // Area
    { wch: 8 },  // Tahun
    { wch: 8 },  // Bulan
    { wch: 15 }, // Target Selesai
    { wch: 14 }, // Status Proyek
    { wch: 12 }, // Status SAP
    { wch: 18 }, // Status CO Activity
    { wch: 14 }, // Tipe CO
    { wch: 18 }, // Panjang Relokasi
    { wch: 18 }, // FO
    { wch: 18 }, // Coax
    { wch: 16 }, // Total
    { wch: 40 }  // Remarks
  ];
  XLSX.utils.book_append_sheet(wb, ws1, 'Overview & Area');

  // ==========================================
  // SHEET 2: Status SAP & Phase Relokasi
  // ==========================================
  const sheet2Rows = projects.map((p, idx) => {
    const plan = p.planPhaseFO || 0;
    const completed = p.phaseCompletedFO || 0;
    const remaining = Math.max(0, plan - completed);
    const progressPercent = plan > 0 ? `${Math.min(100, Math.round((completed / plan) * 100))}%` : '0%';
    const constrProgress = getProgressConstruction(p);

    return {
      'No': idx + 1,
      'Project ID': p.id,
      'Project Definition': p.projectDefinition,
      'Vendor Name': p.vendorName,
      'Area': p.area,
      'Progress Construction (%)': `${constrProgress}%`,
      'Civil Work': p.civilWork,
      'SAP Status (UP / NY)': p.sap,
      'Network Activity Status': p.networkActivityStatus,
      'PO Status': p.poStatus,
      'Labour Status SAP': p.labourStatusSAP,
      'Material Status SAP': p.materialStatusSAP,
      'Plan Phase FO': plan,
      'Phase Completed FO': completed,
      'Sisa Phase FO': remaining,
      'Progres Phase FO (%)': progressPercent,
      'Status Proyek': p.projectStatus,
      'Update Remarks': p.updateRemarks || '-'
    };
  });

  const ws2 = XLSX.utils.json_to_sheet(sheet2Rows);
  ws2['!cols'] = [
    { wch: 5 },  // No
    { wch: 14 }, // Project ID
    { wch: 18 }, // Project Definition
    { wch: 30 }, // Vendor
    { wch: 10 }, // Area
    { wch: 24 }, // Progress Construction %
    { wch: 16 }, // Civil Work
    { wch: 16 }, // SAP
    { wch: 18 }, // Network Status
    { wch: 14 }, // PO Status
    { wch: 16 }, // Labour Status
    { wch: 16 }, // Material Status
    { wch: 14 }, // Plan Phase
    { wch: 18 }, // Phase Completed
    { wch: 14 }, // Sisa Phase
    { wch: 18 }, // Progres %
    { wch: 14 }, // Status Proyek
    { wch: 35 }  // Remarks
  ];
  XLSX.utils.book_append_sheet(wb, ws2, 'SAP & Phase Relokasi');

  // ==========================================
  // SHEET 3: Aktivitas Lapangan (CO Activity)
  // ==========================================
  const sheet3Rows = projects.map((p, idx) => ({
    'No': idx + 1,
    'Project ID': p.id,
    'Project Definition': p.projectDefinition,
    'Project Description': p.projectDescription,
    'Vendor Name': p.vendorName,
    'Area': p.area,
    'Progress Construction (%)': `${getProgressConstruction(p)}%`,
    'Status CO Activity': p.coActivity,
    'Pekerjaan Civil (Civil Work)': p.civilWork,
    'Penarikan Kabel (Cable Pull)': p.cablePull,
    'Target Selesai (Termination Date)': p.terminationDate || '-',
    'Bulan Pelaksanaan': p.months || '-',
    'Tahun': p.years,
    'Panjang Relokasi (m)': getPanjangRelokasi(p),
    'Status Proyek': p.projectStatus,
    'Catatan Progres Lapangan': p.updateRemarks || '-'
  }));

  const ws3 = XLSX.utils.json_to_sheet(sheet3Rows);
  ws3['!cols'] = [
    { wch: 5 },  // No
    { wch: 14 }, // Project ID
    { wch: 18 }, // Project Definition
    { wch: 38 }, // Description
    { wch: 30 }, // Vendor
    { wch: 10 }, // Area
    { wch: 24 }, // Progress Construction %
    { wch: 18 }, // CO Activity
    { wch: 22 }, // Civil Work
    { wch: 22 }, // Cable Pull
    { wch: 20 }, // Target Selesai
    { wch: 16 }, // Bulan
    { wch: 8 },  // Tahun
    { wch: 18 }, // Panjang Relokasi
    { wch: 14 }, // Status
    { wch: 40 }  // Remarks
  ];
  XLSX.utils.book_append_sheet(wb, ws3, 'CO Activity & Lapangan');

  // ==========================================
  // SHEET 4: Material & Logistik Kabel
  // ==========================================
  const sheet4Rows = projects.map((p, idx) => ({
    'No': idx + 1,
    'Project ID': p.id,
    'Project Definition': p.projectDefinition,
    'Vendor Name': p.vendorName,
    'Tipe CO': p.coType,
    'Status Approval Material': p.material?.statusApproval || 'Approved',
    'Nomor MR': p.material?.nomorMR || '-',
    'Alokasi Material / Drum': p.material?.materialAllocation || '-',
    'Panjang Relokasi (Meter)': getPanjangRelokasi(p),
    'Kebutuhan Kabel FO (Meter)': getKebutuhanKabelFO(p),
    'Kebutuhan Kabel Coax (Meter)': getKebutuhanKabelCoax(p),
    'Total Kabel (Meter)': getTotalKebutuhanKabel(p),
    'FO 96F (m)': p.material?.bcaf00001Fo96F || p.material?.bcaf00024Fo96Core || 0,
    'FO 144 Core (m)': p.material?.bcaf00013Fo144Core || 0,
    'FO 48 Core (m)': p.material?.bcaf00022Fo48Core || 0,
    'FO 24 Core (m)': p.material?.bcaf00017Fo24Core || 0,
    'FO 12 Core (m)': p.material?.bcaf00010Fo12Core || 0,
    'FO 288 Core (m)': p.material?.bcaf00020Fo288Core || 0,
    'Coax 800 (m)': p.material?.bcac0001Coax800 || 0,
    'Coax 500 (m)': p.material?.bcac0002Coax500 || 0,
    'Closure 288': p.material?.bfocl0001Closure288 || 0,
    'Closure 144': p.material?.bfocl0021Closure144 || 0,
    'Closure 96': p.material?.bfocl0026Closure96 || 0,
    'Closure 48': p.material?.bfocl0024Closure48 || 0,
    'Closure 24': p.material?.bfocl0022Closure24 || 0,
    'Update Remarks': p.updateRemarks || '-'
  }));

  const ws4 = XLSX.utils.json_to_sheet(sheet4Rows);
  ws4['!cols'] = [
    { wch: 5 },  // No
    { wch: 14 }, // Project ID
    { wch: 18 }, // Project Definition
    { wch: 30 }, // Vendor
    { wch: 14 }, // Tipe CO
    { wch: 18 }, // Status Approval
    { wch: 14 }, // Nomor MR
    { wch: 22 }, // Alokasi Material
    { wch: 20 }, // Panjang Relokasi
    { wch: 20 }, // Kebutuhan FO
    { wch: 20 }, // Kebutuhan Coax
    { wch: 18 }, // Total Kabel
    { wch: 12 }, // FO 96F
    { wch: 14 }, // FO 144C
    { wch: 14 }, // FO 48C
    { wch: 14 }, // FO 24C
    { wch: 14 }, // FO 12C
    { wch: 14 }, // FO 288C
    { wch: 12 }, // Coax 800
    { wch: 12 }, // Coax 500
    { wch: 12 }, // Clos 288
    { wch: 12 }, // Clos 144
    { wch: 12 }, // Clos 96
    { wch: 12 }, // Clos 48
    { wch: 12 }, // Clos 24
    { wch: 35 }  // Remarks
  ];
  XLSX.utils.book_append_sheet(wb, ws4, 'Material & Logistik Kabel');

  XLSX.writeFile(wb, filename);
}

export function exportProjectsToCSV(projects: ProjectItem[], filename = 'Project_Monitoring_Report.csv') {
  const mainRows = projects.map((p, idx) => {
    const prio = calculateProjectPriority(p);
    const dateline = getProjectDatelineInfo(p);
    return {
      No: idx + 1,
      ProjectID: p.id,
      Definition: p.projectDefinition,
      Priority: prio.level,
      PriorityReason: `"${prio.reason.replace(/"/g, '""')}"`,
      Description: `"${(p.projectDescription || '').replace(/"/g, '""')}"`,
      Dateline: `"${dateline.dateString}"`,
      DatelineStatus: `"${dateline.statusLabel}"`,
      Vendor: `"${(p.vendorName || '').replace(/"/g, '""')}"`,
      ProgressConstruction: `${getProgressConstruction(p)}%`,
      CivilWork: p.civilWork,
      SAP: p.sap,
      Area: p.area,
      NetworkStatus: p.networkActivityStatus,
      POStatus: p.poStatus,
      LabourStatus: p.labourStatusSAP,
      MaterialStatus: p.materialStatusSAP,
      CablePull: p.cablePull,
      Year: p.years,
      Month: p.months || '',
      TerminationDate: p.terminationDate || '',
      COActivity: p.coActivity,
      PlanPhaseFO: p.planPhaseFO,
      PhaseCompletedFO: p.phaseCompletedFO,
      COType: p.coType,
      PanjangRelokasi: getPanjangRelokasi(p),
      KebutuhanKabelFO: getKebutuhanKabelFO(p),
      KebutuhanKabelCoax: getKebutuhanKabelCoax(p),
      TotalKabel: getTotalKebutuhanKabel(p),
      ProjectStatus: p.projectStatus,
      Remarks: `"${(p.updateRemarks || '').replace(/"/g, '""')}"`
    };
  });

  const headers = Object.keys(mainRows[0] || {}).join(',');
  const lines = mainRows.map(row => Object.values(row).join(','));
  const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...lines].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
