import { NextRequest, NextResponse } from "next/server";
import { db } from "@/app/lib/db";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const id = params.id;
  try {
    const query = `UPDATE permits SET actual_completion = ? WHERE id = ?`;
    await db.query(query, [new Date(), id]);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
