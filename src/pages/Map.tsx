import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router-dom";
import { 
  Map as MapIcon, 
  Filter, 
  Layers, 
  Navigation, 
  Search, 
  Info, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  MapPin, 
  Clock, 
  X,
  Maximize2,
  Ambulance
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { storage, DisasterReport } from "@/src/lib/storage";
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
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

export default function MapPage() {
  const navigate = useNavigate();
  const [reports, setReports] = useState<DisasterReport[]>([]);
  const [selectedMarker, setSelectedMarker] = useState<DisasterReport | null>(null);
  const [filter, setFilter] = useState("all");
  const [mapCenter, setMapCenter] = useState<[number, number]>([40.7128, -74.0060]);

  useEffect(() => {
    const data = storage.getReports();
    setReports(data);
    if (data.length > 0) {
      setMapCenter([data[0].location.lat, data[0].location.lng]);
    }
  }, []);

  const filteredReports = reports.filter(r => {
    if (filter === "all") return true;
    return r.damageType.toLowerCase().includes(filter.toLowerCase());
  });

  const getSeverityLabel = (report: DisasterReport) => {
    const type = report.damageType.split(' ')[0]; // e.g., "Building", "Road", "Flood"
    if (report.severity === "High") return `${type} Damaged Heavy`;
    if (report.severity === "Medium") return `${type} Damaged Moderate`;
    return `${type} Damaged Light`;
  };

  const getMarkerIcon = (severity: string) => {
    const color = severity === "High" ? "#ef4444" : severity === "Medium" ? "#f59e0b" : "#22c55e";
    return L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 15px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;"><div style="width: 8px; height: 8px; background-color: white; border-radius: 50%;"></div></div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
  };

  const handleDispatch = (report: DisasterReport) => {
    navigate(`/rescue?reportId=${report.id}`);
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tight text-slate-900">Intelligence Map</h1>
          <p className="text-slate-500 font-medium">Real-time geospatial visualization of AI-detected disaster zones.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 px-4 py-1.5 rounded-full font-bold">
            {reports.length} Reports Active
          </Badge>
          <Button variant="outline" size="sm" className="flex items-center gap-2 rounded-full font-bold border-2">
            <Layers size={16} />
            Satellite View
          </Button>
        </div>
      </div>

      <div className="relative flex-1 rounded-[2.5rem] overflow-hidden border-4 border-slate-900 bg-slate-100 shadow-2xl">
        {/* Real Leaflet Map */}
        <MapContainer 
          center={mapCenter} 
          zoom={13} 
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapRecenter center={mapCenter} />
          
          {filteredReports.map((report) => (
            <Marker 
              key={report.id} 
              position={[report.location.lat, report.location.lng]}
              icon={getMarkerIcon(report.severity)}
              eventHandlers={{
                click: () => setSelectedMarker(report),
              }}
            >
              <Popup className="custom-popup">
                <div className="p-1">
                  <p className="font-black text-slate-900">{report.damageType}</p>
                  <p className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full mt-1 w-fit ${
                    report.severity === "High" ? "bg-red-100 text-red-700" : 
                    report.severity === "Medium" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"
                  }`}>
                    {getSeverityLabel(report)}
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Search Bar Overlay */}
        <div className="absolute top-6 left-6 right-6 sm:left-6 sm:w-96 z-[1000]">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-600 transition-colors" size={20} />
            <Input 
              placeholder="Search coordinates or sectors..." 
              className="pl-12 h-14 bg-white/95 backdrop-blur shadow-2xl border-none rounded-2xl text-lg font-bold placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-red-600"
            />
          </div>
        </div>

        {/* Map Controls Overlay */}
        <div className="absolute bottom-8 right-8 flex flex-col gap-3 z-[1000]">
          <Button size="icon" className="h-14 w-14 rounded-2xl shadow-2xl bg-slate-900 text-white hover:bg-slate-800 border-2 border-white/20">
            <Navigation size={28} />
          </Button>
          <Button size="icon" className="h-14 w-14 rounded-2xl shadow-2xl bg-white text-slate-900 hover:bg-slate-100 border-2 border-slate-900">
            <Maximize2 size={28} />
          </Button>
        </div>

        {/* Legend Overlay */}
        <div className="absolute bottom-8 left-8 z-[1000] hidden sm:block">
          <Card className="bg-slate-900/95 backdrop-blur border-none shadow-2xl rounded-[2rem] text-white">
            <CardContent className="p-6 space-y-4">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Risk Classification</p>
              <div className="flex items-center gap-4 text-xs font-black">
                <div className="h-5 w-5 rounded-full bg-red-600 border-2 border-white shadow-[0_0_10px_rgba(239,68,68,0.5)]"></div>
                <span>CRITICAL (HIGH)</span>
              </div>
              <div className="flex items-center gap-4 text-xs font-black">
                <div className="h-5 w-5 rounded-full bg-yellow-500 border-2 border-white shadow-[0_0_10px_rgba(245,158,11,0.5)]"></div>
                <span>WARNING (MED)</span>
              </div>
              <div className="flex items-center gap-4 text-xs font-black">
                <div className="h-5 w-5 rounded-full bg-green-500 border-2 border-white shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
                <span>STABLE (LOW)</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Marker Info Panel Overlay */}
        <AnimatePresence>
          {selectedMarker && (
            <motion.div
              initial={{ x: 400, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 400, opacity: 0 }}
              className="absolute top-6 right-6 bottom-6 w-96 z-[1001]"
            >
              <Card className="h-full bg-white/98 backdrop-blur shadow-2xl border-none overflow-hidden flex flex-col rounded-[2.5rem]">
                <div className="relative h-56 bg-slate-900">
                  <img 
                    src={selectedMarker.image} 
                    alt="Damage" 
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent"></div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="absolute top-6 right-6 rounded-full bg-white/10 text-white hover:bg-white/20 backdrop-blur border border-white/20"
                    onClick={() => setSelectedMarker(null)}
                  >
                    <X size={24} />
                  </Button>
                  <div className="absolute bottom-6 left-6">
                    <Badge className={`px-4 py-1.5 rounded-full font-black text-xs shadow-lg ${
                      selectedMarker.severity === "High" ? "bg-red-600" : 
                      selectedMarker.severity === "Medium" ? "bg-yellow-500" : "bg-green-500"
                    }`}>
                      {getSeverityLabel(selectedMarker).toUpperCase()}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-8 flex-1 space-y-8 overflow-y-auto">
                  <div className="space-y-2">
                    <h3 className="text-2xl font-black text-slate-900 leading-tight">{selectedMarker.damageType}</h3>
                    <div className="flex items-center gap-2 text-xs font-black text-red-600 bg-red-50 w-fit px-3 py-1 rounded-full border border-red-100">
                      <ShieldAlert size={14} />
                      <span>AI CONFIDENCE: {selectedMarker.confidence}%</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                        <MapPin size={10} /> Coordinates
                      </p>
                      <p className="text-sm font-black text-slate-900">{selectedMarker.location.lat.toFixed(4)}, {selectedMarker.location.lng.toFixed(4)}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                        <Clock size={10} /> Detected
                      </p>
                      <p className="text-sm font-black text-slate-900">{new Date(selectedMarker.timestamp).toLocaleTimeString()}</p>
                    </div>
                  </div>

                  <div className="p-6 rounded-3xl bg-slate-900 text-slate-100 space-y-3 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                      <Info size={48} />
                    </div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">AI Intelligence Summary</p>
                    <p className="text-sm leading-relaxed font-medium italic">"{selectedMarker.description}"</p>
                  </div>

                  <div className="pt-2 space-y-4">
                    <Button 
                      className="w-full h-14 bg-red-600 hover:bg-red-700 font-black text-lg rounded-2xl shadow-xl shadow-red-100 transition-all active:scale-95 flex items-center justify-center gap-2"
                      onClick={() => handleDispatch(selectedMarker)}
                    >
                      <Ambulance size={24} />
                      DISPATCH RESCUE TEAM
                    </Button>
                    <Button variant="outline" className="w-full h-14 font-black text-lg rounded-2xl border-4 hover:bg-slate-50 transition-all active:scale-95">
                      MARK AS RESOLVED
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Tabs defaultValue="all" className="w-full" onValueChange={setFilter}>
        <TabsList className="bg-slate-100 p-1.5 rounded-[1.5rem] h-14 w-full sm:w-fit">
          <TabsTrigger value="all" className="rounded-xl font-black px-8 data-[state=active]:bg-white data-[state=active]:shadow-md">ALL REPORTS</TabsTrigger>
          <TabsTrigger value="building" className="rounded-xl font-black px-8 data-[state=active]:bg-white data-[state=active]:shadow-md">BUILDINGS</TabsTrigger>
          <TabsTrigger value="road" className="rounded-xl font-black px-8 data-[state=active]:bg-white data-[state=active]:shadow-md">ROADS</TabsTrigger>
          <TabsTrigger value="flood" className="rounded-xl font-black px-8 data-[state=active]:bg-white data-[state=active]:shadow-md">FLOOD</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
