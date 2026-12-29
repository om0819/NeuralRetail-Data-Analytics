import { notFound } from "next/navigation";
import Home from "./dashboard";
export const dynamic = "force-dynamic";
export default function Sample() {
  if (process.env.ENABLE_SAMPLE !== "1") notFound();
  return <Home />;
}
