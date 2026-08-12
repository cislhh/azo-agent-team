import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  ChartNoAxesCombined,
  Clock3,
  FolderKanban,
  Gauge,
  Users,
} from "lucide-react";
import type { ApiAvailability } from "@/modules/foundation/get-api-availability";
import { AppShell } from "@/modules/app-shell/app-shell";
import { Portfolio } from "@/modules/projects/portfolio";
import { createProjectAction, updateProjectAction } from "@/modules/projects/project-actions";
import type { ProjectClientError } from "@/modules/projects/project-client";
import type { ProjectSummary } from "@agent-team/contracts";

type ResourcePlanningWorkspaceProps = {
  apiAvailability: ApiAvailability;
  projects: ProjectSummary[];
  projectError?: ProjectClientError;
  now?: Date;
};

const metrics = [
  { label: "活跃项目", value: "0", detail: "暂无项目记录", icon: FolderKanban },
  { label: "团队成员", value: "0", detail: "暂无成员记录", icon: Users },
  { label: "计划工时", value: "0 小时", detail: "当前规划周期内", icon: Clock3 },
  { label: "利用率", value: "0%", detail: "暂无容量基线", icon: ChartNoAxesCombined },
];

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("zh-CN", { month: "short", day: "numeric" }).format(date);
}

function Metrics() {
  return (
    <section className="grid border-y border-zinc-200 bg-white sm:grid-cols-2 xl:grid-cols-4" aria-label="Planning summary">
      {metrics.map(({ label, value, detail, icon: Icon }, index) => (
        <div
          key={label}
          className={`min-w-0 p-5 ${index < metrics.length - 1 ? "border-b border-zinc-200 sm:border-r xl:border-b-0" : ""}`}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-zinc-600">{label}</p>
            <Icon className="size-4 text-zinc-400" aria-hidden="true" />
          </div>
          <p className="mt-4 text-3xl font-semibold text-zinc-950">{value}</p>
          <p className="mt-1 text-xs text-zinc-500">{detail}</p>
        </div>
      ))}
    </section>
  );
}

function CapacityPanel() {
  return (
    <section id="capacity" className="rounded-lg border border-zinc-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-zinc-950">容量趋势</h2>
          <p className="mt-1 text-xs text-zinc-500">当前规划容量基线</p>
        </div>
        <Activity className="size-4 text-cyan-700" aria-hidden="true" />
      </div>
      <div className="mt-6 flex items-end gap-2" aria-label="暂无容量数据">
        {[28, 42, 34, 54, 38, 60, 46, 68, 52, 72, 58, 78].map((height, index) => (
          <span
            key={index}
            className="w-full rounded-sm bg-zinc-100"
            style={{ height: `${height}px` }}
            aria-hidden="true"
          />
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-4 text-xs text-zinc-500">
        <span>暂无容量基线</span>
        <span className="font-medium text-zinc-700">0 分钟</span>
      </div>
    </section>
  );
}

export function ResourcePlanningWorkspace({
  apiAvailability,
  projects,
  projectError,
  now = new Date(),
}: ResourcePlanningWorkspaceProps) {
  const horizonEnd = new Date(now);
  horizonEnd.setDate(horizonEnd.getDate() + 27);

  return (
    <AppShell apiAvailability={apiAvailability}>
        <div id="overview">
          <div className="flex flex-col gap-4 pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold text-cyan-700">规划总览</p>
              <h1 className="mt-2 text-2xl font-semibold text-zinc-950">项目组合容量</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">
                让交付计划与团队真实可投入的时间保持平衡。
              </p>
            </div>
            <div className="flex h-10 items-center gap-3 self-start rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-700 lg:self-auto">
              <CalendarDays className="size-4 text-zinc-500" aria-hidden="true" />
              <span>{formatDate(now)} - {formatDate(horizonEnd)}</span>
              <ArrowUpRight className="size-4 text-zinc-400" aria-hidden="true" />
            </div>
          </div>

          <Metrics />

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
            <Portfolio initialProjects={projects} initialError={projectError} createAction={createProjectAction} updateAction={updateProjectAction} />
            <div className="space-y-5">
              <CapacityPanel />
              <section id="team" className="rounded-lg border border-zinc-200 bg-zinc-900 p-5 text-white">
                <div className="flex items-center justify-between">
                  <div>
                  <h2 className="text-sm font-semibold">交付信心</h2>
                  <p className="mt-1 text-xs text-zinc-400">需要项目和容量数据</p>
                  </div>
                  <Gauge className="size-5 text-cyan-300" aria-hidden="true" />
                </div>
                <p className="mt-8 text-3xl font-semibold">--</p>
                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-zinc-700">
                  <div className="h-full w-0 bg-cyan-400" />
                </div>
              </section>
            </div>
          </div>
        </div>
    </AppShell>
  );
}
