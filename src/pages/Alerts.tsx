import { motion } from "motion/react";
import { Bell, AlertTriangle, ShieldAlert, Info, Clock, MapPin, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const alerts = [
  {
    id: 1,
    type: "critical",
    title: "Major Structural Failure",
    location: "Sector 4, Downtown",
    time: "2 mins ago",
    description: "Multi-story building collapse reported. Rescue teams dispatched. Avoid the area.",
  },
  {
    id: 2,
    type: "warning",
    title: "Flash Flood Warning",
    location: "River Basin District",
    time: "15 mins ago",
    description: "Water levels rising rapidly. Residents in low-lying areas should evacuate immediately.",
  },
  {
    id: 3,
    type: "info",
    title: "Road Reopened",
    location: "Highway 101 North",
    time: "45 mins ago",
    description: "Debris cleared. Traffic flow restored. Drive with caution.",
  },
  {
    id: 4,
    type: "warning",
    title: "Power Outage",
    location: "East Residential Zone",
    time: "1 hour ago",
    description: "Grid failure detected. Estimated restoration time: 4 hours.",
  },
];

export default function AlertsPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Real-Time Alerts</h1>
          <p className="text-slate-500">Stay informed with the latest emergency updates and warnings.</p>
        </div>
        <div className="relative">
          <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-red-600 animate-ping"></div>
          <Bell size={24} className="text-slate-400" />
        </div>
      </div>

      <div className="space-y-4">
        {alerts.map((alert, i) => (
          <motion.div
            key={alert.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className={`border-l-4 overflow-hidden ${
              alert.type === "critical" ? "border-l-red-600 bg-red-50/30" :
              alert.type === "warning" ? "border-l-yellow-500 bg-yellow-50/30" : "border-l-blue-500 bg-blue-50/30"
            }`}>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className={`mt-1 rounded-full p-2 ${
                    alert.type === "critical" ? "bg-red-100 text-red-600" :
                    alert.type === "warning" ? "bg-yellow-100 text-yellow-600" : "bg-blue-100 text-blue-600"
                  }`}>
                    {alert.type === "critical" ? <ShieldAlert size={20} /> : 
                     alert.type === "warning" ? <AlertTriangle size={20} /> : <Info size={20} />}
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-lg">{alert.title}</h3>
                      <Badge variant="outline" className="bg-white/50">{alert.time}</Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-500">
                      <span className="flex items-center gap-1"><MapPin size={14} /> {alert.location}</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">{alert.description}</p>
                    <div className="pt-2 flex gap-2">
                      <Button variant="ghost" size="sm" className="text-xs h-8">View on Map</Button>
                      <Button variant="ghost" size="sm" className="text-xs h-8">Share Alert</Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Button variant="outline" className="w-full py-6 border-dashed border-2 text-slate-500">
        Load Older Alerts
      </Button>
    </div>
  );
}
