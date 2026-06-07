import { Children, useEffect, useMemo, useRef, useState } from "react";
import {
  AlignLeft,
  Archive,
  CalendarDays,
  Check,
  CheckSquare,
  Flag,
  ListChecks,
  MessageSquare,
  Paperclip,
  Plus,
  Tag,
  Trash2,
  Users,
  X,
  RotateCcw,
} from "lucide-react";
import type {
  Board,
  Card,
  Label as LabelType,
  Priority,
  User as UserType,
} from "@/types";
import { useStore, useActions } from "@/app/store";
import { selectBoardParticipants } from "@/app/selectors";
import { useToast } from "@/hooks/useToast";
import { useConfirm } from "@/hooks/useConfirm";
import {
  COLOR_STYLES,
  PRIORITIES,
  PRIORITY_META,
} from "@/lib/constants";
import {
  cx,
  formatDueDate,
  fromDateInputValue,
  getAttachmentLink,
  getDueStatus,
  normalizeExternalUrl,
  timeAgo,
  toDateInputValue,
} from "@/lib/utils";
import { Modal } from "@/components/ui/Modal";
import { Button, IconButton } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { LabelChip } from "@/components/ui/LabelChip";
import { Popover } from "@/components/ui/Popover";

interface CardDetailModalProps {
  cardId: string | null;
  board: Board;
  onClose: () => void;
  onManageLabels: () => void;
}

export function CardDetailModal({
  cardId,
  board,
  onClose,
  onManageLabels,
}: CardDetailModalProps) {
  const { state } = useStore();
  const card = cardId ? state.cards[cardId] : null;

  return (
    <Modal
      open={Boolean(card)}
      onClose={onClose}
      size="xl"
      labelledBy="card-detail-title"
    >
      {card && (
        <CardDetailContent
          card={card}
          board={board}
          onClose={onClose}
          onManageLabels={onManageLabels}
        />
      )}
    </Modal>
  );
}

function CardDetailContent({
  card,
  board,
  onClose,
  onManageLabels,
}: {
  card: Card;
  board: Board;
  onClose: () => void;
  onManageLabels: () => void;
}) {
  const { state } = useStore();
  const actions = useActions();
  const toast = useToast();
  const confirm = useConfirm();

  const list = state.lists[card.listId];
  const boardLabels = board.labelIds
    .map((id) => state.labels[id])
    .filter((l): l is LabelType => Boolean(l));
  const boardParticipants = useMemo(
    () => selectBoardParticipants(state, board),
    [state, board],
  );

  const cardLabels = card.labelIds
    .map((id) => state.labels[id])
    .filter((l): l is LabelType => Boolean(l));
  const assignees = card.assigneeIds
    .map((id) => state.users[id])
    .filter((u): u is UserType => Boolean(u));

  // --- Title ---
  const [title, setTitle] = useState(card.title);
  useEffect(() => setTitle(card.title), [card.title]);

  // --- Description ---
  const [editingDesc, setEditingDesc] = useState(false);
  const [desc, setDesc] = useState(card.description);
  useEffect(() => setDesc(card.description), [card.description]);

  const dueStatus = getDueStatus(card.dueDate);

  async function handleDelete() {
    const ok = await confirm({
      title: "Delete this card?",
      description: "This permanently removes the card. This cannot be undone.",
      confirmLabel: "Delete card",
      destructive: true,
    });
    if (ok) {
      actions.deleteCard(card.id);
      toast.success("Card deleted");
      onClose();
    }
  }

  function handleArchiveToggle() {
    actions.archiveCard(card.id, !card.archived);
    toast.info(card.archived ? "Card restored" : "Card archived");
    if (!card.archived) onClose();
  }

  return (
    <div className="flex max-h-[85vh] flex-col">
      {/* Top: cover bar with labels preview */}
      <div className="flex items-start gap-3 border-b border-slate-200 px-6 pb-4 pt-6 dark:border-slate-700">
        <CheckSquare className="mt-1 h-5 w-5 shrink-0 text-slate-400" />
        <div className="min-w-0 flex-1 pr-8">
          <input
            id="card-detail-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => {
              const trimmed = title.trim();
              if (trimmed && trimmed !== card.title) actions.updateCard(card.id, { title: trimmed });
              else setTitle(card.title);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            }}
            className="w-full rounded-md border border-transparent bg-transparent px-1 py-0.5 text-lg font-semibold text-slate-900 hover:border-slate-200 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/30 dark:text-slate-100 dark:hover:border-slate-600 dark:focus:bg-slate-900"
            aria-label="Card title"
          />
          <p className="px-1 pt-1 text-sm text-slate-500 dark:text-slate-400">
            in list <span className="font-medium text-slate-600 dark:text-slate-300">{list?.title}</span>
            {card.archived && (
              <span className="ml-2 inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                <Archive className="h-3 w-3" /> Archived
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto scrollbar-thin p-6 md:grid-cols-[1fr_220px]">
        {/* Main column */}
        <div className="min-w-0 space-y-6">
          {/* Quick meta chips */}
          {(cardLabels.length > 0 || card.dueDate || card.priority || assignees.length > 0) && (
            <div className="flex flex-wrap gap-4">
              {cardLabels.length > 0 && (
                <MetaBlock label="Labels">
                  <div className="flex flex-wrap gap-1.5">
                    {cardLabels.map((l) => (
                      <LabelChip key={l.id} label={l} />
                    ))}
                  </div>
                </MetaBlock>
              )}
              {assignees.length > 0 && (
                <MetaBlock label="Members">
                  <div className="flex flex-wrap gap-1">
                    {assignees.map((u) => (
                      <Avatar key={u.id} user={u} size="md" />
                    ))}
                  </div>
                </MetaBlock>
              )}
              {card.dueDate && (
                <MetaBlock label="Due date">
                  <span
                    className={cx(
                      "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium",
                      dueStatus === "overdue"
                        ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300"
                        : "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
                    )}
                  >
                    <CalendarDays className="h-4 w-4" />
                    {formatDueDate(card.dueDate)}
                    {dueStatus === "overdue" && " (overdue)"}
                  </span>
                </MetaBlock>
              )}
              {card.priority && (
                <MetaBlock label="Priority">
                  <span
                    className={cx(
                      "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-semibold",
                      COLOR_STYLES[PRIORITY_META[card.priority].color].soft,
                    )}
                  >
                    <Flag className="h-3.5 w-3.5" />
                    {PRIORITY_META[card.priority].label}
                  </span>
                </MetaBlock>
              )}
            </div>
          )}

          {/* Description */}
          <section>
            <SectionTitle icon={AlignLeft}>Description</SectionTitle>
            {editingDesc ? (
              <div className="mt-2 space-y-2">
                <textarea
                  autoFocus
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  rows={4}
                  placeholder="Add a more detailed description…"
                  className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm leading-relaxed text-slate-800 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => {
                      actions.updateCard(card.id, { description: desc.trim() });
                      setEditingDesc(false);
                    }}
                  >
                    Save
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setDesc(card.description);
                      setEditingDesc(false);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setEditingDesc(true)}
                className={cx(
                  "mt-2 w-full whitespace-pre-wrap rounded-lg px-3 py-2.5 text-left text-sm transition",
                  card.description
                    ? "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700/60"
                    : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-700/40 dark:text-slate-400 dark:hover:bg-slate-700",
                )}
              >
                {card.description || "Add a more detailed description…"}
              </button>
            )}
          </section>

          <ChecklistSection card={card} />
          <AttachmentsSection card={card} />
          <ActivitySection card={card} board={board} />
        </div>

        {/* Sidebar actions */}
        <aside className="space-y-4">
          <SidebarGroup title="Add to card" wrap>
            <LabelsPopover
              card={card}
              boardLabels={boardLabels}
              onManageLabels={onManageLabels}
            />
            <MembersPopover card={card} members={boardParticipants} />
            <DueDatePopover card={card} />
            <PriorityPopover card={card} />
          </SidebarGroup>

          <SidebarGroup title="Actions">
            <SidebarButton
              icon={card.archived ? RotateCcw : Archive}
              onClick={handleArchiveToggle}
            >
              {card.archived ? "Restore" : "Archive"}
            </SidebarButton>
            <SidebarButton icon={Trash2} danger onClick={handleDelete}>
              Delete
            </SidebarButton>
          </SidebarGroup>

          <p className="px-1 text-xs text-slate-400">
            Created {timeAgo(card.createdAt)}
          </p>
        </aside>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- helpers */

function SectionTitle({
  icon: Icon,
  children,
  right,
}: {
  icon: typeof AlignLeft;
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
        <Icon className="h-4 w-4 text-slate-400" />
        {children}
      </h3>
      {right}
    </div>
  );
}

function MetaBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>
      {children}
    </div>
  );
}

function SidebarGroup({
  title,
  children,
  wrap = false,
}: {
  title: string;
  children: React.ReactNode;
  /** Two-column wrap layout with equal horizontal and vertical gaps. */
  wrap?: boolean;
}) {
  return (
    <div>
      <p className="mb-1.5 px-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {title}
      </p>
      <div
        className={cx(
          "gap-1.5",
          wrap ? "flex flex-wrap" : "flex flex-col",
        )}
      >
        {wrap
          ? Children.toArray(children).map((child, index) => (
              <div key={index} className="w-[calc(50%-0.1875rem)] min-w-0">
                {child}
              </div>
            ))
          : children}
      </div>
    </div>
  );
}

function SidebarButton({
  icon: Icon,
  children,
  onClick,
  danger,
  active,
  ...rest
}: {
  icon: typeof AlignLeft;
  children: React.ReactNode;
  onClick?: () => void;
  danger?: boolean;
  active?: boolean;
  "aria-expanded"?: boolean;
  "aria-haspopup"?: true;
  id?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      {...rest}
      className={cx(
        "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition whitespace-nowrap",
        danger
          ? "bg-slate-100 text-red-600 hover:bg-red-50 dark:bg-slate-700/60 dark:text-red-400 dark:hover:bg-red-500/15"
          : active
            ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
            : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700/60 dark:text-slate-200 dark:hover:bg-slate-700",
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {children}
    </button>
  );
}

/* ----------------------------------------------------------- checklist */

function ChecklistSection({ card }: { card: Card }) {
  const actions = useActions();
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState("");
  const total = card.checklist.length;
  const done = card.checklist.filter((i) => i.done).length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <section>
      <SectionTitle
        icon={ListChecks}
        right={
          <Button size="sm" variant="ghost" onClick={() => setAdding((a) => !a)}>
            <Plus className="h-4 w-4" />
            Add item
          </Button>
        }
      >
        Checklist
        {total > 0 && (
          <span className="ml-1 text-xs font-normal text-slate-400">
            {done}/{total}
          </span>
        )}
      </SectionTitle>

      {total > 0 && (
        <div className="mt-2 flex items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-green-500 transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-slate-500">{pct}%</span>
        </div>
      )}

      <ul className="mt-2 space-y-0.5">
        {card.checklist.map((item) => (
          <li key={item.id} className="group flex items-center gap-2 rounded-lg px-1 py-1 hover:bg-slate-100 dark:hover:bg-slate-700/50">
            <input
              type="checkbox"
              checked={item.done}
              onChange={() => actions.toggleChecklistItem(card.id, item.id)}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 dark:border-slate-600 dark:bg-slate-900"
              aria-label={item.text}
            />
            <span
              className={cx(
                "flex-1 text-sm",
                item.done
                  ? "text-slate-400 line-through"
                  : "text-slate-700 dark:text-slate-200",
              )}
            >
              {item.text}
            </span>
            <IconButton
              label="Delete item"
              size="sm"
              variant="danger"
              className="opacity-0 group-hover:opacity-100"
              onClick={() => actions.deleteChecklistItem(card.id, item.id)}
            >
              <X className="h-4 w-4" />
            </IconButton>
          </li>
        ))}
      </ul>

      {adding && (
        <div className="mt-2 flex gap-2">
          <input
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && text.trim()) {
                actions.addChecklistItem(card.id, text.trim());
                setText("");
              }
              if (e.key === "Escape") setAdding(false);
            }}
            placeholder="Add an item…"
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
          />
          <Button
            size="sm"
            onClick={() => {
              if (text.trim()) {
                actions.addChecklistItem(card.id, text.trim());
                setText("");
              }
            }}
          >
            Add
          </Button>
        </div>
      )}
    </section>
  );
}

/* --------------------------------------------------------- attachments */

function AttachmentsSection({ card }: { card: Card }) {
  const actions = useActions();
  const toast = useToast();
  const [url, setUrl] = useState("");
  const [adding, setAdding] = useState(false);

  function submitUrl() {
    const normalized = normalizeExternalUrl(url);
    if (!normalized) {
      toast.error("Enter a valid URL (e.g. https://example.com)");
      return;
    }
    actions.addAttachment(card.id, normalized, normalized);
    setUrl("");
    setAdding(false);
  }

  return (
    <section>
      <SectionTitle
        icon={Paperclip}
        right={
          <Button size="sm" variant="ghost" onClick={() => setAdding((a) => !a)}>
            <Plus className="h-4 w-4" />
            Add
          </Button>
        }
      >
        Attachments
      </SectionTitle>

      {card.attachments.length === 0 && !adding && (
        <p className="mt-2 rounded-lg bg-slate-100 px-3 py-2.5 text-sm text-slate-500 dark:bg-slate-700/40 dark:text-slate-400">
          No attachments yet. Add a link to an image or any other URL.
        </p>
      )}

      <ul className="mt-2 space-y-1.5">
        {card.attachments.map((att) => {
          const link = getAttachmentLink(att);
          return (
            <li
              key={att.id}
              className="group flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 dark:border-slate-700 dark:bg-slate-900/40"
            >
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 flex-1 items-center gap-3 rounded-md px-1 py-0.5 transition hover:bg-slate-100 dark:hover:bg-slate-800/60"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-brand-100 text-brand-600 dark:bg-brand-500/20 dark:text-brand-300">
                  <Paperclip className="h-4 w-4" />
                </span>
                <p className="truncate text-sm font-medium text-brand-700 underline-offset-2 group-hover:underline dark:text-brand-300">
                  {link}
                </p>
              </a>
              <IconButton
                label="Remove attachment"
                size="sm"
                variant="danger"
                onClick={() => actions.deleteAttachment(card.id, att.id)}
              >
                <Trash2 className="h-4 w-4" />
              </IconButton>
            </li>
          );
        })}
      </ul>

      {adding && (
        <div className="mt-2 flex gap-2">
          <input
            autoFocus
            type="url"
            inputMode="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submitUrl();
              if (e.key === "Escape") setAdding(false);
            }}
            placeholder="https://example.com"
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
          />
          <Button size="sm" onClick={submitUrl}>
            Add
          </Button>
        </div>
      )}
    </section>
  );
}

/* ----------------------------------------------------------- activity */

function ActivitySection({ card, board }: { card: Card; board: Board }) {
  const { state } = useStore();
  const actions = useActions();
  const [comment, setComment] = useState("");
  const currentUser = state.users[state.currentUserId];

  // Merge comments + board activity entries that reference this card.
  const items = useMemo(() => {
    const comments = card.comments.map((c) => ({
      kind: "comment" as const,
      id: c.id,
      userId: c.authorId,
      text: c.text,
      createdAt: c.createdAt,
    }));
    const activity = board.activity
      .filter((a) => a.cardId === card.id && a.type !== "comment_added")
      .map((a) => ({
        kind: "activity" as const,
        id: a.id,
        userId: a.userId,
        text: a.message,
        createdAt: a.createdAt,
      }));
    return [...comments, ...activity].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  }, [card.comments, board.activity, card.id]);

  return (
    <section>
      <SectionTitle icon={MessageSquare}>Activity</SectionTitle>

      <div className="mt-2 flex gap-2.5">
        {currentUser && <Avatar user={currentUser} size="md" />}
        <div className="flex-1">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && comment.trim()) {
                actions.addComment(card.id, comment.trim());
                setComment("");
              }
            }}
            placeholder="Write a comment…"
            rows={2}
            className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
          />
          {comment.trim() && (
            <Button
              size="sm"
              className="mt-1.5"
              onClick={() => {
                actions.addComment(card.id, comment.trim());
                setComment("");
              }}
            >
              Comment
            </Button>
          )}
        </div>
      </div>

      <ul className="mt-4 space-y-3">
        {items.map((item) => {
          const user = state.users[item.userId];
          return (
            <li key={item.id} className="flex gap-2.5">
              {user && <Avatar user={user} size="md" />}
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {user?.name ?? "Someone"}
                  </span>{" "}
                  {item.kind === "activity" && (
                    <span className="text-slate-500 dark:text-slate-400">{item.text}</span>
                  )}
                  <span className="ml-1 text-xs text-slate-400">{timeAgo(item.createdAt)}</span>
                </p>
                {item.kind === "comment" && (
                  <div className="group mt-1 flex items-start gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700 dark:bg-slate-700/50 dark:text-slate-200">
                    <p className="flex-1 whitespace-pre-wrap">{item.text}</p>
                    <button
                      type="button"
                      onClick={() => actions.deleteComment(card.id, item.id)}
                      className="opacity-0 transition group-hover:opacity-100"
                      aria-label="Delete comment"
                    >
                      <X className="h-3.5 w-3.5 text-slate-400 hover:text-red-500" />
                    </button>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------ popovers */

function LabelsPopover({
  card,
  boardLabels,
  onManageLabels,
}: {
  card: Card;
  boardLabels: LabelType[];
  onManageLabels: () => void;
}) {
  const actions = useActions();
  return (
    <Popover
      width="w-60"
      rootClassName="flex w-full"
      trigger={(props) => (
        <SidebarButton icon={Tag} {...props}>
          Labels
        </SidebarButton>
      )}
    >
      {(close) => (
        <div className="space-y-1 p-1">
          {boardLabels.length === 0 && (
            <p className="px-2 py-2 text-sm text-slate-500">No labels on this board yet.</p>
          )}
          {boardLabels.map((label) => {
            const checked = card.labelIds.includes(label.id);
            return (
              <button
                key={label.id}
                type="button"
                onClick={() => actions.toggleCardLabel(card.id, label.id)}
                className={cx(
                  "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-semibold transition",
                  COLOR_STYLES[label.color].soft,
                )}
              >
                <span className={cx("h-2.5 w-2.5 rounded-full", COLOR_STYLES[label.color].dot)} />
                <span className="flex-1 text-left">{label.name}</span>
                {checked && <Check className="h-4 w-4" />}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              close();
              onManageLabels();
            }}
            className="mt-1 flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <Plus className="h-4 w-4" />
            Create / manage labels
          </button>
        </div>
      )}
    </Popover>
  );
}

function MembersPopover({ card, members }: { card: Card; members: UserType[] }) {
  const actions = useActions();
  return (
    <Popover
      width="w-60"
      rootClassName="flex w-full"
      trigger={(props) => (
        <SidebarButton icon={Users} {...props}>
          Members
        </SidebarButton>
      )}
    >
      <div className="space-y-1 p-1">
        {members.length === 0 ? (
          <p className="px-2 py-3 text-sm text-slate-500 dark:text-slate-400">
            No one has participated on this board yet.
          </p>
        ) : (
          members.map((user) => {
            const checked = card.assigneeIds.includes(user.id);
            return (
              <button
                key={user.id}
                type="button"
                onClick={() => actions.toggleCardAssignee(card.id, user.id)}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Avatar user={user} size="sm" />
                <span className="flex-1 text-left">{user.name}</span>
                {checked && <Check className="h-4 w-4 text-brand-600" />}
              </button>
            );
          })
        )}
      </div>
    </Popover>
  );
}

function DueDatePopover({ card }: { card: Card }) {
  const actions = useActions();
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <Popover
      width="w-64"
      rootClassName="flex w-full"
      trigger={(props) => (
        <SidebarButton icon={CalendarDays} active={Boolean(card.dueDate)} {...props}>
          Due date
        </SidebarButton>
      )}
    >
      {(close) => (
        <div className="space-y-2 p-2">
          <input
            ref={inputRef}
            type="date"
            value={toDateInputValue(card.dueDate)}
            onChange={(e) =>
              actions.updateCard(card.id, { dueDate: fromDateInputValue(e.target.value) })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
          />
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              fullWidth
              onClick={() => {
                actions.updateCard(card.id, { dueDate: null });
                close();
              }}
            >
              Clear
            </Button>
            <Button size="sm" fullWidth onClick={close}>
              Done
            </Button>
          </div>
        </div>
      )}
    </Popover>
  );
}

function PriorityPopover({ card }: { card: Card }) {
  const actions = useActions();
  return (
    <Popover
      width="w-48"
      rootClassName="flex w-full"
      trigger={(props) => (
        <SidebarButton icon={Flag} active={Boolean(card.priority)} {...props}>
          Priority
        </SidebarButton>
      )}
    >
      {(close) => (
        <div className="space-y-1 p-1">
          {PRIORITIES.map((p: Priority) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                actions.updateCard(card.id, { priority: card.priority === p ? null : p });
                close();
              }}
              className={cx(
                "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-semibold transition",
                card.priority === p
                  ? COLOR_STYLES[PRIORITY_META[p].color].soft
                  : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700",
              )}
            >
              <Flag className={cx("h-4 w-4", COLOR_STYLES[PRIORITY_META[p].color].text)} />
              <span className="flex-1 text-left">{PRIORITY_META[p].label}</span>
              {card.priority === p && <Check className="h-4 w-4" />}
            </button>
          ))}
        </div>
      )}
    </Popover>
  );
}
