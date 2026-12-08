"use client";

import { useEffect, useState, useTransition, type ReactNode } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import styles from "../dashboard.module.css";

type Entry = { id: string; node: ReactNode };

// Drag-to-reorder list. The server renders each row; this only owns the order.
// Grab the handle (mouse, touch, or keyboard: Space, arrows, Space).
export default function SortableList({
  entries,
  onReorder,
  label,
}: {
  entries: Entry[];
  onReorder: (ids: string[]) => Promise<void>;
  label: string;
}) {
  const [order, setOrder] = useState(entries.map((e) => e.id));
  const [, startTransition] = useTransition();
  const key = entries.map((e) => e.id).join(",");

  // Follow the server whenever it sends a new order (after an arrow click, etc.)
  useEffect(() => setOrder(key ? key.split(",") : []), [key]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    // Touch: hold briefly so scrolling the page still works.
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const next = arrayMove(order, order.indexOf(String(active.id)), order.indexOf(String(over.id)));
    setOrder(next);
    startTransition(() => onReorder(next));
  }

  const byId = new Map(entries.map((e) => [e.id, e.node]));

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={order} strategy={verticalListSortingStrategy}>
        {order.map((id) => (
          <Row key={id} id={id} label={label}>
            {byId.get(id)}
          </Row>
        ))}
      </SortableContext>
    </DndContext>
  );
}

function Row({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });
  return (
    <div
      ref={setNodeRef}
      className={`${styles.sortRow} ${isDragging ? styles.sortDragging : ""}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <button
        type="button"
        className={styles.dragHandle}
        aria-label={`Drag to reorder ${label}`}
        title="Drag to reorder"
        {...attributes}
        {...listeners}
      >
        <svg width="14" height="18" viewBox="0 0 14 18" fill="currentColor" aria-hidden="true">
          {[3, 9, 15].flatMap((y) => [3, 11].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.6" />))}
        </svg>
      </button>
      <div className={styles.sortBody}>{children}</div>
    </div>
  );
}
