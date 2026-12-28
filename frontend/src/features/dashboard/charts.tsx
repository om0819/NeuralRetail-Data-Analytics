import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDownRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  ShoppingBag,
  Users,
  Wallet,
  Table2,
  ChartSpline,
} from "lucide-react";
import {
  type Data,
  type Metric,
  metrics,
  labels,
  format,
  date,
  channels,
} from "./data";
const icons = [Wallet, ShoppingBag, Users, ChartNoAxesCombined];
const colors = ["#4778ff", "#c7f000", "#a68aff", "#44d9cf"];
function Fill({ id, color }: { id: string; color: string }) {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={color} stopOpacity={0.42} />
        <stop offset="100%" stopColor={color} stopOpacity={0.01} />
      </linearGradient>
    </defs>
  );
}
type Props = { d: Data; metric: Metric; select: (m: Metric) => void };
export function Cards({ d, select, metric }: Props) {
  return (
    <section className="cards" aria-label="Metrics">
      {metrics.map((key, i) => {
        const Icon = icons[i],
          color = colors[i],
          value = d.current.total[key],
          prev = d.previous.total[key],
          delta = prev ? ((value - prev) / prev) * 100 : null;
        const Arrow =
          delta !== null && delta < 0 ? ArrowDownRight : ArrowUpRight;
        return (
          <button
            className="card stat"
            key={key}
            aria-pressed={key === metric}
            onClick={() => select(key)}
          >
            <span className="flex items-center gap-2.5">
              <i style={{ color, background: color + "1c" }}>
                <Icon size={18} />
              </i>
              {labels[key]}
            </span>
            <strong>{format(key, value)}</strong>
            <span className="change">
              <b className={delta !== null && delta < 0 ? "down" : ""}>
                {delta !== null && delta !== 0 && (
                  <Arrow size={14} aria-label={delta < 0 ? "Down" : "Up"} />
                )}
                {delta === null ? "—" : Math.abs(delta).toFixed(1) + "%"}
              </b>{" "}
              vs prior
            </span>
            <span className="spark" aria-hidden>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={d.current.daily}
                  accessibilityLayer={false}
                  margin={{ top: 4, right: 1, left: 1, bottom: 0 }}
                >
                  <Fill id={key} color={color} />
                  <YAxis hide domain={["dataMin", "dataMax"]} />
                  <Area
                    type="monotone"
                    dataKey={key}
                    stroke={color}
                    strokeWidth={2}
                    fill={"url(#" + key + ")"}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </span>
          </button>
        );
      })}
    </section>
  );
}
export function Trend({
  d,
  metric,
  select,
  table,
  setTable,
}: Props & { table: boolean; setTable: (value: boolean) => void }) {
  const points = d.current.daily.map((row, i) => ({
    day: date(row.day),
    current: row[metric],
    prior: d.previous.daily[i][metric],
    before: date(d.previous.daily[i].day),
  }));
  const money = metric === "revenue" || metric === "average";
  const short = (n: number) =>
    (money ? "$" : "") +
    ((money ? n / 100 : n) >= 1000
      ? Number(((money ? n / 100 : n) / 1000).toFixed(2)) + "k"
      : money
        ? n / 100
        : n);
  return (
    <section className="card trend">
      <header>
        <h2>
          {metric === "average"
            ? "Order value"
            : metric[0].toUpperCase() + metric.slice(1)}{" "}
          trend
        </h2>
        <div className="flex items-center gap-2">
          <select
            aria-label="Trend metric"
            value={metric}
            onChange={(e) => select(e.target.value as Metric)}
          >
            {metrics.map((k) => (
              <option key={k} value={k}>
                {labels[k].replace("Total r", "R").replace("Total o", "O")}
              </option>
            ))}
          </select>
          <button
            aria-label={table ? "Show chart" : "Show table"}
            onClick={() => setTable(!table)}
          >
            {table ? <ChartSpline /> : <Table2 />}
          </button>
        </div>
      </header>
      <div className="legend">
        <span>Current period</span>
        <span>Previous period</span>
      </div>
      <div className="plot">
        {table ? (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Current</th>
                <th>Date</th>
                <th>Previous</th>
              </tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.day}>
                  <td>{p.day}</td>
                  <td>{format(metric, p.current)}</td>
                  <td>{p.before}</td>
                  <td>{format(metric, p.prior)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={points}
              margin={{ top: 10, left: 0, right: 14, bottom: 0 }}
            >
              <Fill id="trend" color="#245bff" />
              <CartesianGrid
                vertical={false}
                stroke="#303640"
                strokeDasharray="4 5"
              />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                minTickGap={24}
                tick={{ fill: "#a3acba", fontSize: 12 }}
              />
              <YAxis
                width={52}
                tickFormatter={short}
                tickMargin={9}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#a3acba", fontSize: 12 }}
              />
              <Tooltip
                content={({ active, payload }) => {
                  const p = payload?.[0]?.payload;
                  return active && p ? (
                    <div className="tip">
                      {p.day} · {format(metric, p.current)}
                      <br />
                      {p.before} · {format(metric, p.prior)}
                    </div>
                  ) : null;
                }}
              />
              <Area
                dataKey="prior"
                type="monotone"
                stroke="#8894aa"
                strokeDasharray="5 5"
                strokeWidth={2}
                fill="none"
                isAnimationActive={false}
              />
              <Area
                dataKey="current"
                type="monotone"
                stroke="#4778ff"
                strokeWidth={3}
                fill="url(#trend)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
export function Channel({
  d,
  choose,
}: {
  d: Data;
  choose: (s: string) => void;
}) {
  const total = d.current.total.revenue;
  const slices = d.channels.map((r, i) => ({
    ...r,
    color: colors[channels.indexOf(r.name)],
    pct: (r.revenue / total) * 100,
    start:
      (d.channels.slice(0, i).reduce((s, x) => s + x.revenue, 0) / total) * 100,
  }));
  return (
    <section className="card channel">
      <header>
        <h2>Sales by channel</h2>
        {slices.length === 1 && (
          <button onClick={() => choose("")}>Reset</button>
        )}
      </header>
      <div className="donut">
        <svg viewBox="0 0 120 120" aria-hidden>
          {slices.map((s) => (
            <circle
              key={s.name}
              cx="60"
              cy="60"
              r="50"
              pathLength="100"
              fill="none"
              stroke={s.color}
              strokeWidth="16"
              strokeDasharray={
                Math.max(0, s.pct - (slices.length > 1 ? 0.8 : 0)) + " 100"
              }
              strokeDashoffset={-s.start}
              transform="rotate(-90 60 60)"
            />
          ))}
        </svg>
        <div>
          <small>Total sales</small>
          <strong>{format("revenue", total)}</strong>
        </div>
      </div>
      {slices.map((s) => (
        <button
          className="slice"
          key={s.name}
          title={format("revenue", s.revenue)}
          onClick={() => choose(slices.length === 1 ? "" : s.name)}
        >
          <i style={{ background: s.color }} />
          {s.name}
          <b>{s.pct.toFixed(1)}%</b>
        </button>
      ))}
    </section>
  );
}
