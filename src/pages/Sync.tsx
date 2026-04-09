import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { RefreshCw, CheckCircle2, Clock, Wifi, WifiOff, Database, ArrowUpRight, Loader2, AlertCircle, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { storage, DisasterReport } from "@/src/lib/storage";

export default function SyncPage() {
  const [reports, setReports] = useState<DisasterReport[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setReports(storage.getReports());
    
    // Simulate network status changes
    const interval = setInterval(() => {
      setIsOnline(navigator.onLine);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const pendingReports = reports.filter(r => r.status === "pending");
  const syncedReports = reports.filter(r => r.status === "synced");

  const handleSync = () => {
    if (pendingReports.length === 0) return;
    
    setIsSyncing(true);
    setSyncProgress(0);
    
    let current = 0;
    const total = pendingReports.length;
    
    const interval = setInterval(() => {
      current++;
      setSyncProgress(Math.round((current / total) * 100));
      
      // Update one report at a time
      const reportToSync = pendingReports[current - 1];
      if (reportToSync) {
        storage.updateReportStatus(reportToSync.id, "synced");
      }

      if (current >= total) {
        clearInterval(interval);
        setTimeout(() => {
          setIsSyncing(false);
          setReports(storage.getReports());
        }, 500);
      }
    }, 400);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Offline Sync Manager</h1>
        <p className="text-slate-500 font-medium">Manage data synchronization between your device and the central emergency server.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2rem]">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Network Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className={`h-14 w-14 rounded-2xl flex items-center justify-center shadow-lg ${isOnline ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"}`}>
                {isOnline ? <Wifi size={28} /> : <WifiOff size={28} />}
              </div>
              <div>
                <p className="text-2xl font-black">{isOnline ? "Online" : "Offline"}</p>
                <p className="text-xs font-bold text-slate-500">{isOnline ? "Emergency Grid Active" : "Local Queue Only"}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2rem]">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pending Queue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400 flex items-center justify-center shadow-lg">
                <Clock size={28} />
              </div>
              <div>
                <p className="text-2xl font-black">{pendingReports.length}</p>
                <p className="text-xs font-bold text-slate-500">Reports waiting</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2rem]">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Synced Data</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 flex items-center justify-center shadow-lg">
                <CheckCircle2 size={28} />
              </div>
              <div>
                <p className="text-2xl font-black">{syncedReports.length}</p>
                <p className="text-xs font-bold text-slate-500">Securely archived</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-2xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2.5rem] overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between border-b dark:border-slate-800 p-8">
          <div className="space-y-1">
            <CardTitle className="text-xl font-black">Sync Queue</CardTitle>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Data Integrity Management</p>
          </div>
          <Button 
            onClick={handleSync} 
            disabled={isSyncing || !isOnline || pendingReports.length === 0} 
            className="h-14 px-8 bg-red-600 hover:bg-red-700 font-black rounded-2xl shadow-xl shadow-red-100 transition-all active:scale-95 disabled:opacity-50"
          >
            {isSyncing ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <RefreshCw className="mr-2 h-5 w-5" />}
            SYNC NOW
          </Button>
        </CardHeader>
        <CardContent className="p-8 space-y-8">
          {isSyncing && (
            <div className="space-y-4 p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-100 dark:border-slate-800">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Activity className="text-red-600 animate-pulse" size={20} />
                  <span className="font-black text-sm">Synchronizing Intelligence Packets...</span>
                </div>
                <span className="font-black text-red-600">{syncProgress}%</span>
              </div>
              <Progress value={syncProgress} className="h-3 bg-slate-200 rounded-full" />
            </div>
          )}

          {reports.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-4">
              <Database size={64} className="opacity-10" />
              <p className="font-bold">No reports in local storage.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {reports.map((item) => (
                <motion.div 
                  key={item.id} 
                  layout
                  className={`flex items-center justify-between p-5 rounded-[1.5rem] border-2 transition-all ${
                    item.status === "synced" 
                    ? "bg-white dark:bg-slate-800/30 border-slate-50 dark:border-slate-800 opacity-60" 
                    : "bg-white dark:bg-slate-800 border-yellow-100 dark:border-yellow-900/30 shadow-lg"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${
                      item.status === "synced" ? "bg-green-100 text-green-600" : "bg-yellow-100 text-yellow-600"
                    }`}>
                      {item.status === "synced" ? <CheckCircle2 size={24} /> : <Clock size={24} />}
                    </div>
                    <div>
                      <p className="font-black text-slate-900 dark:text-white">{item.damageType}</p>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        ID: {item.id.slice(0, 8)} • {new Date(item.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <Badge className={`px-4 py-1.5 rounded-full font-black text-[10px] ${
                    item.status === "synced" ? "bg-slate-100 text-slate-500 dark:bg-slate-800" : "bg-yellow-500 text-white"
                  }`}>
                    {item.status === "synced" ? "ARCHIVED" : "PENDING SYNC"}
                  </Badge>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {!isOnline && (
        <div className="p-6 rounded-3xl bg-red-50 dark:bg-red-900/20 border-2 border-red-100 dark:border-red-900/30 flex items-center gap-4 text-red-700 dark:text-red-400">
          <AlertCircle size={24} />
          <p className="font-bold text-sm">
            You are currently offline. New reports will be saved locally and can be synced once a connection is established.
          </p>
        </div>
      )}
    </div>
  );
}
