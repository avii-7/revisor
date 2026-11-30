import { FaLink } from "react-icons/fa";
import { Link } from "react-router";

export type ProblemUrlFeedback =
  | { status: "duplicate"; id: string }
  | { status: "error"; message: string };

interface ProblemUrlFieldProps {
  value: string;
  onChange: (value: string) => void;
  onFetch?: () => void;
  isFetching: boolean;
  disabled: boolean;
  feedback: ProblemUrlFeedback | null;
}

export default function ProblemUrlField({
  value, onChange, onFetch, isFetching, disabled, feedback,
}: ProblemUrlFieldProps) {
  return (
    <div className="flex flex-col">
      <label htmlFor="url" className="mb-2 text-label-sm font-semibold uppercase text-primary-fixed-dim">
        Platform URL (Optional)
      </label>
      <div className="relative flex items-center">
        <FaLink aria-hidden="true" className="pointer-events-none absolute left-4 size-4 text-outline" />
        <input
          id="url"
          type="url"
          placeholder="https://leetcode.com/problems/..."
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          aria-describedby={feedback ? "url-feedback" : undefined}
          className={`w-full rounded-lg border border-outline-variant/40 bg-on-surface py-3.5 pl-11 text-body-md text-surface placeholder:text-inverse-on-surface focus:outline-none focus:ring-2 focus:ring-primary/45 ${onFetch ? "pr-28" : "pr-4"}`}
        />
        {onFetch && (
          <button
            type="button"
            onClick={onFetch}
            disabled={disabled || !value.trim()}
            className="absolute right-2 min-h-9 cursor-pointer rounded-md bg-primary-container px-3 text-label-sm font-semibold text-on-primary-container hover:bg-primary hover:text-on-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-inverse-primary disabled:cursor-default disabled:opacity-50"
          >
            {isFetching ? "Fetching…" : "Fetch"}
          </button>
        )}
      </div>
      {feedback?.status === "duplicate" && (
        <div id="url-feedback" className="mt-2 flex flex-wrap items-baseline gap-x-2 text-body-md">
          <span role="status" className="text-on-surface-variant">This problem is already saved.</span>
          <Link to={`/edit/${feedback.id}`} className="font-semibold text-primary underline underline-offset-2">
            Open existing problem
          </Link>
        </div>
      )}
      {feedback?.status === "error" && (
        <p id="url-feedback" role="alert" className="mt-2 text-body-md text-error">{feedback.message}</p>
      )}
    </div>
  );
}
