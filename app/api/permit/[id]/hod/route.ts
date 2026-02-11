import { NextRequest, NextResponse } from "next/server";
import { db } from "@/app/lib/db";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const id = params.id;
  const body = await req.json();

  try {
    const query = `UPDATE permits SET hod_status = ?, hod_remark = ? WHERE id = ?`;
    await db.query(query, [body.hodStatus, body.hodRemark || "", id]);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
