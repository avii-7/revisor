import { FaChartBar, FaRedoAlt } from "react-icons/fa";
import type { DashboardResponseType } from "../models/DashboardResponse.ts";

type RevisionStatsProps = {
  stats: Readonly<DashboardResponseType["revisionStats"]>;
  className?: string;
};

export default function RevisionStats({ stats, className = "" }: RevisionStatsProps) {
  if (stats.length === 0) return null;

  return (
    <div className={`grid gap-3 md:auto-cols-fr md:grid-flow-col md:gap-4 ${className}`}>
      {stats.map((stat) => {
        const Icon = stat.id === "due_revision_items" ? FaRedoAlt : FaChartBar;
        return (
          <article
            className="flex items-center gap-3 rounded-2xl border border-outline-variant/50 bg-surface-container-low p-4 sm:p-5"
            key={stat.id}
          >
            <div aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <Icon className="size-4" />
            </div>
            <div className="wrap-anywhere">
              <p className="text-label-sm uppercase text-on-surface-variant">{stat.title}</p>
              <p className="mt-0.5 text-headline-md text-on-surface tabular-nums">{stat.value}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
