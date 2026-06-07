import { Filter, Search, X } from "lucide-react";
import type { BoardFilters, Label, Priority, User } from "@/types";
import { COLOR_STYLES, PRIORITIES, PRIORITY_META } from "@/lib/constants";
import { cx } from "@/lib/utils";
import { hasActiveFilters } from "@/app/selectors";
import { Popover } from "@/components/ui/Popover";
import { Avatar } from "@/components/ui/Avatar";

interface FilterControlsProps {
  filters: BoardFilters;
  onChange: (filters: BoardFilters) => void;
  onClear: () => void;
  labels: Label[];
  members: User[];
}

const DUE_OPTIONS: { value: NonNullable<BoardFilters["due"]>; label: string }[] = [
  { value: "overdue", label: "Overdue" },
  { value: "today", label: "Due today" },
  { value: "week", label: "Due this week" },
  { value: "none", label: "No due date" },
];

export function FilterControls({
  filters,
  onChange,
  onClear,
  labels,
  members,
}: FilterControlsProps) {
  const active = hasActiveFilters(filters);

  const activeCount =
    filters.labelIds.length +
    filters.assigneeIds.length +
    filters.priorities.length +
    (filters.due ? 1 : 0) +
    (filters.search.trim() ? 1 : 0);

  function toggle<T>(arr: T[], value: T): T[] {
    return arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
  }

  return (
    <div className="flex items-center gap-2">
      {active && (
        <button
          type="button"
          onClick={onClear}
          className="inline-flex h-9 items-center gap-1 rounded-lg px-2.5 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
        >
          <X className="h-4 w-4" />
          Clear
        </button>
      )}
      
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          placeholder="Search cards"
          aria-label="Search cards"
          className="h-9 w-36 rounded-lg border border-slate-300 bg-white pl-8 pr-2 text-sm text-slate-900 placeholder:text-slate-400 transition focus:w-52 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 sm:w-44 sm:focus:w-56"
        />
      </div>

      <Popover
        width="w-72"
        trigger={(props) => (
          <button
            {...props}
            type="button"
            className={cx(
              "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition",
              active
                ? "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700",
            )}
          >
            <Filter className="h-4 w-4" />
            Filter
            {activeCount > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-xs font-semibold text-white">
                {activeCount}
              </span>
            )}
          </button>
        )}
      >
        <div className="max-h-[70vh] space-y-4 overflow-y-auto scrollbar-thin p-2">
          {labels.length > 0 && (
            <FilterGroup title="Labels">
              <div className="space-y-1">
                {labels.map((label) => (
                  <FilterCheckbox
                    key={label.id}
                    checked={filters.labelIds.includes(label.id)}
                    onChange={() =>
                      onChange({ ...filters, labelIds: toggle(filters.labelIds, label.id) })
                    }
                  >
                    <span
                      className={cx(
                        "inline-flex flex-1 items-center gap-2 rounded-md px-2 py-1 text-xs font-semibold",
                        COLOR_STYLES[label.color].soft,
                      )}
                    >
                      <span className={cx("h-2 w-2 rounded-full", COLOR_STYLES[label.color].dot)} />
                      {label.name}
                    </span>
                  </FilterCheckbox>
                ))}
              </div>
            </FilterGroup>
          )}

          {members.length > 0 && (
            <FilterGroup title="Members">
              <div className="space-y-1">
                {members.map((user) => (
                  <FilterCheckbox
                    key={user.id}
                    checked={filters.assigneeIds.includes(user.id)}
                    onChange={() =>
                      onChange({
                        ...filters,
                        assigneeIds: toggle(filters.assigneeIds, user.id),
                      })
                    }
                  >
                    <span className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                      <Avatar user={user} size="sm" />
                      {user.name}
                    </span>
                  </FilterCheckbox>
                ))}
              </div>
            </FilterGroup>
          )}

          <FilterGroup title="Priority">
            <div className="flex flex-wrap gap-1.5">
              {PRIORITIES.map((p: Priority) => {
                const checked = filters.priorities.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() =>
                      onChange({ ...filters, priorities: toggle(filters.priorities, p) })
                    }
                    className={cx(
                      "rounded-md px-2 py-1 text-xs font-semibold transition",
                      checked
                        ? COLOR_STYLES[PRIORITY_META[p].color].soft + " ring-1 " + COLOR_STYLES[PRIORITY_META[p].color].ring
                        : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300",
                    )}
                    aria-pressed={checked}
                  >
                    {PRIORITY_META[p].label}
                  </button>
                );
              })}
            </div>
          </FilterGroup>

          <FilterGroup title="Due date">
            <div className="space-y-1">
              {DUE_OPTIONS.map((opt) => (
                <FilterCheckbox
                  key={opt.value}
                  type="radio"
                  checked={filters.due === opt.value}
                  onChange={() =>
                    onChange({
                      ...filters,
                      due: filters.due === opt.value ? null : opt.value,
                    })
                  }
                >
                  <span className="text-sm text-slate-700 dark:text-slate-200">{opt.label}</span>
                </FilterCheckbox>
              ))}
            </div>
          </FilterGroup>
        </div>
      </Popover>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 px-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {title}
      </p>
      {children}
    </div>
  );
}

function FilterCheckbox({
  checked,
  onChange,
  children,
  type = "checkbox",
}: {
  checked: boolean;
  onChange: () => void;
  children: React.ReactNode;
  type?: "checkbox" | "radio";
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-lg px-1 py-0.5 hover:bg-slate-100 dark:hover:bg-slate-700/60">
      <input
        type={type}
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 dark:border-slate-600 dark:bg-slate-900"
      />
      {children}
    </label>
  );
}
