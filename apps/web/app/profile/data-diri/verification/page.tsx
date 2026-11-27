//====================================================
//apps\web\app\profile\data-diri\verification\page.tsx
//====================================================
import { redirect } from "next/navigation";

type LegacyVerificationPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Keep old links working after Step 4 was renamed to /selesai. */
export default async function LegacyVerificationPage({ searchParams }: LegacyVerificationPageProps) {
  const params = await searchParams;
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) value.forEach((item) => query.append(key, item));
    else if (value !== undefined) query.set(key, value);
  }

  const serializedQuery = query.toString();
  const suffix = serializedQuery ? `?${serializedQuery}` : "";
  redirect(`/profile/data-diri/selesai${suffix}`);
}
