import { ProjectItem, Header1Metrics, Header2Metrics, Header3Metrics, Header4Metrics } from '../types';
import {
  getPanjangRelokasi,
  getKebutuhanKabelFO,
  getKebutuhanKabelCoax,
  getTotalClosures
} from './materialUtils';

export function calculateHeader1Metrics(projects: ProjectItem[]): Header1Metrics {
  const totalProjects = projects.length;
  let year2025 = 0;
  let year2026 = 0;
  let jabo1 = 0;
  let jabo2 = 0;
  let jabo3 = 0;

  projects.forEach((p) => {
    if (p.years === 2025) year2025++;
    else if (p.years === 2026) year2026++;

    if (p.area === 'Jabo 1') jabo1++;
    else if (p.area === 'Jabo 2') jabo2++;
    else if (p.area === 'Jabo 3') jabo3++;
  });

  return { totalProjects, year2025, year2026, jabo1, jabo2, jabo3 };
}

export function calculateHeader2Metrics(projects: ProjectItem[]): Header2Metrics {
  let sapApprovalRelease = 0;
  let sapSubmit = 0;
  let sapNotYet = 0;
  let statusClosed = 0;
  let statusOpen = 0;
  let phaseDone = 0;
  let phasePlan = 0;

  projects.forEach((p) => {
    if (p.sap === 'Approval Release' || p.sap === 'UP') {
      sapApprovalRelease++;
    } else if (p.sap === 'Submit') {
      sapSubmit++;
    } else {
      sapNotYet++;
    }

    if (p.projectStatus === 'Closed') statusClosed++;
    else if (p.projectStatus === 'Open') statusOpen++;

    phasePlan += Number(p.planPhaseFO || 0);
    phaseDone += Number(p.phaseCompletedFO || 0);
  });

  const phaseRemaining = Math.max(0, phasePlan - phaseDone);

  return {
    sapUp: sapApprovalRelease,
    sapNY: sapNotYet,
    sapSubmit,
    sapApprovalRelease,
    sapNotYet,
    statusClosed,
    statusOpen,
    phaseDone,
    phasePlan,
    phaseRemaining
  };
}

export function calculateHeader3Metrics(projects: ProjectItem[]): Header3Metrics {
  let coDone = 0;
  let coOnGoing = 0;
  let coNotYet = 0;

  projects.forEach((p) => {
    if (p.coActivity === 'Done') coDone++;
    else if (p.coActivity === 'On Going') coOnGoing++;
    else if (p.coActivity === 'Not Yet') coNotYet++;
  });

  return { coDone, coOnGoing, coNotYet };
}

export function calculateHeader4Metrics(projects: ProjectItem[]): Header4Metrics {
  let coTypeFO = 0;
  let coTypeCoax = 0;
  let coTypeFoCoax = 0;
  let coTypeOnPlan = 0;
  let totalCableLength = 0;
  let totalClosures = 0;

  projects.forEach((p) => {
    const t = (p.coType || '').toLowerCase();
    if (t === 'fo') coTypeFO++;
    else if (t === 'coax') coTypeCoax++;
    else if (t.includes('fo') && t.includes('coax')) coTypeFoCoax++;
    else if (t === 'on plan') coTypeOnPlan++;

    totalCableLength += getPanjangRelokasi(p);
    totalClosures += getTotalClosures(p.material);
  });

  return {
    coTypeFO,
    coTypeCoax,
    coTypeFoCoax,
    coTypeOnPlan,
    totalCableLength,
    totalClosures
  };
}

export function getVendorPerformance(projects: ProjectItem[]) {
  const vendorMap: { [key: string]: { name: string; total: number; done: number; inProgress: number; notStarted: number } } = {};

  projects.forEach((p) => {
    const vName = p.vendorName || 'Unknown Vendor';
    if (!vendorMap[vName]) {
      vendorMap[vName] = { name: vName, total: 0, done: 0, inProgress: 0, notStarted: 0 };
    }
    vendorMap[vName].total++;
    if (p.projectStatus === 'Closed' || p.coActivity === 'Done') {
      vendorMap[vName].done++;
    } else if (p.civilWork === 'Progress' || p.cablePull === 'Progress' || p.coActivity === 'On Going') {
      vendorMap[vName].inProgress++;
    } else {
      vendorMap[vName].notStarted++;
    }
  });

  return Object.values(vendorMap).sort((a, b) => b.total - a.total);
}

export function getAreaTrendData(projects: ProjectItem[]) {
  const areas = ['Jabo 1', 'Jabo 2', 'Jabo 3'];
  return areas.map((area) => {
    const areaProjects = projects.filter((p) => p.area === area);
    const up = areaProjects.filter((p) => p.sap === 'UP').length;
    const ny = areaProjects.filter((p) => p.sap === 'NY').length;
    const closed = areaProjects.filter((p) => p.projectStatus === 'Closed').length;
    const total = areaProjects.length;
    const cableLength = areaProjects.reduce((acc, p) => acc + getPanjangRelokasi(p), 0);

    return {
      area,
      total,
      sapUp: up,
      sapNY: ny,
      closed,
      open: total - closed,
      cableLength
    };
  });
}

export function calculateMaterialDetailedMetrics(projects: ProjectItem[]) {
  let fo96F = 0;
  let fo144C = 0;
  let fo48C = 0;
  let fo24C = 0;
  let fo12C = 0;
  let fo288C = 0;
  let coax800 = 0;
  let coax500 = 0;
  let closure288 = 0;
  let closure144 = 0;
  let closure96 = 0;
  let closure48 = 0;
  let closure24 = 0;
  let closure12 = 0;
  let totalDrums = 0;
  let totalMeters = 0;
  let totalFOCables = 0;
  let totalCoaxCables = 0;

  projects.forEach((p) => {
    totalMeters += getPanjangRelokasi(p);
    totalFOCables += getKebutuhanKabelFO(p);
    totalCoaxCables += getKebutuhanKabelCoax(p);

    if (p.material) {
      fo96F += p.material.bcaf00001Fo96F || p.material.bcaf00024Fo96Core || 0;
      fo144C += p.material.bcaf00013Fo144Core || 0;
      fo48C += p.material.bcaf00022Fo48Core || 0;
      fo24C += p.material.bcaf00017Fo24Core || 0;
      fo12C += p.material.bcaf00010Fo12Core || 0;
      fo288C += p.material.bcaf00020Fo288Core || 0;

      coax800 += p.material.bcac0001Coax800 || 0;
      coax500 += p.material.bcac0002Coax500 || 0;

      closure288 += p.material.bfocl0001Closure288 || 0;
      closure144 += p.material.bfocl0021Closure144 || 0;
      closure96 += p.material.bfocl0026Closure96 || 0;
      closure48 += p.material.bfocl0024Closure48 || 0;
      closure24 += p.material.bfocl0022Closure24 || 0;
      closure12 += p.material.bfocl0020Closure12 || 0;

      if (p.material.materialAllocation) {
        totalDrums++;
      }
    }
  });

  const totalFO = totalFOCables > 0 ? totalFOCables : (fo96F + fo144C + fo48C + fo24C + fo12C + fo288C);
  const totalCoax = totalCoaxCables > 0 ? totalCoaxCables : (coax800 + coax500);
  const totalClosures = closure288 + closure144 + closure96 + closure48 + closure24 + closure12;

  return {
    fo96F,
    fo144C,
    fo48C,
    fo24C,
    fo12C,
    fo288C,
    totalFO,
    coax800,
    coax500,
    totalCoax,
    closure288,
    closure144,
    closure96,
    closure48,
    closure24,
    closure12,
    totalClosures,
    totalDrums,
    totalMeters
  };
}
