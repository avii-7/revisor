import { Link } from "react-router";
import { FaClock, FaHistory, FaTrash } from "react-icons/fa";
import type { RevisionItemModel } from "../../../shared/presenters/RevisionPresenter.ts";
import {
  getProblemActivitySummary,
  getProblemRevisionSummary,
} from "../../../shared/presenters/RevisionPresenter.ts";
import { revisionPresetner } from "../../../shared/container.ts";

interface ProblemCardProps {
  item: RevisionItemModel;
  tagsById: ReadonlyMap<string, string>;
  onDeleteSuccess?: () => void;
}

export default function ProblemCard({
  item,
  tagsById,
  onDeleteSuccess,
}: ProblemCardProps) {
  const tags = (item.tagIds ?? []).flatMap((id) => {
    const name = tagsById.get(id);
    return name === undefined ? [] : [{ id, name }];
  });

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete "${item.title}"?`)) {
      try {
        await revisionPresetner.delete(item.id);
        if (onDeleteSuccess) {
          onDeleteSuccess();
        }
      } catch (err) {
        console.error("Failed to delete problem:", err);
        alert("Failed to delete problem. Please try again.");
      }
    }
  };

  return (
    <article className="relative flex items-center gap-4 rounded-[28px] border border-outline-variant/45 bg-surface-container-low/95 px-6 py-6 shadow-[0_20px_60px_rgba(6,14,32,0.32)] transition hover:border-primary/30 sm:px-8">
      <div className="min-w-0 flex-1">
        <h2 className="text-headline-md font-semibold text-on-surface wrap-anywhere">
          <Link
            to={`/edit/${item.id}`}
            className="after:absolute after:inset-0 after:rounded-[28px] after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-primary"
          >
            {item.title}
          </Link>
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-body-md text-on-surface-variant">
          <span className="flex items-center gap-2">
            <FaHistory className="size-4" />
            {getProblemRevisionSummary(item)}
          </span>
          <span className="flex items-center gap-2">
            <FaClock className="size-4" />
            {getProblemActivitySummary(item)}
          </span>
        </div>

        {tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag.id}
                className="inline-flex items-center rounded-full bg-white px-3 py-1 text-label-sm font-medium text-[#0b1326] border border-outline-variant/20 shadow-sm"
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={handleDelete}
        aria-label={`Delete ${item.title}`}
        className="relative z-10 grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl text-error transition hover:bg-error-container/20 focus-visible:outline-error"
      >
        <FaTrash aria-hidden="true" className="size-4" />
      </button>
    </article>
  );
}

