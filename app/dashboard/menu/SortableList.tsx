"use client";

import { createContext, useContext, useEffect, useState, useTransition, type ReactNode } from "react";
import {
  DndContext,
  DragOverlay,
  MeasuringStrategy,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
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

type HandleCtx = {
  attributes: Record<string, unknown>;
  listeners: Record<string, unknown> | undefined;
  setActivatorNodeRef: (el: HTMLElement | null) => void;
  label: string;
} | null;
const HandleContext = createContext<HandleCtx>(null);

// Drag handle: rendered by the server-built row, wired up here via context.
export function DragHandle() {
  const ctx = useContext(HandleContext);
  return (
    <button
      type="button"
      ref={ctx?.setActivatorNodeRef}
      className={styles.dragHandle}
      aria-label={`Drag to reorder ${ctx?.label ?? ""}`}
      title="Drag to reorder"
      {...(ctx?.attributes ?? {})}
      {...(ctx?.listeners ?? {})}
    >
      <svg width="14" height="18" viewBox="0 0 14 18" fill="currentColor" aria-hidden="true">
        {[3, 9, 15].flatMap((y) => [3, 11].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.6" />))}
      </svg>
    </button>
  );
}

// Drag-to-reorder list. The server renders each row; this only owns the order.
// Grab the handle (mouse, touch, or keyboard: Space, arrows, Space).
export default function SortableList({
  entries,
  onReorder,
  label,
  collapseOnDrag,
}: {
  entries: Entry[];
  onReorder: (ids: string[]) => Promise<void>;
  label: string;
  collapseOnDrag?: boolean;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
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

  function onDragStart({ active }: DragStartEvent) {
    setActiveId(String(active.id));
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    if (!over || active.id === over.id) return;
    const next = arrayMove(order, order.indexOf(String(active.id)), order.indexOf(String(over.id)));
    setOrder(next);
    startTransition(() => onReorder(next));
  }

  const byId = new Map(entries.map((e) => [e.id, e.node]));

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      // Re-measure so the layout change from collapsing doesn't confuse drop targets.
      measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className={collapseOnDrag && activeId ? styles.collapsing : undefined}>
        <SortableContext items={order} strategy={verticalListSortingStrategy}>
          {order.map((id) => (
            <Row key={id} id={id} label={label}>
              {byId.get(id)}
            </Row>
          ))}
        </SortableContext>
        {/* The overlay keeps the grabbed card under the finger while the list collapses. */}
        <DragOverlay dropAnimation={null}>
          {activeId ? <div className={styles.overlay}>{byId.get(activeId)}</div> : null}
        </DragOverlay>
      </div>
    </DndContext>
  );
}

function Row({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id });
  return (
    <div
      ref={setNodeRef}
      className={`${styles.sortRow} ${isDragging ? styles.placeholder : ""}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <HandleContext.Provider value={{ attributes: attributes as never, listeners: listeners as never, setActivatorNodeRef, label }}>
        {children}
      </HandleContext.Provider>
    </div>
  );
}
