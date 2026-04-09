import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { Loader2, AlertCircle, ShieldAlert, CheckCircle2, ArrowRight, RefreshCcw, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { analyzeDamage } from "@/src/lib/gemini";
import { storage, DisasterReport } from "@/src/lib/storage";

interface AnalysisResult {
  damageType: string;
  detectedIssues: string[];
  severity: "Low" | "Medium" | "High";
  confidence: number;
  description: string;
}

export default function AnalysisPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const image = location.state?.image;
  const reportLocation = location.state?.location;

  useEffect(() => {
    if (!image) {
      navigate("/upload");
      return;
    }

    const runAnalysis = async () => {
      const data = await analyzeDamage(image);
      setResult(data);
      setIsAnalyzing(false);
    };

    runAnalysis();
  }, [image, navigate]);

  const handleConfirm = () => {
    if (!result || !image) return;

    const newReport: DisasterReport = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      image,
      damageType: result.damageType,
      severity: result.severity,
      confidence: result.confidence,
      description: result.description,
      location: reportLocation || { lat: 40.7128, lng: -74.0060 },
      status: "pending",
    };

    storage.saveReport(newReport);
    navigate("/map");
  };

  if (!image) return null;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">AI Intelligence Report</h1>
        <Button variant="outline" onClick={() => navigate("/upload")}>
          <RefreshCcw size={18} className="mr-2" />
          Discard & Rescan
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image Preview */}
        <Card className="overflow-hidden border-slate-200 shadow-xl">
          <CardContent className="p-0 aspect-square bg-slate-900 relative">
            <img src={image} alt="Reported Damage" className="h-full w-full object-contain" />
            {!isAnalyzing && (
              <div className="absolute inset-0 pointer-events-none">
                {/* Simulated AI Bounding Boxes */}
                <div className="absolute top-1/4 left-1/4 w-1/2 h-1/2 border-2 border-red-500 rounded-sm animate-pulse">
                  <Badge className="absolute -top-6 left-0 bg-red-500 rounded-none">DETECTED: {result?.damageType}</Badge>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Analysis Results */}
        <div className="space-y-6">
          {isAnalyzing ? (
            <Card className="h-full flex flex-col items-center justify-center p-12 text-center space-y-6 border-slate-200 bg-slate-50/50">
              <div className="relative">
                <Loader2 size={64} className="animate-spin text-red-600" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-8 w-8 bg-white rounded-full"></div>
                </div>
              </div>
              <div className="space-y-2">
                <CardTitle className="text-2xl">Neural Analysis in Progress</CardTitle>
                <p className="text-slate-500 max-w-xs mx-auto">
                  Our AI models are scanning for structural damage, road blockages, and flood patterns...
                </p>
              </div>
              <div className="w-full max-w-xs h-2 bg-slate-200 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="h-full bg-red-600"
                />
              </div>
            </Card>
          ) : (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <Card className="border-slate-200 shadow-lg">
                <CardHeader className="border-b bg-slate-50/50">
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <ShieldAlert className="text-red-600" />
                    Multi-Problem Detection
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-8">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Primary Classification</p>
                      <p className="text-xl font-black text-slate-900">{result?.damageType}</p>
                    </div>
                    <div className="space-y-1 text-right">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Severity Assessment</p>
                      <Badge className={`text-sm px-3 py-1 ${
                        result?.severity === "High" ? "bg-red-600" :
                        result?.severity === "Medium" ? "bg-yellow-500" : "bg-green-600"
                      }`}>
                        {result?.severity} RISK
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Detected Issues</p>
                    <div className="flex flex-wrap gap-2">
                      {result?.detectedIssues.map((issue, i) => (
                        <Badge key={i} variant="outline" className="bg-slate-50 border-slate-200 text-slate-700">
                          {issue}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-end">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">AI Confidence</p>
                      <p className="text-lg font-black text-red-600">{result?.confidence}%</p>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${result?.confidence}%` }}
                        className="h-full bg-red-600"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 p-4 rounded-lg bg-slate-900 text-slate-100">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Technical Summary</p>
                    <p className="text-sm leading-relaxed font-mono">{result?.description}</p>
                  </div>
                </CardContent>
              </Card>

              <div className="flex flex-col gap-3">
                <Button className="w-full h-14 text-lg font-bold bg-red-600 hover:bg-red-700 shadow-lg shadow-red-100" onClick={handleConfirm}>
                  CONFIRM & SYNC TO MAP
                  <ArrowRight size={20} className="ml-2" />
                </Button>
                <Button variant="outline" className="w-full h-14 text-lg font-bold" onClick={() => navigate("/rescue")}>
                  INITIATE RESCUE PROTOCOL
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
