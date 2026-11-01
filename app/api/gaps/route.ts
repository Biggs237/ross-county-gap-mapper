import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || undefined;
  const status = searchParams.get("status") || undefined;

  try {
    const where: any = {};
    if (category) where.category = { contains: category, mode: "insensitive" };
    if (status) where.status = status;

    const gaps = await prisma.gap.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({ gaps });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Failed to load gaps", detail: err.message },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    const businesses = await prisma.business.findMany({
      take: 100,
      orderBy: { createdAt: "desc" },
    });

    if (businesses.length === 0) {
      return NextResponse.json({
        message: "No business data yet. Run the ingestion endpoint first.",
        gapsCreated: 0,
      });
    }

    // Simple rule-based gap detection for the first real run.
    // Later this becomes a full Grok agent call.
    const categoryCounts: Record<string, number> = {};
    for (const b of businesses) {
      categoryCounts[b.category] = (categoryCounts[b.category] || 0) + 1;
    }

    const gapsToCreate = Object.entries(categoryCounts)
      .filter(([, count]) => count < 5)
      .map(([category, count]) => ({
        category,
        description: `Limited supply in ${category} (${count} establishments recorded).`,
        evidence: `Census CBP 2023 count for this category in Ross County.`,
        confidence: count <= 2 ? "High" : "Medium",
        status: "open",
      }));

    if (gapsToCreate.length === 0) {
      return NextResponse.json({ message: "No gaps detected from current data.", gapsCreated: 0 });
    }

    await prisma.gap.deleteMany({}); // clean prior analysis for first-run clarity
    const result = await prisma.gap.createMany({ data: gapsToCreate });

    return NextResponse.json({
      gapsCreated: result.count,
      note: "Rule-based analysis from ingested Census data. Full agent scoring next.",
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Gap analysis failed", detail: err.message },
      { status: 500 }
    );
  }
}
