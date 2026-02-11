export interface EnergyIsolation {
  type: string;
  equipment: string;
  isolationMethods: string[];
  isolatedBy: string;
}

export type HodStatus = "Pending" | "Approved" | "Rejected";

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

  hodStatus: HodStatus;
  hodRemark?: string;

  closureChecks: string[];
  verificationDateTime: string;
  permitClosureRemark: string;
  verificationSign: string;
}

// Initial mock data
export let permits: Permit[] = [
  {
    id: 1,
    permitNo: 101,
    permitDateTime: new Date().toISOString(),
    permitTypes: ["Electrical"],
    equipmentLocation: "Plant A",
    jobDetails: "Fix motor",
    departments: ["Maintenance"],
    jobInitiator: "John Doe",
    expectedCompletion: new Date().toISOString(),
    hazards: ["Electric Shock"],
    controlMeasures: ["Isolation", "PPE"],
    energyIsolation: [
      { type: "Electrical", equipment: "Motor 1", isolationMethods: ["Lockout"], isolatedBy: "John Doe" },
    ],
    jobInitiatorSign: "John Doe",
    jobIssuerSign: "Jane Smith",
    permitValidity: ["08:00-17:00"],
    permitValidUntil: new Date().toISOString(),
    actualCompletion: "",
    hodStatus: "Pending",
    closureChecks: ["Checked isolation"],
    verificationDateTime: "",
    permitClosureRemark: "",
    verificationSign: "",
  },
  {
    id: 2,
    permitNo: 102,
    permitDateTime: new Date().toISOString(),
    permitTypes: ["Mechanical"],
    equipmentLocation: "Plant B",
    jobDetails: "Replace valve",
    departments: ["Maintenance"],
    jobInitiator: "Alice",
    expectedCompletion: new Date().toISOString(),
    hazards: ["High pressure"],
    controlMeasures: ["Isolation", "PPE"],
    energyIsolation: [
      { type: "Mechanical", equipment: "Valve 2", isolationMethods: ["Lockout"], isolatedBy: "Alice" },
    ],
    jobInitiatorSign: "Alice",
    jobIssuerSign: "Bob",
    permitValidity: ["09:00-18:00"],
    permitValidUntil: new Date().toISOString(),
    actualCompletion: "",
    hodStatus: "Approved",
    closureChecks: ["Checked isolation"],
    verificationDateTime: "",
    permitClosureRemark: "",
    verificationSign: "",
  },
];
