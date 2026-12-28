import { z } from "zod";
export const channels = [
  "Online store",
  "Retail stores",
  "Marketplace",
  "Social media",
];
export const labels = {
  revenue: "Total revenue",
  orders: "Total orders",
  customers: "Customers",
  average: "Avg. order value",
};
export type Metric = keyof typeof labels;
export const metrics = Object.keys(labels) as Metric[];
const count = z.number().int().nonnegative();
const totals = z.object({
  revenue: count,
  orders: count,
  customers: count,
  average: count,
});
const group = totals.extend({ name: z.string() }).array();
const period = z.object({
  total: totals,
  daily: totals.extend({ day: z.string() }).array(),
  rows: z
    .object({
      id: z.string(),
      day: z.string(),
      customer: z.string(),
      product: z.string(),
      channel: z.string(),
      revenue: count,
    })
    .array(),
});
const dataset = z.object({
  current: period,
  previous: period,
  channels: group,
  products: group,
  customers: group,
});
export type Data = z.infer<typeof dataset>;
export async function getData(days: number, channel: string) {
  const params = new URLSearchParams({ days: String(days) });
  if (channel) params.set("channel", channel);
  const response = await fetch("/api/v1/sample?" + params);
  if (!response.ok) throw Error("Preview unavailable");
  return dataset.parse((await response.json()).data);
}
export function format(k: Metric, v: number) {
  return k === "orders" || k === "customers"
    ? v.toLocaleString("en-US")
    : (v / 100).toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: k === "average" || v % 100 ? 2 : 0,
      });
}
export const date = (d: string) =>
  new Date(d + "T00:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
export function download(d: Data) {
  const csv = [
    "Period,Order,Date,Product,Channel,Customer,Revenue (USD)",
    ...(["current", "previous"] as const).flatMap((p) =>
      d[p].rows.map((r) =>
        [
          p,
          r.id,
          r.day,
          r.product,
          r.channel,
          r.customer,
          (r.revenue / 100).toFixed(2),
        ].join(","),
      ),
    ),
  ].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  link.download = "NeuralRetail-sample-orders.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
