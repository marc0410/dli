import { examples, units } from "@/features/mission/content/catalogue";
export const dynamic = "force-static";
export function generateStaticParams() {
  return units.map((u) => ({ id: u.id }));
}
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const result = examples.filter((e) => e.unitId === id);
  return Response.json(result, { status: result.length ? 200 : 404 });
}
