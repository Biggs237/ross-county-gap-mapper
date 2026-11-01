import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Ross County, Ohio FIPS: state 39, county 141
const CENSUS_CBP_URL =
  "https://api.census.gov/data/2023/cbp?get=ESTAB,NAICS2017,NAICS2017_LABEL,EMP&for=county:141&in=state:39";

export async function POST() {
  try {
    const res = await fetch(CENSUS_CBP_URL);
    if (!res.ok) {
      return NextResponse.json(
        { error: "Census CBP fetch failed", status: res.status },
        { status: 502 }
      );
    }

    const raw = await res.json();
    if (!Array.isArray(raw) || raw.length < 2) {
      return NextResponse.json({ error: "Unexpected Census response" }, { status: 502 });
    }

    const [headers, ...rows] = raw as string[][];
    const headerMap = Object.fromEntries(headers.map((h, i) => [h, i]));

    const businessesToCreate = rows
      .map((row) => {
        const naics = row[headerMap["NAICS2017"]];
        const label = row[headerMap["NAICS2017_LABEL"]];
        const estab = parseInt(row[headerMap["ESTAB"]] || "0", 10);
        const emp = parseInt(row[headerMap["EMP"]] || "0", 10);

        if (!naics || naics === "00" || estab === 0) return null;

        return {
          name: label || `NAICS ${naics}`,
          category: label || "Uncategorized",
          naics,
          capacityNotes: `Establishments: ${estab}, Employment: ${emp}`,
          address: "Ross County, OH",
        };
      })
      .filter(Boolean);

    if (businessesToCreate.length === 0) {
      return NextResponse.json({ message: "No rows to ingest" });
    }

    // Clear prior Census-derived records for a clean first run
    await prisma.business.deleteMany({
      where: { address: "Ross County, OH" },
    });

    const created = await prisma.business.createMany({
      data: businessesToCreate as any[],
      skipDuplicates: true,
    });

    return NextResponse.json({
      ingested: created.count,
      source: "Census County Business Patterns 2023, Ross County OH",
    });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: "Ingestion failed", detail: err.message || "Unknown" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: "POST to this endpoint to ingest Census CBP data for Ross County.",
  });
}
