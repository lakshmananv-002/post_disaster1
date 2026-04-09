import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Camera, Upload, MapPin, Clock, AlertCircle, CheckCircle2, Loader2, X, Plane, Globe, Zap, Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { storage, DisasterReport } from "@/src/lib/storage";

export default function UploadPage() {
  const [image, setImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [inputSource, setInputSource] = useState<"manual" | "drone" | "satellite">("manual");
  const [droneActive, setDroneActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceText, setVoiceText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (droneActive) {
      interval = setInterval(() => {
        const randomId = Math.floor(Math.random() * 1000);
        setImage(`https://picsum.photos/seed/drone-${randomId}/800/600`);
        setDroneActive(false);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [droneActive]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition((position) => {
            setLocation({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            });
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleVoice = () => {
    if (!isRecording) {
      setIsRecording(true);
      setTimeout(() => {
        setVoiceText("Heavy structural damage observed in the residential building. Road is partially blocked by debris. Possible flooding in the basement.");
        setIsRecording(false);
      }, 3000);
    } else {
      setIsRecording(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!image) return;

    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      navigate("/analysis", { 
        state: { 
          image, 
          location: location || { lat: 40.7128, lng: -74.0060 },
          voiceText
        } 
      });
    }, 2000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Intelligence Acquisition</h1>
        <p className="text-slate-500 font-medium">Multi-source data ingestion for rapid disaster assessment.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {[
          { id: "manual", label: "Camera / File", icon: Camera, desc: "Mobile or laptop upload" },
          { id: "drone", label: "Drone Feed", icon: Plane, desc: "Simulated live drone stream" },
          { id: "satellite", label: "Satellite Data", icon: Globe, desc: "NASA/ISRO connection (Sim)" },
        ].map((source) => (
          <Card 
            key={source.id}
            className={`cursor-pointer transition-all border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-3xl ${inputSource === source.id ? "ring-4 ring-red-600 bg-red-50/30" : "hover:bg-slate-50 dark:hover:bg-slate-800"}`}
            onClick={() => setInputSource(source.id as any)}
          >
            <CardContent className="p-6 flex flex-col items-center text-center gap-3">
              <div className={`p-4 rounded-2xl ${inputSource === source.id ? "bg-red-600 text-white shadow-lg shadow-red-200" : "bg-slate-100 dark:bg-slate-800 text-slate-500"}`}>
                <source.icon size={28} />
              </div>
              <div>
                <p className="text-lg font-black">{source.label}</p>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">{source.desc}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-2">
        <Card className="border-none shadow-2xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2.5rem] overflow-hidden">
          <CardContent className="p-0">
            {!image ? (
              <div 
                className="flex flex-col items-center justify-center gap-6 py-32 bg-slate-50 dark:bg-slate-900/50 border-4 border-dashed border-slate-100 dark:border-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-all group"
                onClick={() => {
                  if (inputSource === "manual") fileInputRef.current?.click();
                  if (inputSource === "drone") setDroneActive(true);
                  if (inputSource === "satellite") {
                    setImage("https://picsum.photos/seed/satellite/800/600?grayscale");
                  }
                }}
              >
                {droneActive ? (
                  <div className="flex flex-col items-center gap-6">
                    <Loader2 size={64} className="animate-spin text-red-600" />
                    <p className="text-xl font-black text-red-600 animate-pulse uppercase tracking-widest">Connecting to Drone Feed...</p>
                  </div>
                ) : (
                  <>
                    <div className="h-24 w-24 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-xl text-slate-400 group-hover:scale-110 transition-transform">
                      {inputSource === "manual" && <Camera size={48} />}
                      {inputSource === "drone" && <Plane size={48} />}
                      {inputSource === "satellite" && <Globe size={48} />}
                    </div>
                    <div className="text-center space-y-2">
                      <p className="text-2xl font-black text-slate-900 dark:text-white">
                        {inputSource === "manual" && "Tap to capture or upload"}
                        {inputSource === "drone" && "Start Drone Simulation"}
                        {inputSource === "satellite" && "Request Satellite Imagery"}
                      </p>
                      <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">
                        {inputSource === "manual" && "Supports JPG, PNG up to 10MB"}
                        {inputSource === "drone" && "Simulates automatic periodic uploads"}
                        {inputSource === "satellite" && "Requires orbital clearance (Simulated)"}
                      </p>
                    </div>
                  </>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="image/*" 
                  className="hidden" 
                  capture="environment"
                />
              </div>
            ) : (
              <div className="relative aspect-square bg-slate-900">
                <img src={image} alt="Preview" className="h-full w-full object-contain" />
                <div className="absolute top-6 left-6 flex gap-2">
                  <Badge className="bg-red-600 px-4 py-1.5 font-black">LIVE FEED</Badge>
                  {inputSource === "drone" && <Badge variant="secondary" className="bg-black/50 text-white backdrop-blur border-none px-4 py-1.5 font-black">DRONE-042</Badge>}
                </div>
                <Button 
                  type="button"
                  variant="destructive" 
                  size="icon" 
                  className="absolute top-6 right-6 h-12 w-12 rounded-full shadow-2xl"
                  onClick={() => setImage(null)}
                >
                  <X size={24} />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          {/* Voice Reporting Card */}
          <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2rem]">
            <CardHeader className="p-8 pb-0">
              <CardTitle className="text-xl font-black flex items-center gap-2">
                <Mic className="text-red-600" />
                Voice Context
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className={`p-6 rounded-3xl border-2 transition-all min-h-[120px] flex items-center justify-center ${isRecording ? 'border-red-500 bg-red-50 dark:bg-red-900/10' : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50'}`}>
                {isRecording ? (
                  <div className="flex flex-col items-center gap-4">
                    <div className="flex gap-1 items-end h-8">
                      {[1,2,3,4,5,6,7,8].map(i => (
                        <motion.div 
                          key={i}
                          animate={{ height: [10, 30, 10] }}
                          transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                          className="w-1.5 bg-red-600 rounded-full"
                        />
                      ))}
                    </div>
                    <p className="text-red-600 font-black text-xs animate-pulse uppercase tracking-widest">Recording Audio...</p>
                  </div>
                ) : (
                  <p className={`text-sm font-medium italic ${voiceText ? 'text-slate-700 dark:text-slate-200' : 'text-slate-400'}`}>
                    {voiceText ? `"${voiceText}"` : "Tap microphone to add verbal description of the damage."}
                  </p>
                )}
              </div>
              <Button 
                type="button"
                onClick={toggleVoice}
                className={`w-full h-16 rounded-2xl font-black text-lg ${isRecording ? 'bg-red-600 hover:bg-red-700 shadow-xl shadow-red-100' : 'bg-slate-900 dark:bg-slate-800 hover:bg-slate-800'}`}
              >
                {isRecording ? <MicOff className="mr-2" /> : <Mic className="mr-2" />}
                {isRecording ? 'STOP RECORDING' : voiceText ? 'RE-RECORD VOICE' : 'START VOICE REPORT'}
              </Button>
            </CardContent>
          </Card>

          {image && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2rem] p-8 space-y-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-xs font-black text-slate-400 uppercase tracking-widest">Extraction Meta</Label>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="flex items-center gap-1 rounded-lg font-black text-[10px]">
                        <MapPin size={10} />
                        {location ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : "40.7128, -74.0060"}
                      </Badge>
                      <Badge variant="secondary" className="flex items-center gap-1 rounded-lg font-black text-[10px]">
                        <Clock size={10} />
                        {new Date().toLocaleTimeString()}
                      </Badge>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="priority" className="text-xs font-black text-slate-400 uppercase tracking-widest">Manual Override</Label>
                    <Select defaultValue="auto">
                      <SelectTrigger id="priority" className="rounded-xl border-2 font-bold">
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="auto">AI Auto-Detect</SelectItem>
                        <SelectItem value="high">High Priority</SelectItem>
                        <SelectItem value="medium">Medium Priority</SelectItem>
                        <SelectItem value="low">Low Priority</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 text-xs font-bold border-2 border-blue-100 dark:border-blue-900/30">
                  <AlertCircle size={20} className="shrink-0" />
                  <p>Gemini AI will analyze this intelligence for structural integrity, hazard detection, and rescue prioritization.</p>
                </div>

                <Button type="submit" className="w-full h-20 text-xl font-black bg-red-600 hover:bg-red-700 shadow-2xl shadow-red-100 rounded-3xl transition-all active:scale-95" disabled={isUploading}>
                  {isUploading ? (
                    <>
                      <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                      RUNNING AI ANALYSIS...
                    </>
                  ) : (
                    "ANALYZE & REPORT"
                  )}
                </Button>
              </Card>
            </motion.div>
          )}
        </div>
      </form>
    </div>
  );
}
