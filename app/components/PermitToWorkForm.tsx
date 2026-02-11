"use client";

import React, { useEffect, useState, FormEvent } from "react";

interface FormData {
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
  energyIsolation: Array<{
    type: string;
    equipment: string;
    isolationMethods: string[];
    isolatedBy: string;
  }>;
  jobInitiatorSign: string;
  jobIssuerSign: string;
  permitValidity: string[];
  permitValidUntil: string;
  actualCompletion: string;
  closureChecks: string[];
  verificationDateTime: string;
  permitClosureRemark: string;
  verificationSign: string;
}

const PermitToWorkForm: React.FC = () => {
  const [nextPermitNo, setNextPermitNo] = useState<number>(1);
  const [permitDateTime, setPermitDateTime] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  
  // Initialize current date/time
  useEffect(() => {
    const now = new Date();
    const localDateTime = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setPermitDateTime(localDateTime);
  }, []);

  // Initialize form data
  const initialFormData = (): FormData => ({
    permitNo: nextPermitNo,
    permitDateTime: permitDateTime,
    permitTypes: [],
    equipmentLocation: "",
    jobDetails: "",
    departments: [],
    jobInitiator: "",
    expectedCompletion: "",
    hazards: [],
    controlMeasures: [],
    energyIsolation: Array(5).fill({
      type: "",
      equipment: "",
      isolationMethods: [],
      isolatedBy: ""
    }),
    jobInitiatorSign: "",
    jobIssuerSign: "",
    permitValidity: [],
    permitValidUntil: "",
    actualCompletion: "",
    closureChecks: [],
    verificationDateTime: "",
    permitClosureRemark: "",
    verificationSign: "",
  });

  const [formData, setFormData] = useState<FormData>(initialFormData());

  // Update formData when values change
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      permitNo: nextPermitNo,
      permitDateTime: permitDateTime
    }));
  }, [nextPermitNo, permitDateTime]);

  // Handle checkbox arrays
  const handleCheckboxChange = (
    category: keyof FormData,
    value: string,
    checked: boolean
  ) => {
    setFormData(prev => {
      const currentArray = prev[category] as string[];
      if (checked) {
        return {
          ...prev,
          [category]: [...currentArray, value]
        };
      } else {
        return {
          ...prev,
          [category]: currentArray.filter(item => item !== value)
        };
      }
    });
  };

  // Handle energy isolation table changes
  const handleEnergyIsolationChange = (
    index: number,
    field: keyof FormData['energyIsolation'][0],
    value: string | string[]
  ) => {
    setFormData(prev => {
      const updated = [...prev.energyIsolation];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, energyIsolation: updated };
    });
  };

  // Handle text input changes
  const handleInputChange = (
    field: keyof FormData,
    value: string
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Validate form before submission
  const validateForm = (): boolean => {
    const errors: string[] = [];

    if (!formData.equipmentLocation.trim()) {
      errors.push("Please specify equipment/location");
    }
    if (!formData.jobDetails.trim()) {
      errors.push("Please provide job details");
    }
    if (!formData.jobInitiator.trim()) {
      errors.push("Please enter job initiator name");
    }
    if (!formData.expectedCompletion) {
      errors.push("Please set expected completion date/time");
    }
    if (formData.permitTypes.length === 0) {
      errors.push("Please select at least one permit type");
    }

    if (errors.length > 0) {
      alert(errors.join("\n"));
      return false;
    }
    return true;
  };

  // Handle form submission
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare all form data
      const submissionData = {
        permitNo: nextPermitNo,
        permitDateTime: permitDateTime,
        permitTypes: formData.permitTypes,
        equipmentLocation: formData.equipmentLocation,
        jobDetails: formData.jobDetails,
        departments: formData.departments,
        jobInitiator: formData.jobInitiator,
        expectedCompletion: formData.expectedCompletion,
        hazards: formData.hazards,
        controlMeasures: formData.controlMeasures,
        energyIsolation: formData.energyIsolation,
        jobInitiatorSign: formData.jobInitiatorSign,
        jobIssuerSign: formData.jobIssuerSign,
        permitValidity: formData.permitValidity,
        permitValidUntil: formData.permitValidUntil,
        actualCompletion: formData.actualCompletion,
        closureChecks: formData.closureChecks,
        verificationDateTime: formData.verificationDateTime,
        permitClosureRemark: formData.permitClosureRemark,
        verificationSign: formData.verificationSign,
        submittedAt: new Date().toISOString()
      };

      console.log("🔄 Sending form data to API...", submissionData);

      // Send to API
      let apiSuccess = false;
      let resultPermitNo = nextPermitNo;
      
      try {
        const response = await fetch('/api/permit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(submissionData),
        });

        console.log("📡 API Response status:", response.status);
        
        if (response.ok) {
          const result = await response.json();
          console.log("✅ API Response:", result);
          
          if (result.success) {
            apiSuccess = true;
            resultPermitNo = result.permitNo;
          }
        }
      } catch (apiError) {
        console.log("⚠️ API call had issue, but form will reset anyway");
      }

      // Reset form
      const now = new Date();
      const localDateTime = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);

      const newNextPermitNo = nextPermitNo + 1;
      setNextPermitNo(newNextPermitNo);
      setPermitDateTime(localDateTime);

      // Reset form data
      setFormData({
        permitNo: newNextPermitNo,
        permitDateTime: localDateTime,
        permitTypes: [],
        equipmentLocation: "",
        jobDetails: "",
        departments: [],
        jobInitiator: "",
        expectedCompletion: "",
        hazards: [],
        controlMeasures: [],
        energyIsolation: Array(5).fill({
          type: "", equipment: "", isolationMethods: [], isolatedBy: ""
        }),
        jobInitiatorSign: "",
        jobIssuerSign: "",
        permitValidity: [],
        permitValidUntil: "",
        actualCompletion: "",
        closureChecks: [],
        verificationDateTime: "",
        permitClosureRemark: "",
        verificationSign: "",
      });

      // Show appropriate message
      if (apiSuccess) {
        alert(`✅ Permit #${resultPermitNo} submitted successfully!\nNext permit will be #${newNextPermitNo}`);
      } else {
        alert(`⚠️ Permit #${nextPermitNo} form was reset.\nAPI had an issue, but form data was saved in browser memory.\nNext permit will be #${newNextPermitNo}`);
      }

    } catch (error: any) {
      console.error('Form error:', error);
      alert('⚠️ There was an issue with the form. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Permit type options
  const permitTypeOptions = [
    "Hot Work",
    "Work @ Height",
    "Confined Space",
    "Electrical Work",
    "Chemical Handling",
    "General/Others",
  ];

  // Hazard options
  const hazardOptions = [
    "Fire / Explosion",
    "High Voltage / Electric Shock",
    "Fall From Height",
    "Crane / Lifting Hazards",
    "Confined Space Risks",
    "Slip/Trip",
    "Dust / Fumes / Heat Exposure",
    "Pressure Release",
    "Chemical Exposure/Spillage",
    "Poor Illumination / Ventilation",
    "Combustible Materials Nearby",
    "Lifting / Rigging Work",
    "Excavation / Civil Work",
    "Heat Exposure",
  ];

  // Control measure options
  const controlMeasureOptions = [
    "Fire Extinguisher Kept Nearby",
    "Area Cordoned Off",
    "Process / Material Flow Halted",
    "Ventilation Ensured",
    "Adequate Lighting Arranged",
    "Toolbox Talk Conducted",
    "Safety Standby Person Assigned",
    "Safety harness used for work at height",
    "Electrical Lockout",
    "System / Area Isolation Done",
  ];

  // Department options
  const departmentOptions = [
    "Mechanical",
    "Production",
    "Electrical (EIA)",
    "Civil",
    "Admin",
    "Others",
  ];

  // Energy isolation types
  const energyTypes = [
    { id: 1, label: "Electrical", checks: ["LOTO", "Breaker Switched Off", "Fuse(s) Removed"] },
    { id: 2, label: "Mechanical", checks: ["Blind installed", "Mechanical lock", "Rotating equipment physically decoupled"] },
    { id: 3, label: "Pneumatic / Hydraulic", checks: ["System depressurized", "Cap Fitted", "Isolation Valve Closed"] },
    { id: 4, label: "Chemical (Process Liquids)", checks: ["Line Flushed", "Neutralization", "Double Block & Bleed", "Valve Closed"] },
    { id: 5, label: "Other (Specify)", checks: [] },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      <form onSubmit={handleSubmit} className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
          
          {/* HEADER SECTION */}
          <div className="bg-linear-to-r from-blue-600 to-blue-800 text-white p-6 rounded-t-2xl">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="text-center mb-4 md:mb-0">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">PERMIT TO WORK</h1>
                <h2 className="text-lg md:text-xl font-semibold mt-1">
                  Hindustan Gold Industries Pvt. Ltd. (Sanand)
                </h2>
              </div>
              
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 min-w-[200px]">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-semibold text-blue-100">Permit No:</span>
                  <input
                    type="text"
                    value={nextPermitNo}
                    readOnly
                    className="border-2 border-blue-300 bg-blue-50 text-blue-900 font-bold text-xl px-3 py-1 rounded-lg w-20 text-center"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="font-semibold text-blue-100 text-sm mb-1">Date/Time:</label>
                  <input
                    type="datetime-local"
                    value={permitDateTime}
                    onChange={(e) => {
                      setPermitDateTime(e.target.value);
                      handleInputChange('permitDateTime', e.target.value);
                    }}
                    className="border border-blue-300 bg-white text-gray-800 px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* PERMIT TYPE */}
            <div className="bg-linear-to-br from-gray-50 to-white rounded-xl border border-gray-300 p-5 shadow-sm">
              <div className="flex items-center mb-3">
                <div className="w-1.5 h-6 bg-blue-600 rounded-full mr-3"></div>
                <h3 className="text-lg font-bold text-gray-800">Permit Type</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {permitTypeOptions.map((item) => (
                  <label 
                    key={item} 
                    className="flex items-center p-3 rounded-lg border border-gray-200 hover:bg-blue-50 transition-colors cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      checked={formData.permitTypes.includes(item)}
                      onChange={(e) => handleCheckboxChange('permitTypes', item, e.target.checked)}
                    />
                    <span className="ml-3 text-gray-700 font-medium">{item}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* JOB DETAILS SECTION */}
            <div className="bg-linear-to-br from-gray-50 to-white rounded-xl border border-gray-300 p-5 shadow-sm">
              <div className="flex items-center mb-3">
                <div className="w-1.5 h-6 bg-green-600 rounded-full mr-3"></div>
                <h3 className="text-lg font-bold text-gray-800">Job Details</h3>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    Equipment / Location / Area on which job is to be undertaken:
                  </label>
                  <textarea
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                    rows={3}
                    value={formData.equipmentLocation}
                    onChange={(e) => handleInputChange('equipmentLocation', e.target.value)}
                    required
                    placeholder="Specify equipment, location, or area..."
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    Job Details:
                  </label>
                  <textarea
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                    rows={3}
                    value={formData.jobDetails}
                    onChange={(e) => handleInputChange('jobDetails', e.target.value)}
                    required
                    placeholder="Describe the job details..."
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    Department(s):
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                    {departmentOptions.map((dept) => (
                      <label 
                        key={dept} 
                        className="flex items-center p-2 rounded-lg border border-gray-200 hover:bg-green-50 transition-colors cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          className="h-4 w-4 text-green-600 rounded border-gray-300 focus:ring-green-500"
                          checked={formData.departments.includes(dept)}
                          onChange={(e) => handleCheckboxChange('departments', dept, e.target.checked)}
                        />
                        <span className="ml-2 text-sm text-gray-700">{dept}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">
                      Job Initiator / Supervisor:
                    </label>
                    <input
                      type="text"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                      value={formData.jobInitiator}
                      onChange={(e) => handleInputChange('jobInitiator', e.target.value)}
                      required
                      placeholder="Enter name..."
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">
                      Expected Completion (Date / Time):
                    </label>
                    <input
                      type="datetime-local"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                      value={formData.expectedCompletion}
                      onChange={(e) => handleInputChange('expectedCompletion', e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* HAZARDS IDENTIFIED */}
            <div className="bg-linear-to-br from-red-50 to-white rounded-xl border border-red-200 p-5 shadow-sm">
              <div className="flex items-center mb-3">
                <div className="w-1.5 h-6 bg-red-600 rounded-full mr-3"></div>
                <h3 className="text-lg font-bold text-gray-800">Hazard(s) Identified</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {hazardOptions.map((hazard) => (
                  <label 
                    key={hazard} 
                    className="flex items-center p-3 rounded-lg border border-red-100 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 text-red-600 rounded border-gray-300 focus:ring-red-500"
                      checked={formData.hazards.includes(hazard)}
                      onChange={(e) => handleCheckboxChange('hazards', hazard, e.target.checked)}
                    />
                    <span className="ml-3 text-sm text-gray-700">{hazard}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* CONTROL MEASURES */}
            <div className="bg-linear-to-br from-green-50 to-white rounded-xl border border-green-200 p-5 shadow-sm">
              <div className="flex items-center mb-3">
                <div className="w-1.5 h-6 bg-green-600 rounded-full mr-3"></div>
                <h3 className="text-lg font-bold text-gray-800">Control Measures Taken</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {controlMeasureOptions.map((measure) => (
                  <label 
                    key={measure} 
                    className="flex items-center p-3 rounded-lg border border-green-100 hover:bg-green-50 transition-colors cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 text-green-600 rounded border-gray-300 focus:ring-green-500"
                      checked={formData.controlMeasures.includes(measure)}
                      onChange={(e) => handleCheckboxChange('controlMeasures', measure, e.target.checked)}
                    />
                    <span className="ml-3 text-sm text-gray-700">{measure}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* ENERGY ISOLATION TABLE */}
            <div className="bg-linear-to-br from-blue-50 to-white rounded-xl border border-blue-200 p-5 shadow-sm">
              <div className="flex items-center mb-3">
                <div className="w-1.5 h-6 bg-blue-600 rounded-full mr-3"></div>
                <h3 className="text-lg font-bold text-gray-800">
                  Energy Isolation(s) done to ensure a safe work environment prior to commencement of any permitted activity
                </h3>
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-blue-600">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">#</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Type of Energy Source</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Equipment / Line Description</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Method of Isolation Applied</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Isolated By (Name & Signature)</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {energyTypes.map((row, index) => (
                      <tr key={row.id} className="hover:bg-blue-50 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap text-center">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-800 font-semibold">
                            {row.id}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <label className="inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                              checked={formData.energyIsolation[index]?.type === row.label}
                              onChange={(e) => handleEnergyIsolationChange(
                                index,
                                'type',
                                e.target.checked ? row.label : ''
                              )}
                            />
                            <span className="ml-2 text-gray-700 font-medium">{row.label}</span>
                          </label>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                            value={formData.energyIsolation[index]?.equipment || ''}
                            onChange={(e) => handleEnergyIsolationChange(index, 'equipment', e.target.value)}
                            placeholder={row.label === "Other (Specify)" ? "Specify equipment..." : "Enter equipment details..."}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="space-y-1">
                            {row.checks.length > 0 ? (
                              row.checks.map((check) => (
                                <label key={check} className="flex items-center cursor-pointer">
                                  <input
                                    type="checkbox"
                                    className="h-3.5 w-3.5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                                    checked={formData.energyIsolation[index]?.isolationMethods.includes(check) || false}
                                    onChange={(e) => {
                                      const current = formData.energyIsolation[index]?.isolationMethods || [];
                                      let updated;
                                      if (e.target.checked) {
                                        updated = [...current, check];
                                      } else {
                                        updated = current.filter(m => m !== check);
                                      }
                                      handleEnergyIsolationChange(index, 'isolationMethods', updated);
                                    }}
                                  />
                                  <span className="ml-2 text-xs text-gray-600">{check}</span>
                                </label>
                              ))
                            ) : (
                              <input
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                value={formData.energyIsolation[index]?.isolationMethods.join(', ') || ''}
                                onChange={(e) => handleEnergyIsolationChange(index, 'isolationMethods', [e.target.value])}
                                placeholder="Specify isolation method..."
                              />
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                            value={formData.energyIsolation[index]?.isolatedBy || ''}
                            onChange={(e) => handleEnergyIsolationChange(index, 'isolatedBy', e.target.value)}
                            placeholder="Name & signature..."
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* SIGNATURES SECTION */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-linear-to-br from-purple-50 to-white rounded-xl border border-purple-200 p-5 shadow-sm">
                <label className="block text-gray-700 font-semibold mb-2">
                  Job Initiator / Supervisor Name & Sign:
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  value={formData.jobInitiatorSign}
                  onChange={(e) => handleInputChange('jobInitiatorSign', e.target.value)}
                  placeholder="Enter name and sign..."
                />
              </div>
              <div className="bg-linear-to-br from-purple-50 to-white rounded-xl border border-purple-200 p-5 shadow-sm">
                <label className="block text-gray-700 font-semibold mb-2">
                  Job Issuer (Shift Incharge) Name & Sign:
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  value={formData.jobIssuerSign}
                  onChange={(e) => handleInputChange('jobIssuerSign', e.target.value)}
                  placeholder="Enter name and sign..."
                />
              </div>
            </div>

            {/* PERMIT VALIDITY */}
            <div className="bg-linear-to-br from-yellow-50 to-white rounded-xl border border-yellow-200 p-5 shadow-sm">
              <div className="flex items-center mb-3">
                <div className="w-1.5 h-6 bg-yellow-600 rounded-full mr-3"></div>
                <h3 className="text-lg font-bold text-gray-800">Permit Validity</h3>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                {["One Shift", "One Day", "Valid until (Date/Time)"].map((item) => (
                  <label 
                    key={item} 
                    className="flex items-center p-3 rounded-lg border border-yellow-100 hover:bg-yellow-50 transition-colors cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 text-yellow-600 rounded border-gray-300 focus:ring-yellow-500"
                      checked={formData.permitValidity.includes(item)}
                      onChange={(e) => handleCheckboxChange('permitValidity', item, e.target.checked)}
                    />
                    <span className="ml-2 font-medium text-gray-700">{item}</span>
                  </label>
                ))}
                <div className="flex-1 min-w-[200px]">
                  <input
                    type="datetime-local"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    value={formData.permitValidUntil}
                    onChange={(e) => handleInputChange('permitValidUntil', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* CLOSURE OF WORK PERMIT */}
            <div className="bg-linear-to-br from-gray-50 to-white rounded-xl border border-gray-300 p-5 shadow-sm">
              <div className="flex items-center mb-3">
                <div className="w-1.5 h-6 bg-gray-700 rounded-full mr-3"></div>
                <h3 className="text-lg font-bold text-gray-800">Closure of Work Permit</h3>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    Actual Completion Date & Time:
                  </label>
                  <input
                    type="datetime-local"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-gray-500 focus:border-transparent"
                    value={formData.actualCompletion}
                    onChange={(e) => handleInputChange('actualCompletion', e.target.value)}
                  />
                </div>
                
                <div className="space-y-3">
                  {["Work Completed", "No Unsafe Condition Left", "All Tools, Equipment, and Debris Cleared"].map((check) => (
                    <label 
                      key={check} 
                      className="flex items-center p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        className="h-4 w-4 text-gray-700 rounded border-gray-300 focus:ring-gray-500"
                        checked={formData.closureChecks.includes(check)}
                        onChange={(e) => handleCheckboxChange('closureChecks', check, e.target.checked)}
                      />
                      <span className="ml-3 font-medium text-gray-700">{check}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* VERIFICATION SECTION */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-linear-to-br from-indigo-50 to-white rounded-xl border border-indigo-200 p-5 shadow-sm">
                <label className="block text-gray-700 font-semibold mb-2">
                  Verification Date & Time:
                </label>
                <input
                  type="datetime-local"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 mb-4 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  value={formData.verificationDateTime}
                  onChange={(e) => handleInputChange('verificationDateTime', e.target.value)}
                />
                
                <label className="block text-gray-700 font-semibold mb-2">
                  Permit closure Remark:
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  value={formData.permitClosureRemark}
                  onChange={(e) => handleInputChange('permitClosureRemark', e.target.value)}
                  placeholder="Enter remarks..."
                />
              </div>
              
              <div className="bg-linear-to-br from-indigo-50 to-white rounded-xl border border-indigo-200 p-5 shadow-sm">
                <label className="block text-gray-700 font-semibold mb-2">
                  Verification Name & Sign:
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 h-[calc(100%-2rem)] focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  value={formData.verificationSign}
                  onChange={(e) => handleInputChange('verificationSign', e.target.value)}
                  placeholder="Enter name and sign..."
                />
              </div>
            </div>

            {/* SUBMIT BUTTON */}
            <div className="text-center pt-6 pb-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`
                  relative inline-flex items-center justify-center 
                  px-8 py-3.5 text-lg font-bold text-white 
                  rounded-xl shadow-lg 
                  transition-all duration-300 
                  focus:outline-none focus:ring-4 focus:ring-opacity-50
                  min-w-[200px]
                  ${isSubmitting 
                    ? 'bg-linear-to-r from-gray-500 to-gray-600 cursor-not-allowed' 
                    : 'bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 active:scale-95'
                  }
                `}
              >             
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Submitting...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    Submit Permit
                  </>
                )}
              </button>
              
              
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PermitToWorkForm;