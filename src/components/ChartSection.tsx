import { FC, useState, useMemo } from 'react';
import {
  PieChart as PieIcon,
  TrendingUp,
  Activity,
  BarChart3,
  Layers,
  Sparkles
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
  BarChart,
  Bar
} from 'recharts';
import { ProjectItem, Header1Metrics, Header2Metrics, Header3Metrics, Header4Metrics } from '../types';

interface ChartSectionProps {
  projects: ProjectItem[];
  h1: Header1Metrics;
  h2: Header2Metrics;
  h3: Header3Metrics;
  h4: Header4Metrics;
  activeHeaderTab: number;
}

const PIE_COLORS_HEADER1 = ['#6366F1', '#3B82F6', '#06B6D4'];
const PIE_COLORS_HEADER2 = ['#10B981', '#F59E0B'];
const PIE_COLORS_HEADER3 = ['#10B981', '#F59E0B', '#EF4444'];
const PIE_COLORS_HEADER4 = ['#8B5CF6', '#EC4899', '#3B82F6', '#64748B'];

export const ChartSection: FC<ChartSectionProps> = ({
  projects,
  h1,
  h2,
  h3,
  h4,
  activeHeaderTab
}) => {
  const [chartMode, setChartMode] = useState<'all' | 'pie' | 'curva' | 'line' | 'bar'>('all');

  // Section 1: Overview & Area Data (Derived via useMemo for reactive real-time sync)
  const areaPieData = useMemo(() => [
    { name: 'Jabo 1', value: h1.jabo1 },
    { name: 'Jabo 2', value: h1.jabo2 },
    { name: 'Jabo 3', value: h1.jabo3 }
  ].filter(d => d.value > 0), [h1.jabo1, h1.jabo2, h1.jabo3]);

  const yearBarData = useMemo(() => [
    { name: 'Year 2025', count: h1.year2025, percentage: h1.totalProjects > 0 ? Math.round((h1.year2025 / h1.totalProjects) * 100) : 0 },
    { name: 'Year 2026', count: h1.year2026, percentage: h1.totalProjects > 0 ? Math.round((h1.year2026 / h1.totalProjects) * 100) : 0 }
  ], [h1.year2025, h1.year2026, h1.totalProjects]);

  // Section 2: SAP & Phase FO Data (Derived via useMemo)
  const sapPieData = useMemo(() => [
    { name: 'SAP UP', value: h2.sapUp },
    { name: 'SAP NY', value: h2.sapNY }
  ].filter(d => d.value > 0), [h2.sapUp, h2.sapNY]);

  const statusPieData = useMemo(() => [
    { name: 'Open Projects', value: h2.statusOpen },
    { name: 'Closed Projects', value: h2.statusClosed }
  ].filter(d => d.value > 0), [h2.statusOpen, h2.statusClosed]);

  // Section 3: CO Activity Data (Derived via useMemo)
  const coActivityPieData = useMemo(() => [
    { name: 'Done', value: h3.coDone },
    { name: 'On Going', value: h3.coOnGoing },
    { name: 'Not Yet', value: h3.coNotYet }
  ].filter(d => d.value > 0), [h3.coDone, h3.coOnGoing, h3.coNotYet]);

  // Section 4: CO Type & Material Data (Derived via useMemo)
  const coTypePieData = useMemo(() => [
    { name: 'FO Only', value: h4.coTypeFO },
    { name: 'Coax Only', value: h4.coTypeCoax },
    { name: 'FO & Coax', value: h4.coTypeFoCoax },
    { name: 'On Plan', value: h4.coTypeOnPlan }
  ].filter(d => d.value > 0), [h4.coTypeFO, h4.coTypeCoax, h4.coTypeFoCoax, h4.coTypeOnPlan]);

  // Monthly Curve (Spline Area) Progression Data (Derived directly from projects)
  const monthlyTimelineData = useMemo(() => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return monthNames.map(m => {
      const monthProjects = projects.filter(p => p.months?.toLowerCase().startsWith(m.toLowerCase()));
      const planPhases = monthProjects.reduce((acc, curr) => acc + (curr.planPhaseFO || 0), 0);
      const completedPhases = monthProjects.reduce((acc, curr) => acc + (curr.phaseCompletedFO || 0), 0);
      const cableMeters = monthProjects.reduce((acc, curr) => acc + (curr.material?.panjangRelokasi || 0), 0);
      const totalCount = monthProjects.length;

      return {
        month: m,
        projects: totalCount,
        planPhaseFO: planPhases,
        phaseCompletedFO: completedPhases,
        cableMeters: Math.round(cableMeters / 100) // in hectometers for scale
      };
    });
  }, [projects]);

  // Area comparison Data (Derived from projects & h1)
  const areaComparisonData = useMemo(() => [
    {
      area: 'Jabo 1',
      total: h1.jabo1,
      sapUP: projects.filter(p => p.area === 'Jabo 1' && p.sap === 'UP').length,
      sapNY: projects.filter(p => p.area === 'Jabo 1' && p.sap === 'NY').length,
      coDone: projects.filter(p => p.area === 'Jabo 1' && p.coActivity === 'Done').length,
      cableKm: Number((projects.filter(p => p.area === 'Jabo 1').reduce((s, p) => s + (p.material?.panjangRelokasi || 0), 0) / 1000).toFixed(1))
    },
    {
      area: 'Jabo 2',
      total: h1.jabo2,
      sapUP: projects.filter(p => p.area === 'Jabo 2' && p.sap === 'UP').length,
      sapNY: projects.filter(p => p.area === 'Jabo 2' && p.sap === 'NY').length,
      coDone: projects.filter(p => p.area === 'Jabo 2' && p.coActivity === 'Done').length,
      cableKm: Number((projects.filter(p => p.area === 'Jabo 2').reduce((s, p) => s + (p.material?.panjangRelokasi || 0), 0) / 1000).toFixed(1))
    },
    {
      area: 'Jabo 3',
      total: h1.jabo3,
      sapUP: projects.filter(p => p.area === 'Jabo 3' && p.sap === 'UP').length,
      sapNY: projects.filter(p => p.area === 'Jabo 3' && p.sap === 'NY').length,
      coDone: projects.filter(p => p.area === 'Jabo 3' && p.coActivity === 'Done').length,
      cableKm: Number((projects.filter(p => p.area === 'Jabo 3').reduce((s, p) => s + (p.material?.panjangRelokasi || 0), 0) / 1000).toFixed(1))
    }
  ], [projects, h1.jabo1, h1.jabo2, h1.jabo3]);

  // Top 6 Vendors workload (Derived from projects)
  const topVendorsData = useMemo(() => {
    const vendorCounts: { [key: string]: number } = {};
    projects.forEach(p => {
      const v = p.vendorName || 'Unknown';
      vendorCounts[v] = (vendorCounts[v] || 0) + 1;
    });
    return Object.entries(vendorCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([vendor, count]) => ({
        vendor: vendor.length > 18 ? vendor.substring(0, 16) + '...' : vendor,
        fullName: vendor,
        count
      }));
  }, [projects]);

  return (
    <div id="analytics-charts-section" className="space-y-6">
      {/* Chart View Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-indigo-400" />
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            Interactive Visual Analytics
          </h2>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
            {activeHeaderTab === 0
              ? 'Semua Kategori'
              : activeHeaderTab === 1
              ? 'Fokus Proyek & Area'
              : activeHeaderTab === 2
              ? 'Fokus SAP & Relokasi'
              : activeHeaderTab === 3
              ? 'Fokus CO Activity'
              : 'Fokus Tipe & Material'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            id="chart-mode-all"
            onClick={() => setChartMode('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              chartMode === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Charts
          </button>
          <button
            id="chart-mode-curva"
            onClick={() => setChartMode('curva')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${
              chartMode === 'curva' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            Curva / S-Curve
          </button>
          <button
            id="chart-mode-pie"
            onClick={() => setChartMode('pie')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${
              chartMode === 'pie' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <PieIcon className="w-3.5 h-3.5" />
            Pie & Donut
          </button>
          <button
            id="chart-mode-line"
            onClick={() => setChartMode('line')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${
              chartMode === 'line' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Line & Trend
          </button>
          <button
            id="chart-mode-bar"
            onClick={() => setChartMode('bar')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${
              chartMode === 'bar' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Bar Comparison
          </button>
        </div>
      </div>

      {/* Grid of Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
        {/* ================= CHART 1: CURVA / S-CURVE SPLINE (PHASE FO PLAN VS ACTUAL) ================= */}
        {(chartMode === 'all' || chartMode === 'curva') && (
          <div
            id="chart-card-curva-progression"
            className="lg:col-span-2 bg-slate-900/80 backdrop-blur-sm p-5 rounded-2xl border border-slate-800 shadow-xl flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" />
                  Curva Relocation Progress
                </span>
                <h3 className="text-base font-bold text-slate-100 mt-0.5">
                  Monthly Phase FO Plan vs Completed Curve
                </h3>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1 text-slate-300">
                  <span className="w-3 h-3 rounded-full bg-emerald-500"></span> FO Completed
                </span>
                <span className="flex items-center gap-1 text-slate-300">
                  <span className="w-3 h-3 rounded-full bg-indigo-500"></span> FO Plan
                </span>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTimelineData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorDone" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorPlan" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366F1" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} />
                  <YAxis stroke="#94A3B8" fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#F8FAFC' }}
                    labelStyle={{ color: '#94A3B8', fontWeight: 'bold' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="planPhaseFO"
                    name="Plan Phase FO"
                    stroke="#6366F1"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorPlan)"
                  />
                  <Area
                    type="monotone"
                    dataKey="phaseCompletedFO"
                    name="Phase Completed FO"
                    stroke="#10B981"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorDone)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 text-right">
              <span className="text-xs text-slate-400">
                Data dynamically aggregates project phase records across 2025–2026.
              </span>
            </div>
          </div>
        )}

        {/* ================= CHART 2: PIE CHART - CO ACTIVITY STATUS ================= */}
        {(chartMode === 'all' || chartMode === 'pie') && (
          <div
            id="chart-card-pie-co-activity"
            className="bg-slate-900/80 backdrop-blur-sm p-5 rounded-2xl border border-slate-800 shadow-xl flex flex-col justify-between"
          >
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <PieIcon className="w-4 h-4" />
                Status CO Activity
              </span>
              <h3 className="text-base font-bold text-slate-100 mt-0.5">
                CO Activity Distribution
              </h3>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={coActivityPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {coActivityPieData.map((_entry, index) => (
                      <Cell key={`cell-co-${index}`} fill={PIE_COLORS_HEADER3[index % PIE_COLORS_HEADER3.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#F8FAFC' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-3 gap-1 pt-2 border-t border-slate-800 text-center">
              <div>
                <span className="text-[10px] text-slate-400 block">Done</span>
                <span className="text-sm font-bold text-emerald-400">{h3.coDone}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">On Going</span>
                <span className="text-sm font-bold text-amber-400">{h3.coOnGoing}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Not Yet</span>
                <span className="text-sm font-bold text-rose-400">{h3.coNotYet}</span>
              </div>
            </div>
          </div>
        )}

        {/* ================= CHART 3: PIE CHART - AREA DISTRIBUTION ================= */}
        {(chartMode === 'all' || chartMode === 'pie') && (
          <div
            id="chart-card-pie-area"
            className="bg-slate-900/80 backdrop-blur-sm p-5 rounded-2xl border border-slate-800 shadow-xl flex flex-col justify-between"
          >
            <div>
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <PieIcon className="w-4 h-4" />
                Distribusi Wilayah Area
              </span>
              <h3 className="text-base font-bold text-slate-100 mt-0.5">
                Projects by Jabo Region
              </h3>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={areaPieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {areaPieData.map((_entry, index) => (
                      <Cell key={`cell-area-${index}`} fill={PIE_COLORS_HEADER1[index % PIE_COLORS_HEADER1.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#F8FAFC' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-3 gap-1 pt-2 border-t border-slate-800 text-center">
              <div>
                <span className="text-[10px] text-slate-400 block">Jabo 1</span>
                <span className="text-sm font-bold text-indigo-400">{h1.jabo1}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Jabo 2</span>
                <span className="text-sm font-bold text-blue-400">{h1.jabo2}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Jabo 3</span>
                <span className="text-sm font-bold text-cyan-400">{h1.jabo3}</span>
              </div>
            </div>
          </div>
        )}

        {/* ================= CHART 4: PIE / DONUT - SAP STATUS UP vs NY ================= */}
        {(chartMode === 'all' || chartMode === 'pie') && (
          <div
            id="chart-card-pie-sap"
            className="bg-slate-900/80 backdrop-blur-sm p-5 rounded-2xl border border-slate-800 shadow-xl flex flex-col justify-between"
          >
            <div>
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <PieIcon className="w-4 h-4" />
                Status SAP
              </span>
              <h3 className="text-base font-bold text-slate-100 mt-0.5">
                SAP UP vs NY Readiness
              </h3>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sapPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {sapPieData.map((_entry, index) => (
                      <Cell key={`cell-sap-${index}`} fill={PIE_COLORS_HEADER2[index % PIE_COLORS_HEADER2.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#F8FAFC' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-center">
              <div className="bg-emerald-950/30 p-1.5 rounded-lg border border-emerald-800/40">
                <span className="text-[10px] text-emerald-400 block">SAP UP</span>
                <span className="text-base font-bold text-white">{h2.sapUp}</span>
              </div>
              <div className="bg-amber-950/30 p-1.5 rounded-lg border border-amber-800/40">
                <span className="text-[10px] text-amber-400 block">SAP NY</span>
                <span className="text-base font-bold text-white">{h2.sapNY}</span>
              </div>
            </div>
          </div>
        )}

        {/* ================= CHART 5: PIE CHART - CO TYPE BREAKDOWN ================= */}
        {(chartMode === 'all' || chartMode === 'pie') && (
          <div
            id="chart-card-pie-cotype"
            className="bg-slate-900/80 backdrop-blur-sm p-5 rounded-2xl border border-slate-800 shadow-xl flex flex-col justify-between"
          >
            <div>
              <span className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4" />
                Distribusi Tipe CO
              </span>
              <h3 className="text-base font-bold text-slate-100 mt-0.5">
                FO vs Coax vs Mixed Network
              </h3>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={coTypePieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {coTypePieData.map((_entry, index) => (
                      <Cell key={`cell-cotype-${index}`} fill={PIE_COLORS_HEADER4[index % PIE_COLORS_HEADER4.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#F8FAFC' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-4 gap-1 pt-2 border-t border-slate-800 text-center text-xs">
              <div>
                <span className="text-[10px] text-purple-400 block">FO</span>
                <span className="font-bold text-white">{h4.coTypeFO}</span>
              </div>
              <div>
                <span className="text-[10px] text-pink-400 block">Coax</span>
                <span className="font-bold text-white">{h4.coTypeCoax}</span>
              </div>
              <div>
                <span className="text-[10px] text-blue-400 block">FO & Coax</span>
                <span className="font-bold text-white">{h4.coTypeFoCoax}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">On Plan</span>
                <span className="font-bold text-white">{h4.coTypeOnPlan}</span>
              </div>
            </div>
          </div>
        )}

        {/* ================= CHART 6: LINE / BAR CHART - REGIONAL PERFORMANCE ================= */}
        {(chartMode === 'all' || chartMode === 'line' || chartMode === 'bar') && (
          <div
            id="chart-card-regional-comparison"
            className="lg:col-span-2 bg-slate-900/80 backdrop-blur-sm p-5 rounded-2xl border border-slate-800 shadow-xl flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                  <BarChart3 className="w-4 h-4" />
                  Regional Performance Comparison
                </span>
                <h3 className="text-base font-bold text-slate-100 mt-0.5">
                  Jabo 1 vs Jabo 2 vs Jabo 3 (Total, SAP UP, CO Done)
                </h3>
              </div>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={areaComparisonData} margin={{ top: 10, right: 20, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="area" stroke="#94A3B8" fontSize={12} />
                  <YAxis stroke="#94A3B8" fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#F8FAFC' }}
                  />
                  <Legend />
                  <Bar dataKey="total" name="Total Projects" fill="#6366F1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="sapUP" name="SAP UP" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="coDone" name="CO Activity Done" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* ================= CHART 7: TOP VENDORS WORKLOAD (BAR) ================= */}
        {(chartMode === 'all' || chartMode === 'bar') && (
          <div
            id="chart-card-top-vendors"
            className="bg-slate-900/80 backdrop-blur-sm p-5 rounded-2xl border border-slate-800 shadow-xl flex flex-col justify-between"
          >
            <div>
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Vendor Distribution
              </span>
              <h3 className="text-base font-bold text-slate-100 mt-0.5">
                Top Partner Workloads
              </h3>
            </div>

            <div className="h-60 w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topVendorsData} layout="vertical" margin={{ top: 5, right: 20, left: 30, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis type="number" stroke="#94A3B8" fontSize={11} />
                  <YAxis type="category" dataKey="vendor" stroke="#94A3B8" fontSize={10} width={80} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#F8FAFC' }}
                    formatter={(value, _name, props: any) => [`${value} Projects`, props.payload.fullName]}
                  />
                  <Bar dataKey="count" name="Assigned Projects" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
