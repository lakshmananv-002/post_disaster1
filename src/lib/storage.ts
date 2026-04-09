
export interface DisasterReport {
  id: string;
  timestamp: number;
  image: string;
  damageType: string;
  severity: "Low" | "Medium" | "High";
  confidence: number;
  description: string;
  location: {
    lat: number;
    lng: number;
    address?: string;
  };
  status: "pending" | "synced";
}

const STORAGE_KEY = "disaster_reports";

export const storage = {
  getReports: (): DisasterReport[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveReport: (report: DisasterReport) => {
    const reports = storage.getReports();
    reports.unshift(report);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  },

  updateReportStatus: (id: string, status: "pending" | "synced") => {
    const reports = storage.getReports();
    const index = reports.findIndex(r => r.id === id);
    if (index !== -1) {
      reports[index].status = status;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    }
  },

  deleteReport: (id: string) => {
    const reports = storage.getReports();
    const filtered = reports.filter(r => r.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  },

  getPendingCount: () => {
    return storage.getReports().filter(r => r.status === "pending").length;
  }
};
