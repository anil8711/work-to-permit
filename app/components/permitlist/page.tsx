"use client";

import { useEffect, useState } from "react";

/* ================= TYPES ================= */
export type HodStatus = "Pending" | "Approved" | "Rejected";

export interface EnergyIsolation {
  type: string;
  equipment: string;
  isolationMethods: string[];
  isolatedBy: string;
}

export interface Permit {
  id: number;
  permitNo: number;
  permitDateTime: string;
  permitTypes: string[];
  equipmentLocation: string;
  jobDetails: string;
  departments: string[];
  jobInitiator: string;
  expectedCompletion: string;
  hazards: string[];
  controlMeasures: string[];
  energyIsolation: EnergyIsolation[];
  jobInitiatorSign: string;
  jobIssuerSign: string;
  permitValidity: string[];
  permitValidUntil: string;
  actualCompletion: string;
  closureChecks: string[];
  verificationDateTime: string;
  permitClosureRemark: string;
  verificationSign: string;
  hodStatus: HodStatus;
  hodRemark?: string;
}

/* ================= DATE TIME FORMATTER ================= */
const formatDateTime = (value?: string) => {
  if (!value) return "-";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(new Date(value));
  } catch (error) {
    console.error("Error formatting date:", value, error);
    return "-";
  }
};

/* ================= STATUS LOGIC ================= */
const getPermitStatus = (permit: Permit) => {
  if (!permit) return "Unknown";
  
  try {
    if (permit.permitValidUntil && new Date() > new Date(permit.permitValidUntil)) return "Expired";
    return "Open";
  } catch (error) {
    return "Unknown";
  }
};

const canClosePermit = (permit: Permit) => {
  if (!permit) return false;
  return permit.hodStatus === "Approved" && !permit.actualCompletion;
};

/* ================= BADGES ================= */
const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    Open: "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-sm",
    Expired: "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-sm",
    Unknown: "bg-gradient-to-r from-gray-500 to-gray-600 text-white shadow-sm",
  };
  return (
    <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${styles[status] || styles.Unknown}`}>
      {status}
    </span>
  );
};

const HodStatusBadge = ({ status }: { status: HodStatus }) => {
  const styles = {
    Pending: "bg-gradient-to-r from-yellow-500 to-yellow-600 text-white",
    Approved: "bg-gradient-to-r from-green-500 to-green-600 text-white",
    Rejected: "bg-gradient-to-r from-red-500 to-red-600 text-white",
  };
  return (
    <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${styles[status]}`}>
      HOD: {status}
    </span>
  );
};

/* ================= MODAL ================= */
function PermitDetailModal({
  permit,
  onClose,
  onUpdate,
}: {
  permit: Permit;
  onClose: () => void;
  onUpdate: (updated: Permit) => void;
}) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateHodStatus = async (status: HodStatus) => {
    setIsUpdating(true);
    setError(null);
    try {
      const res = await fetch(`/api/permit/${permit.id}/hod`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hodStatus: status }),
      });
      
      if (!res.ok) {
        throw new Error(`Failed to update HOD status: ${res.statusText}`);
      }
      
      const result = await res.json();
      
      // Handle different API response structures
      if (result.success && result.data) {
        onUpdate(result.data);
      } else if (result.success && result.permit) {
        onUpdate(result.permit);
      } else if (result.success) {
        // If API only returns success, update local state
        onUpdate({ ...permit, hodStatus: status });
      } else {
        throw new Error(result.message || "Failed to update HOD status");
      }
    } catch (error: any) {
      console.error("Error updating HOD status:", error);
      setError(error.message || "Failed to update HOD status");
    } finally {
      setIsUpdating(false);
    }
  };

  const closePermit = async () => {
    setIsClosing(true);
    setError(null);
    try {
      const res = await fetch(`/api/permit/${permit.id}/close`, { 
        method: "PUT",
        headers: { "Content-Type": "application/json" },
      });
      
      if (!res.ok) {
        throw new Error(`Failed to close permit: ${res.statusText}`);
      }
      
      const result = await res.json();
      
      // Handle different API response structures
      if (result.success && result.data) {
        onUpdate(result.data);
      } else if (result.success && result.permit) {
        onUpdate(result.permit);
      } else if (result.success) {
        // If API only returns success, update local state with current date
        const now = new Date().toISOString();
        onUpdate({ ...permit, actualCompletion: now });
      } else {
        throw new Error(result.message || "Failed to close permit");
      }
    } catch (error: any) {
      console.error("Error closing permit:", error);
      setError(error.message || "Failed to close permit");
    } finally {
      setIsClosing(false);
    }
  };

  const Row = ({ label, value }: { label: string; value?: string }) => (
    <div className="mb-3 last:mb-0">
      <div className="flex items-start">
        <span className="w-1.5 h-6 bg-blue-500 rounded-full mr-3 mt-1 shrink-0"></span>
        <div className="flex-1">
          <p className="text-sm font-semibold text-gray-700 mb-1">{label}</p>
          <p className="text-gray-600 bg-gray-50 rounded-lg p-3 border border-gray-200">
            {value || "-"}
          </p>
        </div>
      </div>
    </div>
  );

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="mb-6 last:mb-0">
      <div className="flex items-center mb-4">
        <div className="w-1.5 h-6 bg-blue-600 rounded-full mr-3"></div>
        <h4 className="text-lg font-bold text-gray-800">{title}</h4>
      </div>
      {children}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-linear-to-r from-blue-600 to-blue-800 text-white p-6">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-2xl font-bold">Permit #{permit.permitNo}</h3>
              <div className="flex gap-2 mt-2 flex-wrap">
                <StatusBadge status={getPermitStatus(permit)} />
                <HodStatusBadge status={permit.hodStatus} />
              </div>
            </div>
            <button 
              onClick={onClose} 
              className="text-2xl text-white/80 hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content - Scrollable */}
        <div className="p-6 overflow-y-auto flex-1">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                <p className="text-red-700">{error}</p>
              </div>
            </div>
          )}
          
          <div className="space-y-6">
            {/* HOD Approval Section */}
            <div className="bg-linear-to-br from-blue-50 to-white rounded-xl border border-blue-200 p-5 shadow-sm">
              <div className="flex items-center mb-4">
                <div className="w-1.5 h-6 bg-purple-600 rounded-full mr-3"></div>
                <h4 className="text-lg font-bold text-gray-800">HOD Approval Actions</h4>
              </div>
              <div className="flex flex-wrap gap-3">
                <button 
                  onClick={() => updateHodStatus("Approved")} 
                  disabled={isUpdating}
                  className="bg-linear-to-r from-green-600 to-green-700 text-white px-5 py-2.5 rounded-lg hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                >
                  {isUpdating ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                      </svg>
                      Approve
                    </>
                  )}
                </button>
                <button 
                  onClick={() => updateHodStatus("Rejected")} 
                  disabled={isUpdating}
                  className="bg-linear-to-r from-red-600 to-red-700 text-white px-5 py-2.5 rounded-lg hover:from-red-700 hover:to-red-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                  Reject
                </button>
                <button 
                  onClick={() => updateHodStatus("Pending")} 
                  disabled={isUpdating}
                  className="bg-linear-to-r from-yellow-500 to-yellow-600 text-white px-5 py-2.5 rounded-lg hover:from-yellow-600 hover:to-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  Mark Pending
                </button>
              </div>
            </div>

            {/* Close Permit Button */}
            {canClosePermit(permit) && (
              <div className="bg-linear-to-br from-green-50 to-white rounded-xl border border-green-200 p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-gray-800 mb-1">Ready to Close Permit</h4>
                    <p className="text-sm text-gray-600">This permit has been approved by HOD and can now be closed.</p>
                  </div>
                  <button 
                    onClick={closePermit} 
                    disabled={isClosing}
                    className="bg-linear-to-r from-blue-700 to-blue-800 text-white px-6 py-3 rounded-lg hover:from-blue-800 hover:to-blue-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                  >
                    {isClosing ? (
                      <>
                        <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Closing...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                        Close Permit
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Permit Details */}
            <Section title="Basic Information">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Row label="Permit Date & Time" value={formatDateTime(permit.permitDateTime)} />
                <Row label="Expected Completion" value={formatDateTime(permit.expectedCompletion)} />
                <Row label="Equipment Location" value={permit.equipmentLocation} />
                <Row label="Job Initiator" value={permit.jobInitiator} />
              </div>
            </Section>

            <Section title="Job Details">
              <Row label="Job Details" value={permit.jobDetails} />
            </Section>

            <Section title="Classifications">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Row label="Permit Types" value={permit.permitTypes?.join(", ") || "-"} />
                <Row label="Departments" value={permit.departments?.join(", ") || "-"} />
              </div>
            </Section>

            <Section title="Validity & Status">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Row label="Permit Validity" value={permit.permitValidity?.join(", ") || "-"} />
                <Row label="Permit Valid Until" value={formatDateTime(permit.permitValidUntil)} />
              </div>
            </Section>

            <Section title="Safety Information">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Row label="Hazards Identified" value={permit.hazards?.join(", ") || "-"} />
                <Row label="Control Measures" value={permit.controlMeasures?.join(", ") || "-"} />
              </div>
            </Section>

            <Section title="Energy Isolation">
              <div className="space-y-4">
                {permit.energyIsolation?.map((e, i) => (
                  <div key={i} className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                    <div className="flex items-center mb-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                      <h5 className="font-semibold text-gray-700">Isolation #{i + 1}</h5>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Type</p>
                        <p className="text-gray-800">{e.type || "-"}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Equipment</p>
                        <p className="text-gray-800">{e.equipment || "-"}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Methods</p>
                        <p className="text-gray-800">{e.isolationMethods?.join(", ") || "-"}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Isolated By</p>
                        <p className="text-gray-800">{e.isolatedBy || "-"}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            <Section title="Signatures">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Row label="Job Initiator Sign" value={permit.jobInitiatorSign} />
                <Row label="Job Issuer Sign" value={permit.jobIssuerSign} />
                <Row label="Verification Sign" value={permit.verificationSign} />
              </div>
            </Section>

            <Section title="Closure Information">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Row label="Actual Completion" value={formatDateTime(permit.actualCompletion)} />
                <Row label="Closure Checks" value={permit.closureChecks?.join(", ") || "-"} />
                <Row label="Verification Date & Time" value={formatDateTime(permit.verificationDateTime)} />
                <Row label="Closure Remark" value={permit.permitClosureRemark} />
                <Row label="HOD Remark" value={permit.hodRemark} />
              </div>
            </Section>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end">
          <button 
            onClick={onClose} 
            className="px-6 py-2.5 bg-linear-to-r from-gray-600 to-gray-700 text-white rounded-lg hover:from-gray-700 hover:to-gray-800 transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= MAIN PAGE ================= */
export default function PermitList() {
  const [permits, setPermits] = useState<Permit[]>([]);
  const [selected, setSelected] = useState<Permit | null>(null);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPermits = async () => {
    const isInitial = !refreshing;
    if (isInitial) setLoading(true);
    setError(null);
    
    try {
      const res = await fetch("/api/permit");
      
      if (!res.ok) {
        throw new Error(`Failed to fetch permits: ${res.status} ${res.statusText}`);
      }
      
      const data = await res.json();
      
      if (data.success && Array.isArray(data.data)) {
        setPermits(data.data);
      } else {
        console.error("Unexpected API response structure:", data);
        // Try to handle different response structures
        if (Array.isArray(data)) {
          setPermits(data);
        } else if (data.permits && Array.isArray(data.permits)) {
          setPermits(data.permits);
        } else {
          throw new Error("Invalid response format from server");
        }
      }
    } catch (error: any) {
      console.error("Error fetching permits:", error);
      setError(error.message || "Failed to load permits");
      setPermits([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { 
    fetchPermits(); 
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchPermits();
  };

  const filteredPermits = permits.filter((p) => {
    if (!p) return false;
    
    const searchLower = search.toLowerCase();
    return (
      p.permitNo?.toString().includes(search) ||
      p.jobDetails?.toLowerCase().includes(searchLower) ||
      p.equipmentLocation?.toLowerCase().includes(searchLower) ||
      p.jobInitiator?.toLowerCase().includes(searchLower)
    );
  });

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentPermits = filteredPermits.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredPermits.length / itemsPerPage);

  const handleUpdate = (updated: Permit) => {
    // Validate the updated object
    if (!updated || typeof updated !== 'object') {
      console.error("Invalid updated object:", updated);
      return;
    }
    
    if (!updated.id) {
      console.error("Updated permit missing id:", updated);
      return;
    }
    
    setPermits((prev) => {
      if (!Array.isArray(prev)) {
        console.error("Previous state is not an array:", prev);
        return prev;
      }
      
      return prev.map(p => {
        if (!p || !p.id) return p;
        return p.id === updated.id ? updated : p;
      });
    });
    
    setSelected(updated);
  };

  const LoadingSpinner = () => (
    <div className="flex justify-center items-center p-12">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Error Banner */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                <p className="text-red-700 font-medium">{error}</p>
              </div>
              <button 
                onClick={fetchPermits}
                className="text-sm text-red-600 hover:text-red-800 font-medium"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-800">Permit List</h2>
              <p className="text-gray-600 mt-1">Manage and review all work permits</p>
            </div>
            <button
              onClick={handleRefresh}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {refreshing ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Refreshing...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                  </svg>
                  Refresh
                </>
              )}
            </button>
          </div>

          {/* Search & Controls */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search by permit no, job details, location, or initiator..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 pl-12 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                    </svg>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-gray-700 font-medium">Show:</span>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {[5, 10, 20, 50].map((n) => (
                      <option key={n} value={n}>{n} items</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            
            <div className="mt-4 text-sm text-gray-600">
              Showing {filteredPermits.length} permit{filteredPermits.length !== 1 ? 's' : ''}
              {search && ` matching "${search}"`}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <LoadingSpinner />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-linear-to-r from-blue-600 to-blue-700">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">Permit No</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">Date & Time</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">Location</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">Job Initiator</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">Departments</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {currentPermits.map((p, i) => (
                      p ? (
                        <tr 
                          key={p.id || i} 
                          onClick={() => setSelected(p)} 
                          className={`hover:bg-blue-50 cursor-pointer transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                              <span className="font-semibold text-gray-900">#{p.permitNo || 'N/A'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                            {formatDateTime(p.permitDateTime)}
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-gray-900 font-medium">{p.equipmentLocation || 'N/A'}</div>
                            <div className="text-sm text-gray-500 truncate max-w-xs">{p.jobDetails || ''}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                            {p.jobInitiator || 'N/A'}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-1">
                              {p.departments?.map((dept, idx) => (
                                <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                                  {dept}
                                </span>
                              )) || <span className="text-gray-400 text-xs">No departments</span>}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col gap-2">
                              <StatusBadge status={getPermitStatus(p)} />
                              <HodStatusBadge status={p.hodStatus} />
                            </div>
                          </td>
                        </tr>
                      ) : null
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards */}
            <div className="lg:hidden space-y-4">
              {currentPermits.map((p, index) => (
                p ? (
                  <div 
                    key={p.id || index} 
                    onClick={() => setSelected(p)} 
                    className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 active:bg-gray-50 transition-all"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <h3 className="font-bold text-gray-900">Permit #{p.permitNo || 'N/A'}</h3>
                        </div>
                        <p className="text-sm text-gray-500">{formatDateTime(p.permitDateTime)}</p>
                      </div>
                      <HodStatusBadge status={p.hodStatus} />
                    </div>
                    
                    <div className="space-y-2 mb-3">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Location</p>
                        <p className="text-gray-800">{p.equipmentLocation || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Job Initiator</p>
                        <p className="text-gray-800">{p.jobInitiator || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Departments</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {p.departments?.map((dept, idx) => (
                            <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                              {dept}
                            </span>
                          )) || <span className="text-gray-400 text-xs">No departments</span>}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <StatusBadge status={getPermitStatus(p)} />
                      <span className="text-blue-600 text-sm font-medium">Tap to view details →</span>
                    </div>
                  </div>
                ) : null
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && filteredPermits.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mt-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="text-gray-700">
                    Page <span className="font-semibold">{currentPage}</span> of <span className="font-semibold">{totalPages}</span>
                    <span className="mx-2">•</span>
                    <span>{filteredPermits.length} total permits</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} 
                      disabled={currentPage === 1}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path>
                      </svg>
                      Previous
                    </button>
                    
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }
                        
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`w-10 h-10 rounded-lg transition-all ${currentPage === pageNum 
                              ? 'bg-blue-600 text-white' 
                              : 'text-gray-700 hover:bg-gray-100'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>
                    
                    <button 
                      onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} 
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                    >
                      Next
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Empty State */}
        {!loading && filteredPermits.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 text-gray-300">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No permits found</h3>
            <p className="text-gray-500 mb-4">
              {search ? 'Try adjusting your search terms' : 'No permits have been created yet'}
            </p>
            {search && (
              <button
                onClick={() => setSearch("")}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                Clear search
              </button>
            )}
          </div>
        )}

        {/* Modal */}
        {selected && (
          <PermitDetailModal 
            permit={selected} 
            onClose={() => setSelected(null)} 
            onUpdate={handleUpdate} 
          />
        )}
      </div>
    </div>
  );
}