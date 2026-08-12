import {
  ChartNoAxesCombined,
  FolderKanban,
  Gauge,
  LayoutDashboard,
  Users,
  Wifi,
  WifiOff,
} from "lucide-react";
import type { ApiAvailability } from "@/modules/foundation/get-api-availability";

type AppShellProps = {
  apiAvailability: ApiAvailability;
  children: React.ReactNode;
};

const navigation = [
  { label: "总览", href: "#overview", icon: LayoutDashboard },
  { label: "项目组合", href: "#portfolio", icon: FolderKanban },
  { label: "容量", href: "#capacity", icon: Gauge },
  { label: "团队", href: "#team", icon: Users },
];

function ApiStatus({ availability }: { availability: ApiAvailability }) {
  const online = availability.state === "online";

  return (
    <section className="border-t border-zinc-200 px-4 py-4" aria-label="系统状态">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold text-zinc-500">系统状态</span>
        {online ? (
          <Wifi className="size-4 text-emerald-600" aria-hidden="true" />
        ) : (
          <WifiOff className="size-4 text-amber-600" aria-hidden="true" />
        )}
      </div>
      <div className="flex items-center gap-2 text-sm font-medium text-zinc-800">
        <span
          className={`size-2 rounded-full ${online ? "bg-emerald-500" : "bg-amber-500"}`}
          aria-hidden="true"
        />
        API {online ? "在线" : "不可用"}
      </div>
      <p className="mt-1 text-xs leading-5 text-zinc-500">
        {online ? `最近检查 ${new Intl.DateTimeFormat("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date(availability.checkedAt))}` : "暂时无法连接规划服务"}
      </p>
    </section>
  );
}

export function AppShell({ apiAvailability, children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-950">
      <header className="flex h-16 items-center justify-between border-b border-zinc-200 bg-white px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-md bg-cyan-700 text-white">
            <ChartNoAxesCombined className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-zinc-950">资源规划</p>
            <p className="truncate text-xs text-zinc-500">交付运营工作台</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-600 lg:hidden">
          <span className={`size-2 rounded-full ${apiAvailability.state === "online" ? "bg-emerald-500" : "bg-amber-500"}`} />
          API {apiAvailability.state === "online" ? "在线" : "不可用"}
        </div>
      </header>

      <div className="lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
        <aside className="border-b border-zinc-200 bg-white lg:flex lg:min-h-[calc(100vh-64px)] lg:flex-col lg:border-r lg:border-b-0">
          <nav className="flex gap-1 overflow-x-auto p-3 lg:block lg:flex-1 lg:space-y-1" aria-label="工作区导航">
            {navigation.map(({ label, href, icon: Icon }, index) => (
              <a
                key={label}
                href={href}
                className={`flex h-10 shrink-0 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors ${index === 0 ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"}`}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </a>
            ))}
          </nav>
          <div className="hidden lg:block">
            <ApiStatus availability={apiAvailability} />
          </div>
        </aside>
        <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
