import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
export default function Home() {
  redirect(
    process.env.ENABLE_SAMPLE === "1" && !process.env.SUPABASE_AUTH_URL
      ? "/sample"
      : "/dashboard",
  );
}
