import { units } from "@/features/mission/content/catalogue";
export const dynamic = "force-static";
export function GET() {
  return Response.json(
    units.map(({ id, canonical, fr, variants, separability }) => ({
      id,
      canonical,
      fr,
      variants,
      separability,
    })),
  );
}
