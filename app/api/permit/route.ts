import { NextResponse } from "next/server";
import { db } from "@/app/lib/db";

/* ===================== CREATE PERMIT ===================== */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    console.log("📥 Incoming data:", body);

    // 🔹 Generate next permit number safely
    const [rows]: any = await db.query(
      "SELECT COALESCE(MAX(CAST(permit_no AS UNSIGNED)), 0) + 1 AS nextNo FROM permits"
    );
    const permitNo = String(rows[0].nextNo);

    // 🔹 Prepare insert query
    const query = `
      INSERT INTO permits (
        permit_no,
        permit_datetime,
        permit_types,
        equipment_location,
        job_details,
        departments,
        job_initiator,
        expected_completion,
        hazards,
        control_measures,
        energy_isolation,
        job_initiator_sign,
        job_issuer_sign,
        permit_validity,
        permit_valid_until,
        actual_completion,
        closure_checks,
        verification_datetime,
        permit_closure_remark,
        verification_sign,
        hod_status,
        hod_remark
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      permitNo,
      body.permitDateTime ?? new Date(),
      JSON.stringify(body.permitTypes ?? []),
      body.equipmentLocation ?? "",
      body.jobDetails ?? "",
      JSON.stringify(body.departments ?? []),
      body.jobInitiator ?? "",
      body.expectedCompletion ?? null,
      JSON.stringify(body.hazards ?? []),
      JSON.stringify(body.controlMeasures ?? []),
      JSON.stringify(body.energyIsolation ?? []),
      body.jobInitiatorSign ?? "",
      body.jobIssuerSign ?? "",
      JSON.stringify(body.permitValidity ?? []),
      body.permitValidUntil ?? null,
      body.actualCompletion ?? null,
      JSON.stringify(body.closureChecks ?? []),
      body.verificationDateTime ?? null,
      body.permitClosureRemark ?? "",
      body.verificationSign ?? "",
      "Pending", // hod_status default
      ""         // hod_remark default
    ];

    await db.query(query, values);

    return NextResponse.json({ success: true, permitNo });
  } catch (error: any) {
    console.error("🔥 POST ERROR:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

/* ===================== FETCH ALL PERMITS ===================== */
export async function GET() {
  try {
    const [rows]: any = await db.query("SELECT * FROM permits ORDER BY id DESC");

    const data = rows.map((row: any) => ({
      id: row.id,
      permitNo: Number(row.permit_no),
      permitDateTime: row.permit_datetime,
      permitTypes: JSON.parse(row.permit_types || "[]"),
      equipmentLocation: row.equipment_location,
      jobDetails: row.job_details,
      departments: JSON.parse(row.departments || "[]"),
      jobInitiator: row.job_initiator,
      expectedCompletion: row.expected_completion,
      hazards: JSON.parse(row.hazards || "[]"),
      controlMeasures: JSON.parse(row.control_measures || "[]"),
      energyIsolation: JSON.parse(row.energy_isolation || "[]"),
      jobInitiatorSign: row.job_initiator_sign,
      jobIssuerSign: row.job_issuer_sign,
      permitValidity: JSON.parse(row.permit_validity || "[]"),
      permitValidUntil: row.permit_valid_until,
      actualCompletion: row.actual_completion,
      hodStatus: row.hod_status || "Pending",
      hodRemark: row.hod_remark || "",
      closureChecks: JSON.parse(row.closure_checks || "[]"),
      verificationDateTime: row.verification_datetime,
      permitClosureRemark: row.permit_closure_remark,
      verificationSign: row.verification_sign,
    }));

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("GET ERROR:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
