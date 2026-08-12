"use client";

import { Archive, FolderPlus, LoaderCircle, RotateCcw } from "lucide-react";
import { useState, useTransition } from "react";
import type { ProjectSummary } from "@agent-team/contracts";
import type { ProjectClientError } from "./project-client";
import type { ProjectActionResult } from "./project-actions";

type PortfolioProps = { initialProjects: ProjectSummary[]; initialError?: ProjectClientError; createAction: (name: string) => Promise<ProjectActionResult>; updateAction: (projectId: string, status: "ACTIVE" | "ARCHIVED", expectedVersion: number) => Promise<ProjectActionResult> };

export function Portfolio({ initialProjects, initialError, createAction, updateAction }: PortfolioProps) {
  const [projects, setProjects] = useState(initialProjects);
  const [name, setName] = useState("");
  const [error, setError] = useState<ProjectClientError | null>(initialError ?? null);
  const [success, setSuccess] = useState("");
  const [isPending, startTransition] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null); setSuccess("");
    startTransition(async () => {
      try {
        const result = await createAction(name);
        if (!result.ok) { setError(result.error); return; }
        setProjects((current) => [result.project, ...current]);
        setName(""); setSuccess("项目已创建并保存。");
      } catch (caught) { setError(caught as ProjectClientError); }
    });
  }

  function toggleStatus(project: ProjectSummary) {
    setError(null); setSuccess("");
    startTransition(async () => {
      try {
        const result = await updateAction(project.id, project.status === "ACTIVE" ? "ARCHIVED" : "ACTIVE", project.version);
        if (!result.ok) { setError(result.error); return; }
        setProjects((current) => current.map((item) => item.id === project.id ? result.project : item));
        setSuccess(project.status === "ACTIVE" ? "项目已归档。" : "项目已恢复。 ");
      } catch (caught) { setError(caught as ProjectClientError); }
    });
  }

  return (
    <section id="portfolio" className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 px-5 py-4">
        <div><h2 className="text-sm font-semibold text-zinc-950">项目组合</h2><p className="mt-1 text-xs text-zinc-500">项目是后续容量与分配计划的基础。</p></div>
        <span className="text-xs font-medium text-zinc-500">{projects.length} 个项目</span>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-2 border-b border-zinc-200 bg-zinc-50 px-5 py-4 sm:flex-row">
        <label className="sr-only" htmlFor="project-name">项目名称</label>
        <input id="project-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="输入项目名称" className="h-10 min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100" disabled={isPending} />
        <button type="submit" disabled={isPending || !name.trim()} className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"><FolderPlus className="size-4" aria-hidden="true" />创建项目</button>
      </form>
      {isPending && <div className="flex items-center gap-2 border-b border-zinc-100 px-5 py-3 text-xs text-zinc-500"><LoaderCircle className="size-4 animate-spin" aria-hidden="true" />正在保存…</div>}
      {error && <div role="alert" className="border-b border-red-100 bg-red-50 px-5 py-3 text-sm text-red-800">{error.message}</div>}
      {success && <div role="status" className="border-b border-emerald-100 bg-emerald-50 px-5 py-3 text-sm text-emerald-800">{success}</div>}
      {projects.length === 0 ? <div className="flex min-h-56 flex-col items-center justify-center px-6 py-12 text-center"><div className="grid size-11 place-items-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-500"><FolderPlus className="size-5" aria-hidden="true" /></div><h3 className="mt-4 text-sm font-semibold text-zinc-900">还没有项目</h3><p className="mt-2 max-w-sm text-sm leading-6 text-zinc-500">创建第一个项目后，它会出现在这里，并成为后续容量规划的基础。</p></div> : <ul className="divide-y divide-zinc-100">{projects.map((project) => <li key={project.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div className="min-w-0"><p className="truncate text-sm font-medium text-zinc-900">{project.name}</p><p className="mt-1 text-xs text-zinc-500">版本 {project.version} · {project.status === "ACTIVE" ? "进行中" : "已归档"}</p></div><button type="button" onClick={() => toggleStatus(project)} disabled={isPending} className="inline-flex h-9 items-center gap-2 rounded-md border border-zinc-200 px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50">{project.status === "ACTIVE" ? <Archive className="size-3.5" aria-hidden="true" /> : <RotateCcw className="size-3.5" aria-hidden="true" />}{project.status === "ACTIVE" ? "归档" : "恢复"}</button></li>)}</ul>}
    </section>
  );
}
