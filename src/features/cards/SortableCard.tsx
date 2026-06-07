import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Card, Label, User } from "@/types";
import { CardItem } from "./CardItem";

interface SortableCardProps {
  card: Card;
  labels: Label[];
  assignees: User[];
  onOpen: () => void;
}

export function SortableCard({ card, labels, assignees, onOpen }: SortableCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: "card", listId: card.listId },
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
      }}
      {...attributes}
      {...listeners}
    >
      <CardItem
        card={card}
        labels={labels}
        assignees={assignees}
        onClick={onOpen}
        dragging={isDragging}
      />
    </div>
  );
}
