import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BarChart3, 
  Users, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  MapPin, 
  Clock, 
  ArrowUpRight,
  Activity,
  ShieldAlert,
  Zap,
  LayoutDashboard,
  PieChart as PieChartIcon
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { storage, DisasterReport } from "@/src/lib/storage";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Cell,
  Pie
} from 'recharts';

export default function DashboardPage() {
  const [reports, setReports] = useState<DisasterReport[]>([]);
  
  useEffect(() => {
    setReports(storage.getReports());
  }, []);

  const highRiskCount = reports.filter(r => r.severity === "High").length;
  const pendingCount = reports.filter(r => r.status === "pending").length;

  const stats = [
    { label: "Total Reports", value: reports.length, icon: BarChart3, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Active Teams", value: "24", icon: Users, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "High Risk Zones", value: highRiskCount, icon: AlertTriangle, color: "text-red-600", bg: "bg-red-50" },
    { label: "Pending Sync", value: pendingCount, icon: Zap, color: "text-yellow-600", bg: "bg-yellow-50" },
  ];

  // Prepare chart data
  const severityData = [
    { name: 'High', value: reports.filter(r => r.severity === 'High').length, color: '#ef4444' },
    { name: 'Medium', value: reports.filter(r => r.severity === 'Medium').length, color: '#f59e0b' },
    { name: 'Low', value: reports.filter(r => r.severity === 'Low').length, color: '#22c55e' },
  ].filter(d => d.value > 0);

  const typeData = [
    { name: 'Building', count: reports.filter(r => r.damageType.toLowerCase().includes('building')).length },
    { name: 'Road', count: reports.filter(r => r.damageType.toLowerCase().includes('road')).length },
    { name: 'Flood', count: reports.filter(r => r.damageType.toLowerCase().includes('flood')).length },
    { name: 'Other', count: reports.filter(r => !['building', 'road', 'flood'].some(t => r.damageType.toLowerCase().includes(t))).length },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tight text-slate-900">Command Center</h1>
          <p className="text-slate-500 font-medium">Global disaster intelligence and response overview.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-2xl border border-green-100 text-sm font-bold">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
            SYSTEM ONLINE
          </div>
          <Button className="bg-slate-900 rounded-2xl font-bold px-6 h-12 shadow-xl shadow-slate-200">
            GENERATE REPORT
            <ArrowUpRight size={18} className="ml-2" />
          </Button>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="border-none shadow-xl shadow-slate-200/50 rounded-3xl overflow-hidden group hover:scale-105 transition-transform duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color} group-hover:rotate-12 transition-transform`}>
                    <stat.icon size={24} />
                  </div>
                  <Badge variant="outline" className="text-[10px] font-black tracking-tighter border-slate-100">LIVE</Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                  <p className="text-4xl font-black text-slate-900">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Activity Chart */}
        <Card className="lg:col-span-2 border-none shadow-xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden">
          <CardHeader className="p-8 border-b bg-slate-50/50">
            <CardTitle className="text-xl font-black flex items-center gap-2">
              <TrendingUp className="text-blue-600" />
              Incident Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={typeData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                    cursor={{ fill: '#f8fafc' }}
                  />
                  <Bar dataKey="count" fill="#0f172a" radius={[8, 8, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Severity Breakdown */}
        <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden">
          <CardHeader className="p-8 border-b bg-slate-50/50">
            <CardTitle className="text-xl font-black flex items-center gap-2">
              <PieChartIcon className="text-red-600" />
              Severity Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 flex flex-col items-center justify-center">
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {severityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-6 w-full">
              {severityData.map((d, i) => (
                <div key={i} className="text-center">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{d.name}</p>
                  <p className="text-xl font-black" style={{ color: d.color }}>{d.value}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 border-none shadow-xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden">
          <CardHeader className="p-8 border-b bg-slate-50/50">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-black flex items-center gap-2">
                <Activity className="text-red-600" />
                Recent Intelligence Reports
              </CardTitle>
              <Button variant="ghost" className="text-red-600 font-bold hover:bg-red-50 rounded-xl">View All</Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {reports.length > 0 ? reports.slice(0, 5).map((report) => (
                <div key={report.id} className="p-6 flex items-center gap-6 hover:bg-slate-50 transition-colors group">
                  <div className="h-20 w-20 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0 border-2 border-white shadow-lg">
                    <img src={report.image} alt="" className="h-full w-full object-cover group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-black text-slate-900 truncate">{report.damageType}</h4>
                      <Badge className={`px-3 py-0.5 rounded-full font-black text-[10px] ${
                        report.severity === "High" ? "bg-red-600" : 
                        report.severity === "Medium" ? "bg-yellow-500" : "bg-green-600"
                      }`}>
                        {report.severity}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                      <span className="flex items-center gap-1"><MapPin size={12} /> {report.location.lat.toFixed(2)}, {report.location.lng.toFixed(2)}</span>
                      <span className="flex items-center gap-1"><Clock size={12} /> {new Date(report.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="rounded-xl hover:bg-white hover:shadow-md">
                    <ArrowUpRight size={20} className="text-slate-400" />
                  </Button>
                </div>
              )) : (
                <div className="p-16 text-center text-slate-400 font-bold flex flex-col items-center gap-4">
                  <div className="p-6 rounded-full bg-slate-50">
                    <ShieldAlert size={48} className="opacity-20" />
                  </div>
                  <p>No reports detected yet. Start by uploading an image.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-8">
          <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden">
            <CardHeader className="p-8 border-b bg-slate-50/50">
              <CardTitle className="text-xl font-black flex items-center gap-2">
                <ShieldAlert className="text-red-600" />
                Priority Zones
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <p className="text-sm font-black text-slate-900">Sector Alpha-9</p>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Structural Risk</p>
                  </div>
                  <p className="text-2xl font-black text-red-600">92%</p>
                </div>
                <Progress value={92} className="h-3 bg-slate-100" />
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <p className="text-sm font-black text-slate-900">Industrial Zone 4</p>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Flood Threat</p>
                  </div>
                  <p className="text-2xl font-black text-yellow-500">64%</p>
                </div>
                <Progress value={64} className="h-3 bg-slate-100" />
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <p className="text-sm font-black text-slate-900">Main Arterial Road</p>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Blockage Level</p>
                  </div>
                  <p className="text-2xl font-black text-blue-600">45%</p>
                </div>
                <Progress value={45} className="h-3 bg-slate-100" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-none shadow-xl rounded-[2.5rem] overflow-hidden text-white">
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-white/10 text-white">
                  <Zap size={24} />
                </div>
                <div>
                  <h4 className="font-black text-lg">AI Rescue Priority</h4>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Next Recommended Action</p>
                </div>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed font-medium italic">
                "Based on current telemetry, Sector Alpha-9 requires immediate structural reinforcement. Deploying Team 4 is recommended."
              </p>
              <Button className="w-full h-14 bg-white text-slate-900 hover:bg-slate-100 font-black rounded-2xl shadow-lg shadow-white/10">
                EXECUTE AI RECOMMENDATION
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
