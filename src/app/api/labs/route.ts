import { readLab } from "@/lib/labFeed";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

export async function GET() {
  try {
    return Response.json(await readLab(), {
      // The CDN answers nearly everyone; the VM sees about one login a minute at most.
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch (e) {
    console.error("labs feed:", e instanceof Error ? e.message : e);
    return Response.json({ error: "no signal" }, { status: 503, headers: { "Cache-Control": "public, s-maxage=20" } });
  }
}
