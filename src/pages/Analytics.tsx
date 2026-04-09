import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { BarChart3, TrendingUp, PieChart, Map as MapIcon, Calendar, Download, Activity, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { storage, DisasterReport } from "@/src/lib/storage";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart as RePieChart, 
  Pie, 
  Cell,
  AreaChart,
  Area
} from 'recharts';

export default function AnalyticsPage() {
  const [reports, setReports] = useState<DisasterReport[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [severityData, setSeverityData] = useState<any[]>([]);
  const [trendData, setTrendData] = useState<any[]>([]);

  useEffect(() => {
    const data = storage.getReports();
    setReports(data);

    // Process data for charts
    const typeCount: Record<string, number> = {};
    const severityCount: Record<string, number> = { High: 0, Medium: 0, Low: 0 };
    
    data.forEach(r => {
      const type = r.damageType.split(' ')[0];
      typeCount[type] = (typeCount[type] || 0) + 1;
      severityCount[r.severity]++;
    });

    setChartData(Object.entries(typeCount).map(([name, value]) => ({ name, value })));
    setSeverityData([
      { name: 'High', value: severityCount.High, color: '#ef4444' },
      { name: 'Medium', value: severityCount.Medium, color: '#f59e0b' },
      { name: 'Low', value: severityCount.Low, color: '#22c55e' },
    ]);

    // Simulated trend data based on timestamps
    const last24h = Array.from({ length: 12 }, (_, i) => ({
      time: `${22 - i * 2}:00`,
      reports: Math.floor(Math.random() * 10) + (i === 5 ? 15 : 5)
    })).reverse();
    setTrendData(last24h);

  }, []);

  const COLORS = ['#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Data Analytics</h1>
          <p className="text-slate-500 font-medium">Comprehensive statistical overview of disaster impact and response.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="flex items-center gap-2 rounded-xl font-bold border-2">
            <Calendar size={18} />
            Last 7 Days
          </Button>
          <Button className="flex items-center gap-2 rounded-xl font-bold bg-slate-900 dark:bg-red-600">
            <Download size={18} />
            Export Intelligence
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Trend Chart */}
        <Card className="lg:col-span-2 border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2rem] overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b dark:border-slate-800 p-8">
            <div className="space-y-1">
              <CardTitle className="text-xl font-black">Incident Trends</CardTitle>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Temporal Analysis (Last 24h)</p>
            </div>
            <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 font-black">+12% vs Prev</Badge>
          </CardHeader>
          <CardContent className="p-8">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="colorReports" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94a3b8' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94a3b8' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }}
                  />
                  <Area type="monotone" dataKey="reports" stroke="#ef4444" strokeWidth={4} fillOpacity={1} fill="url(#colorReports)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Severity Breakdown */}
        <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2rem] overflow-hidden">
          <CardHeader className="border-b dark:border-slate-800 p-8">
            <CardTitle className="text-xl font-black">Severity Risk</CardTitle>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Risk Distribution</p>
          </CardHeader>
          <CardContent className="p-8">
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={severityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {severityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RePieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-8 space-y-4">
              {severityData.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
                  <div className="flex items-center gap-3">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-sm font-black text-slate-600 dark:text-slate-300">{item.name} Risk</span>
                  </div>
                  <span className="text-sm font-black">{item.value} Reports</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Avg Confidence", value: "88.4%", icon: ShieldAlert, color: "red", trend: "+2.1%" },
          { label: "Response Rate", value: "94.2%", icon: Activity, color: "blue", trend: "+5.4%" },
          { label: "Monitored Area", value: "124 km²", icon: MapIcon, color: "green", trend: "+12km" },
          { label: "Active Nodes", value: "248", icon: BarChart3, color: "purple", trend: "+14" },
        ].map((stat, i) => (
          <Card key={i} className="border-none shadow-lg shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-3xl overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-2xl bg-${stat.color}-100 dark:bg-${stat.color}-900/30 text-${stat.color}-600 dark:text-${stat.color}-400`}>
                  <stat.icon size={24} />
                </div>
                <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 font-black">{stat.trend}</Badge>
              </div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
              <p className="text-3xl font-black mt-1">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2rem] overflow-hidden">
        <CardHeader className="border-b dark:border-slate-800 p-8">
          <CardTitle className="text-xl font-black">Incident Classification</CardTitle>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Damage Type Frequency</p>
        </CardHeader>
        <CardContent className="p-8">
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 'black', fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 'black', fill: '#64748b' }} />
                <Tooltip 
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }}
                />
                <Bar dataKey="value" fill="#ef4444" radius={[8, 8, 0, 0]} barSize={60}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
