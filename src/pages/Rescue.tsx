import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useSearchParams } from "react-router-dom";
import { 
  Navigation, 
  MapPin, 
  AlertCircle, 
  Clock, 
  ChevronRight, 
  Ambulance, 
  ShieldAlert, 
  Zap, 
  Compass, 
  Play, 
  Square, 
  Loader2,
  Activity,
  MessageSquare,
  History,
  Wind,
  Droplets,
  Maximize2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { storage, DisasterReport } from "@/src/lib/storage";
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet with React
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom component to handle map centering
function MapRecenter({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function RescuePage() {
  const [searchParams] = useSearchParams();
  const reportId = searchParams.get("reportId");
  
  const [isCalculating, setIsCalculating] = useState(false);
  const [route, setRoute] = useState<any>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [missionLog, setMissionLog] = useState<{time: string, msg: string, type: 'info' | 'warn' | 'success'}[]>([]);
  
  const [selectedReport, setSelectedReport] = useState<DisasterReport | null>(null);
  const [baseLocation] = useState<[number, number]>([40.7128, -74.0060]);
  const [targetLocation, setTargetLocation] = useState<[number, number] | null>(null);

  useEffect(() => {
    if (reportId) {
      const reports = storage.getReports();
      const report = reports.find(r => r.id === reportId);
      if (report) {
        setSelectedReport(report);
        setTargetLocation([report.location.lat, report.location.lng]);
        addLog(`Target zone identified: ${report.damageType} at ${report.location.lat.toFixed(4)}, ${report.location.lng.toFixed(4)}`, "info");
      }
    }
  }, [reportId]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isNavigating) {
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            setIsNavigating(false);
            addLog("Mission objective reached. Unit on site.", "success");
            return 100;
          }
          
          if (prev === 25) addLog("Navigating around identified hazard zone.", "info");
          if (prev === 50) addLog("Communication link stable. Signal strength 98%.", "info");
          if (prev === 75) addLog("Approaching target coordinates. ETA 2 mins.", "info");
          
          return prev + 1;
        });
      }, 200);
    }
    return () => clearInterval(interval);
  }, [isNavigating]);

  const addLog = (msg: string, type: 'info' | 'warn' | 'success' = 'info') => {
    setMissionLog(prev => [{
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      msg,
      type
    }, ...prev].slice(0, 5));
  };

  const handleFindRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetLocation) return;
    
    setIsCalculating(true);
    setTimeout(() => {
      setIsCalculating(false);
      setRoute({
        distance: "4.2 km",
        time: "12 mins",
        alerts: [
          { type: "blockage", text: "Road blocked at Main St.", severity: "high" },
          { type: "flood", text: "Flooding at Sector 4", severity: "medium" },
        ],
      });
      addLog("Optimal safe route calculated via Sector 7.", "success");
    }, 1500);
  };

  const startNavigation = () => {
    setIsNavigating(true);
    setProgress(0);
    setMissionLog([]);
    addLog("Rescue unit dispatched. Navigation engaged.", "info");
  };

  const getCurrentPos = (): [number, number] => {
    if (!targetLocation) return baseLocation;
    const lat = baseLocation[0] + (targetLocation[0] - baseLocation[0]) * (progress / 100);
    const lng = baseLocation[1] + (targetLocation[1] - baseLocation[1]) * (progress / 100);
    return [lat, lng];
  };

  const getMarkerIcon = (color: string) => {
    return L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 15px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;"><div style="width: 8px; height: 8px; background-color: white; border-radius: 50%;"></div></div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Rescue Operations</h1>
          <p className="text-slate-500 font-medium">Intelligent pathfinding and live tracking for emergency responders.</p>
        </div>
        <AnimatePresence>
          {isNavigating && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
            >
              <Badge className="bg-red-600 animate-pulse px-6 py-2 text-sm rounded-full font-black shadow-xl shadow-red-100 dark:shadow-none">
                <Zap size={14} className="mr-2 fill-current" />
                LIVE MISSION ACTIVE
              </Badge>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6">
          <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2rem] overflow-hidden">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-800/50 border-b dark:border-slate-800 p-8">
              <CardTitle className="text-xl font-black flex items-center gap-3">
                <Compass className="text-red-600" />
                Mission Parameters
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <form onSubmit={handleFindRoute} className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="start" className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Base Station</Label>
                  <div className="relative group">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-600 transition-colors" size={20} />
                    <Input id="start" placeholder="My Location" className="pl-12 h-14 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 font-bold focus-visible:ring-red-600" defaultValue="Rescue Base Alpha" />
                  </div>
                </div>
                <div className="space-y-3">
                  <Label htmlFor="end" className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Zone</Label>
                  <div className="relative group">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-red-600" size={20} />
                    <Input 
                      id="end" 
                      placeholder="Target Area" 
                      className="pl-12 h-14 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 font-bold focus-visible:ring-red-600" 
                      value={selectedReport ? selectedReport.damageType : ""} 
                      readOnly
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full h-14 bg-slate-900 dark:bg-red-600 hover:bg-slate-800 dark:hover:bg-red-700 text-white rounded-2xl font-black text-lg shadow-xl shadow-slate-200 dark:shadow-none transition-all active:scale-95" disabled={isCalculating || isNavigating || !targetLocation}>
                  {isCalculating ? (
                    <Loader2 className="animate-spin mr-2" />
                  ) : (
                    "CALCULATE SAFE ROUTE"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {route && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between px-2">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <AlertCircle size={14} className="text-yellow-500" />
                  Route Hazards
                </h3>
                <Badge variant="outline" className="rounded-full font-black text-[10px] border-slate-200 dark:border-slate-800">{route.alerts.length} Detected</Badge>
              </div>
              <div className="space-y-3">
                {route.alerts.map((alert: any, i: number) => (
                  <div key={i} className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all hover:scale-[1.02] ${
                    alert.severity === "high" ? "bg-red-50 dark:bg-red-900/10 border-red-100 dark:border-red-900/20 text-red-700 dark:text-red-400" : "bg-yellow-50 dark:bg-yellow-900/10 border-yellow-100 dark:border-yellow-900/20 text-yellow-700 dark:text-yellow-400"
                  }`}>
                    <div className={`p-2 rounded-xl ${alert.severity === 'high' ? 'bg-red-100 dark:bg-red-900/30' : 'bg-yellow-100 dark:bg-yellow-900/30'}`}>
                      <ShieldAlert size={20} />
                    </div>
                    <span className="font-bold text-sm">{alert.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-8">
          {targetLocation ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              <Card className="border-4 border-slate-900 dark:border-slate-800 rounded-[3rem] overflow-hidden shadow-2xl relative group h-[400px]">
                <MapContainer 
                  center={baseLocation} 
                  zoom={13} 
                  style={{ height: '100%', width: '100%' }}
                  zoomControl={false}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <MapRecenter center={getCurrentPos()} />
                  
                  <Marker position={baseLocation} icon={getMarkerIcon("#1e293b")}>
                    <Popup>Base Station</Popup>
                  </Marker>
                  
                  <Marker position={targetLocation} icon={getMarkerIcon("#ef4444")}>
                    <Popup>{selectedReport?.damageType}</Popup>
                  </Marker>

                  {isNavigating && (
                    <Marker position={getCurrentPos()} icon={getMarkerIcon("#ef4444")}>
                      <Popup>Rescue Unit</Popup>
                    </Marker>
                  )}

                  {route && (
                    <Polyline 
                      positions={[baseLocation, targetLocation]} 
                      color="#ef4444" 
                      dashArray="10, 10"
                      weight={4}
                    />
                  )}
                </MapContainer>

                {/* HUD Overlay */}
                <div className="absolute top-8 left-8 flex flex-col gap-3 z-[1000]">
                  <div className="bg-slate-900/95 backdrop-blur text-white px-4 py-2 rounded-xl text-xs font-black font-mono border border-white/10 shadow-xl">
                    LAT: {getCurrentPos()[0].toFixed(4)}
                  </div>
                  <div className="bg-slate-900/95 backdrop-blur text-white px-4 py-2 rounded-xl text-xs font-black font-mono border border-white/10 shadow-xl">
                    LNG: {getCurrentPos()[1].toFixed(4)}
                  </div>
                  <div className="flex gap-2">
                    <div className="bg-blue-600/90 backdrop-blur text-white p-2 rounded-xl shadow-xl">
                      <Wind size={14} />
                    </div>
                    <div className="bg-cyan-600/90 backdrop-blur text-white p-2 rounded-xl shadow-xl">
                      <Droplets size={14} />
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end z-[1000]">
                  <div className="bg-white/98 dark:bg-slate-900/98 backdrop-blur p-6 rounded-[2rem] shadow-2xl flex gap-12 border border-slate-100 dark:border-slate-800">
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Distance Rem.</p>
                      <p className="text-3xl font-black text-slate-900 dark:text-white">{(4.2 * (1 - progress/100)).toFixed(1)} <span className="text-sm text-slate-400">km</span></p>
                    </div>
                    <div className="border-l-2 border-slate-100 dark:border-slate-800 pl-12 space-y-1">
                      <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">ETA Safe</p>
                      <p className="text-3xl font-black text-green-600">{(12 * (1 - progress/100)).toFixed(0)} <span className="text-sm text-slate-400">min</span></p>
                    </div>
                  </div>
                  <div className="bg-slate-900/95 backdrop-blur p-4 rounded-2xl border border-white/10 shadow-2xl">
                    <Activity className="text-red-500 animate-pulse" size={24} />
                  </div>
                </div>
              </Card>

              <div className="grid gap-8 lg:grid-cols-2">
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-sm font-black">
                      <span className="text-slate-400 uppercase tracking-widest">Mission Progress</span>
                      <span className="text-red-600">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full" />
                  </div>

                  <div className="flex gap-4">
                    {!isNavigating ? (
                      <Button size="lg" className="flex-1 h-20 bg-red-600 hover:bg-red-700 text-white text-2xl font-black rounded-[1.5rem] shadow-2xl shadow-red-100 dark:shadow-none transition-all active:scale-95" onClick={startNavigation} disabled={!route}>
                        START MISSION
                        <Play size={28} className="ml-3 fill-current" />
                      </Button>
                    ) : (
                      <Button size="lg" variant="destructive" className="flex-1 h-20 text-2xl font-black rounded-[1.5rem] shadow-2xl transition-all active:scale-95" onClick={() => setIsNavigating(false)}>
                        ABORT MISSION
                        <Square size={28} className="ml-3 fill-current" />
                      </Button>
                    )}
                    <Button size="lg" variant="outline" className="h-20 w-20 rounded-[1.5rem] border-4 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-95">
                      <Ambulance size={32} />
                    </Button>
                  </div>
                </div>

                <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2rem] overflow-hidden bg-slate-50/50 dark:bg-slate-800/50">
                  <CardHeader className="p-6 border-b dark:border-slate-800 flex flex-row items-center justify-between">
                    <CardTitle className="text-sm font-black flex items-center gap-2">
                      <History className="text-slate-400" size={16} />
                      Mission Log
                    </CardTitle>
                    <Badge variant="outline" className="rounded-full text-[10px] font-black border-slate-200 dark:border-slate-700">REAL-TIME</Badge>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {missionLog.length > 0 ? missionLog.map((log, i) => (
                        <motion.div 
                          key={i}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="flex gap-3 items-start"
                        >
                          <span className="text-[10px] font-mono text-slate-400 mt-1">{log.time}</span>
                          <div className={`p-2 rounded-xl text-xs font-bold flex-1 ${
                            log.type === 'success' ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400' : 
                            log.type === 'warn' ? 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-sm'
                          }`}>
                            {log.msg}
                          </div>
                        </motion.div>
                      )) : (
                        <div className="h-32 flex flex-col items-center justify-center text-slate-400 gap-2">
                          <MessageSquare size={24} className="opacity-20" />
                          <p className="text-xs font-bold">Awaiting mission start...</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          ) : (
            <div className="h-full min-h-[600px] flex flex-col items-center justify-center rounded-[3rem] border-4 border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-400 p-12 text-center group transition-all hover:bg-slate-50 dark:hover:bg-slate-900">
              <div className="p-10 rounded-full bg-white dark:bg-slate-800 shadow-2xl mb-8 group-hover:scale-110 transition-transform">
                <Ambulance size={80} className="opacity-20 text-red-600" />
              </div>
              <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-3">Ready for Dispatch</h2>
              <p className="max-w-sm mx-auto text-slate-500 font-medium leading-relaxed">
                Enter mission coordinates to calculate the fastest safe route avoiding all AI-detected hazards and environmental threats.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
