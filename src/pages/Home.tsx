import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { 
  Upload, 
  Map, 
  AlertTriangle, 
  CheckCircle2, 
  Wifi, 
  WifiOff, 
  TrendingUp, 
  ShieldAlert, 
  Construction,
  Activity,
  ArrowRight,
  Building2,
  Droplets,
  Truck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { storage, DisasterReport } from "@/src/lib/storage";

export default function Home() {
  const [stats, setStats] = useState({
    total: 0,
    high: 0,
    roads: 0,
    floods: 0
  });
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const reports = storage.getReports();
    setStats({
      total: reports.length,
      high: reports.filter(r => r.severity === "High").length,
      roads: reports.filter(r => r.damageType.toLowerCase().includes("road")).length,
      floods: reports.filter(r => r.damageType.toLowerCase().includes("flood")).length
    });

    const interval = setInterval(() => setIsOnline(navigator.onLine), 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-12 pb-20">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden rounded-[3rem] bg-slate-900 text-white shadow-2xl">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#ef4444_0%,transparent_50%)]"></div>
          <div className="grid grid-cols-8 grid-rows-8 h-full w-full">
            {Array.from({ length: 64 }).map((_, i) => (
              <div key={i} className="border-[0.5px] border-white/10"></div>
            ))}
          </div>
        </div>

        <div className="relative container mx-auto px-8 flex flex-col items-center text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20"
          >
            {isOnline ? <Wifi size={16} className="text-green-400" /> : <WifiOff size={16} className="text-red-400" />}
            <span className="text-xs font-black uppercase tracking-widest">
              System Status: {isOnline ? "Operational" : "Offline Mode"}
            </span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-black tracking-tighter max-w-4xl leading-[0.9]"
          >
            REAL-TIME <span className="text-red-600">DISASTER</span> INTELLIGENCE
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-slate-400 max-w-2xl font-medium"
          >
            Deploying Gemini AI to analyze structural damage, road blockages, and flood patterns in seconds.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap justify-center gap-4"
          >
            <Link to="/upload">
              <Button size="lg" className="h-16 px-8 rounded-2xl bg-red-600 hover:bg-red-700 text-lg font-black shadow-2xl shadow-red-900/50">
                REPORT DAMAGE
                <Upload className="ml-2" />
              </Button>
            </Link>
            <Link to="/map">
              <Button size="lg" variant="outline" className="h-16 px-8 rounded-2xl border-2 border-white/20 bg-white/5 hover:bg-white/10 text-lg font-black backdrop-blur-md">
                VIEW LIVE MAP
                <Map className="ml-2" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Reports", value: stats.total, icon: Activity, color: "blue" },
          { label: "High Damage", value: stats.high, icon: ShieldAlert, color: "red" },
          { label: "Blocked Roads", value: stats.roads, icon: Truck, color: "orange" },
          { label: "Flood Zones", value: stats.floods, icon: Droplets, color: "cyan" },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2rem] overflow-hidden">
              <CardContent className="p-8 flex items-center justify-between">
                <div>
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                  <p className="text-4xl font-black mt-1">{stat.value}</p>
                </div>
                <div className={`p-4 rounded-2xl bg-${stat.color}-100 dark:bg-${stat.color}-900/30 text-${stat.color}-600 dark:text-${stat.color}-400`}>
                  <stat.icon size={32} />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </section>

      {/* Quick Actions */}
      <section className="grid gap-8 md:grid-cols-2">
        <Card className="border-none shadow-2xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2.5rem] p-8 space-y-6">
          <div className="h-14 w-14 rounded-2xl bg-red-100 dark:bg-red-900/30 text-red-600 flex items-center justify-center">
            <AlertTriangle size={32} />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-black">Emergency Alerts</h3>
            <p className="text-slate-500 font-medium">View critical warnings and evacuation orders issued by the central command.</p>
          </div>
          <Link to="/alerts">
            <Button variant="link" className="p-0 h-auto text-red-600 font-black text-lg group">
              View Active Alerts
              <ArrowRight className="ml-2 group-hover:translate-x-2 transition-transform" />
            </Button>
          </Link>
        </Card>

        <Card className="border-none shadow-2xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2.5rem] p-8 space-y-6">
          <div className="h-14 w-14 rounded-2xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center">
            <Building2 size={32} />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-black">Rescue Dashboard</h3>
            <p className="text-slate-500 font-medium">Real-time tracking of rescue teams and mission progress across all sectors.</p>
          </div>
          <Link to="/dashboard">
            <Button variant="link" className="p-0 h-auto text-blue-600 font-black text-lg group">
              Open Command Center
              <ArrowRight className="ml-2 group-hover:translate-x-2 transition-transform" />
            </Button>
          </Link>
        </Card>
      </section>
    </div>
  );
}
