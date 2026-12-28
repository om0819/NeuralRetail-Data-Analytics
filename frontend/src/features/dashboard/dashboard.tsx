import { useEffect, useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard,
  ChartColumn,
  ShoppingBag,
  Package,
  Users,
  Database,
  FileBarChart,
  PanelLeft,
  ChevronRight,
  ChevronsUpDown,
  Search,
  CircleHelp,
  Download,
  CalendarDays,
  Store,
  ArrowRight,
  X,
  Headphones,
  Watch,
  Backpack,
  Speaker,
  Coffee,
  SlidersHorizontal,
  Check,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getData,
  format,
  date,
  channels,
  download,
  type Data,
  type Metric,
} from "./data";
import { Cards, Trend, Channel } from "./charts";
const pages = [
  "Overview",
  "Analytics",
  "Orders",
  "Products",
  "Customers",
  "Data source",
  "Reports",
] as const;
type Page = (typeof pages)[number];
const icons = [
  LayoutDashboard,
  ChartColumn,
  ShoppingBag,
  Package,
  Users,
  Database,
  FileBarChart,
];
const products: Record<string, typeof Watch> = {
  "Studio headphones": Headphones,
  "Pulse smartwatch": Watch,
  "Urban backpack": Backpack,
  "Mini speaker": Speaker,
  "Travel mug": Coffee,
};
function Product({ name }: { name: string }) {
  const Icon = products[name] || Headphones;
  return (
    <span className="product">
      <i>
        <Icon />
      </i>
      {name}
    </span>
  );
}
function List({
  d,
  page,
  short = false,
  go,
}: {
  d: Data;
  page: Page;
  short?: boolean;
  go: (p: Page) => void;
}) {
  const [limit, setLimit] = useState(20);
  const [query, setQuery] = useState("");
  const orders = page === "Orders",
    customers = page === "Customers";
  const rows = (
    orders ? d.current.rows : customers ? d.customers : d.products
  ).filter((r) =>
    Object.values(r).join(" ").toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <section className="card list">
      <header>
        <h2>{short ? (orders ? "Recent orders" : "Top products") : page}</h2>
        {short ? (
          <button onClick={() => go(page)}>
            View all <ArrowRight size={15} />
          </button>
        ) : (
          <input
            type="search"
            aria-label={"Filter " + page}
            placeholder="Filter records…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        )}
      </header>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {(orders
                ? short
                  ? ["Order ID", "Channel", "Amount"]
                  : [
                      "Order ID",
                      "Date",
                      "Customer",
                      "Channel",
                      "Product",
                      "Amount",
                    ]
                : [customers ? "Customer" : "Product", "Orders", "Revenue"]
              ).map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, short ? 5 : limit).map((r) =>
              "id" in r ? (
                <tr key={r.id}>
                  <td>#{r.id}</td>
                  {!short && (
                    <>
                      <td>{date(r.day)}</td>
                      <td>{r.customer}</td>
                    </>
                  )}
                  <td>{r.channel}</td>
                  {!short && <td>{r.product}</td>}
                  <td>{format("revenue", r.revenue)}</td>
                </tr>
              ) : (
                <tr key={r.name}>
                  <td>{customers ? r.name : <Product name={r.name} />}</td>
                  <td>{r.orders}</td>
                  <td>{format("revenue", r.revenue)}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
      {!rows.length && <p>No matching records.</p>}
      {!short && limit < rows.length && (
        <Button variant="outline" onClick={() => setLimit(limit + 50)}>
          Show more
        </Button>
      )}
    </section>
  );
}
export default function Dashboard() {
  const [table, setTable] = useState(false);
  const [page, setPage] = useState<Page>("Overview"),
    [days, setDays] = useState(30),
    [channel, setChannel] = useState(""),
    [metric, select] = useState<Metric>("revenue");
  const [collapsed, collapse] = useState(false),
    [mobile, open] = useState(false),
    [modal, show] = useState(""),
    [query, search] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const {
    data: d,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["sample", days, channel],
    queryFn: () => getData(days, channel),
    retry: 1,
    staleTime: 60000,
  });
  function launch(title: string) {
    search("");
    show(title);
    dialog.current?.showModal();
  }
  function go(p: Page) {
    setPage(p);
    open(false);
    dialog.current?.close();
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        launch("Search workspace");
      }
      if (e.key === "Escape") open(false);
    }
    const desktop = window.matchMedia("(min-width:901px)");
    const closeMenu = () => open(false);
    desktop.addEventListener("change", closeMenu);
    window.addEventListener("keydown", key);
    return () => {
      desktop.removeEventListener("change", closeMenu);
      window.removeEventListener("keydown", key);
    };
  }, []);
  const overview = page === "Overview",
    plots = overview || page === "Analytics";
  const nav = (
    <>
      <div className="brand">
        <svg viewBox="0 0 36 36" width="34" aria-hidden>
          <path fill="#4778ff" d="M1 32V10L10 3v29zM26 33V4h9v22z" />
          <path fill="#245bff" d="M10 3l16 15v15L10 17z" />
        </svg>
        NeuralRetail
      </div>
      <button className="workspace" onClick={() => launch("Workspace")}>
        <i>
          <Store />
        </i>
        <span>
          Northstar<small>Preview</small>
        </span>
        <ChevronsUpDown size={16} />
      </button>
      <nav>
        {pages.map((p, i) => {
          const Icon = icons[i];
          return (
            <div key={p}>
              {(i === 0 || i === 5) && <h3>{i ? "Resources" : "Workspace"}</h3>}
              <button
                aria-current={page === p ? "page" : undefined}
                onClick={() => go(p)}
              >
                <Icon />
                {p}
              </button>
            </div>
          );
        })}
      </nav>
      <div className="bottom">
        <button onClick={() => launch("Help center")}>
          <CircleHelp />
          Help center
        </button>
        <button className="profile" onClick={() => launch("Sample profile")}>
          <b>JD</b>
          <span>
            Jordan Davis<small>Demo account</small>
          </span>
          <ChevronsUpDown size={16} />
        </button>
      </div>
    </>
  );
  return (
    <div
      className={
        "shell " + (collapsed ? "closed " : "") + (mobile ? "open" : "")
      }
    >
      {mobile && (
        <button
          className="shade"
          aria-label="Close menu"
          onClick={() => open(false)}
        />
      )}
      <aside>{nav}</aside>
      <main inert={mobile}>
        <div className="top">
          <button
            aria-label="Toggle navigation"
            onClick={() =>
              window.innerWidth <= 900 ? open(!mobile) : collapse(!collapsed)
            }
          >
            <PanelLeft />
          </button>
          <span className="crumb">
            Dashboard <ChevronRight size={15} />
          </span>
          {page}
          <button
            aria-label="Search workspace"
            className="search"
            onClick={() => launch("Search workspace")}
          >
            <Search size={16} />
            <span>Search</span>
            <kbd>⌘ K</kbd>
          </button>
          <button className="badge" onClick={() => launch("Workspace")}>
            <span />
            Sample data
          </button>
        </div>
        <article>
          <div className="heading">
            <h1>{overview ? "Sales overview" : page}</h1>
            <div className="actions">
              <label>
                <CalendarDays />
                <select
                  aria-label="Date range"
                  value={days}
                  onChange={(e) => setDays(+e.target.value)}
                >
                  {[7, 14, 30].map((n) => (
                    <option key={n} value={n}>
                      Jun {31 - n} – 30, 2026
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <SlidersHorizontal />
                <select
                  aria-label="Channel"
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                >
                  <option value="">All channels</option>
                  {channels.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <Button disabled={!d} onClick={() => d && download(d)}>
                <Download />
                Export
              </Button>
            </div>
          </div>
          {!d ? (
            <section className="card info" role="status">
              {isError ? (
                <>
                  <p>
                    Sample data unavailable. Check the local API and preview
                    setting.
                  </p>
                  <Button onClick={() => refetch()}>Retry</Button>
                </>
              ) : (
                "Loading sample orders…"
              )}
            </section>
          ) : (
            <>
              {plots && (
                <>
                  <Cards d={d} metric={metric} select={select} />
                  <div className="gridrow">
                    <Trend
                      table={table}
                      setTable={setTable}
                      d={d}
                      metric={metric}
                      select={select}
                    />
                    <Channel d={d} choose={setChannel} />
                  </div>
                </>
              )}
              {overview ? (
                <div className="gridrow lists">
                  <List page="Products" d={d} short go={go} />
                  <List page="Orders" d={d} short go={go} />
                </div>
              ) : page === "Data source" || page === "Reports" ? (
                <section className="card info">
                  <Layers />
                  <h2>
                    {page === "Reports"
                      ? "Order export"
                      : "Northstar sample orders"}
                  </h2>
                  <p>
                    {d.current.total.orders} orders for the selected period. The
                    CSV includes both the selected and preceding periods, with
                    synthetic customer IDs and USD amounts.
                  </p>
                  <Button onClick={() => download(d)}>Download CSV</Button>
                </section>
              ) : (
                <List
                  key={page}
                  page={page === "Analytics" ? "Products" : page}
                  d={d}
                  go={go}
                />
              )}
            </>
          )}
        </article>
      </main>
      <dialog
        ref={dialog}
        aria-label={modal}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className="info">
          <header>
            <h2>{modal}</h2>
            <button aria-label="Close" onClick={() => dialog.current?.close()}>
              <X />
            </button>
          </header>
          {modal === "Search workspace" ? (
            <>
              <input
                type="search"
                placeholder="Find a page…"
                aria-label="Find a page"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
              {pages
                .filter((p) => p.toLowerCase().includes(query.toLowerCase()))
                .map((p) => (
                  <button className="result" key={p} onClick={() => go(p)}>
                    {p}
                    <ChevronRight />
                  </button>
                ))}
              {!pages.some((p) =>
                p.toLowerCase().includes(query.toLowerCase()),
              ) && <p>No matching pages</p>}
            </>
          ) : modal === "Help center" ? (
            <p>
              Select a metric card to change the trend. Select a channel to
              filter all panels. Each comparison uses the preceding equal number
              of days. Customers are distinct IDs within each period. Average
              order value is revenue divided by orders. All amounts are USD.
            </p>
          ) : (
            <>
              <p>
                {modal === "Workspace"
                  ? "Northstar is a sample workspace with synthetic orders from May 2 through June 30, 2026."
                  : "Jordan Davis is a fictional profile for this local preview."}{" "}
                No live accounts or store connections are active.
              </p>
              <Button variant="outline" onClick={() => go("Data source")}>
                <Check />
                Inspect sample data
              </Button>
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
