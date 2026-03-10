"use client";

import { useMemo, useState } from "react";
import {
  closestCorners,
  DndContext,
  DragOverlay,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
  defaultDropAnimationSideEffects,
  type DragEndEvent,
  type DragStartEvent,
  type DropAnimation,
} from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS, type Transform } from "@dnd-kit/utilities";
import { ApiError, apiRequest } from "@/lib/api/client";
import { Badge, Card } from "@/components/ui/primitives";
import { cn, formatDate } from "@/lib/utils";
import type { ProjectBoard, Task } from "@/types/domain";

type KanbanBoardProps = {
  project: ProjectBoard;
  onProjectChange: (project: ProjectBoard) => void;
  onTaskSelect: (task: Task) => void;
};

function interpolateTransform(initial: Transform, final: Transform, progress: number): Transform {
  return {
    x: initial.x + (final.x - initial.x) * progress,
    y: initial.y + (final.y - initial.y) * progress,
    scaleX: initial.scaleX + (final.scaleX - initial.scaleX) * progress,
    scaleY: initial.scaleY + (final.scaleY - initial.scaleY) * progress,
  };
}

const overlayDropAnimation: DropAnimation = {
  duration: 280,
  easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  keyframes: ({ transform }) => {
    const settleTransform = interpolateTransform(transform.initial, transform.final, 0.82);

    return [
      {
        opacity: "1",
        transform: `${CSS.Transform.toString(transform.initial)} scale(1)`,
        boxShadow: "0 18px 38px rgba(15, 23, 42, 0.18)",
      },
      {
        opacity: "0.96",
        transform: `${CSS.Transform.toString(settleTransform)} scale(0.985)`,
        boxShadow: "0 10px 24px rgba(15, 23, 42, 0.12)",
      },
      {
        opacity: "0.18",
        transform: `${CSS.Transform.toString(transform.final)} scale(0.965)`,
        boxShadow: "0 0 0 rgba(15, 23, 42, 0)",
      },
    ];
  },
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: "0.14",
      },
      dragOverlay: {
        transformOrigin: "center center",
      },
    },
  }),
};

function getPriorityTone(priority: Task["priority"]) {
  switch (priority) {
    case "HIGH":
      return "danger";
    case "MEDIUM":
      return "warning";
    case "LOW":
      return "success";
    default:
      return "default";
  }
}

function moveTaskInProject(project: ProjectBoard, taskId: string, destinationColumnId: string, position: number) {
  let draggedTask: Task | undefined;

  const columns = project.columns.map((column) => {
    const tasks = [...column.tasks];
    const taskIndex = tasks.findIndex((task) => task.id === taskId);

    if (taskIndex === -1) {
      return {
        ...column,
        tasks,
      };
    }

    [draggedTask] = tasks.splice(taskIndex, 1);

    return {
      ...column,
      tasks: tasks.map((task, index) => ({ ...task, position: index })),
    };
  });

  if (!draggedTask) {
    return project;
  }

  const taskToMove: Task = draggedTask;

  return {
    ...project,
    columns: columns.map((column) => {
      if (column.id !== destinationColumnId) {
        return column;
      }

      const tasks = [...column.tasks];
      const safeIndex = Math.min(position, tasks.length);

      tasks.splice(safeIndex, 0, {
        ...taskToMove,
        columnId: destinationColumnId,
      });

      return {
        ...column,
        tasks: tasks.map((task, index) => ({ ...task, position: index })),
      };
    }),
  };
}

function findTask(project: ProjectBoard, taskId: string) {
  for (const column of project.columns) {
    const task = column.tasks.find((item) => item.id === taskId);

    if (task) {
      return task;
    }
  }

  return null;
}

function findTaskLocation(project: ProjectBoard, taskId: string) {
  for (const column of project.columns) {
    const taskIndex = column.tasks.findIndex((item) => item.id === taskId);

    if (taskIndex !== -1) {
      return {
        columnId: column.id,
        index: taskIndex,
      };
    }
  }

  return null;
}

function TaskCardContent({ task }: { task: Task }) {
  return (
    <Card className="space-y-3 p-4 transition hover:border-sky-300">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="font-semibold text-[color:var(--foreground)]">{task.title}</h4>
          <p className="mt-1 line-clamp-2 text-sm text-[color:var(--muted)]">{task.description || "Sem descricao."}</p>
        </div>
        <Badge tone={getPriorityTone(task.priority)}>{task.priority}</Badge>
      </div>

      <div className="flex items-center justify-between text-xs text-[color:var(--muted)]">
        <span>{task.assignee?.name ?? "Sem responsavel"}</span>
        <span>{task.comments.length} comentarios</span>
      </div>

      <p className="text-xs text-[color:var(--muted)]/80">Atualizada em {formatDate(task.updatedAt)}</p>
    </Card>
  );
}

function KanbanColumn({
  id,
  title,
  count,
  children,
}: {
  id: string;
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  const { isOver, setNodeRef } = useDroppable({
    id,
    data: {
      type: "column",
      columnId: id,
    },
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex min-h-72 flex-col rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] p-3",
        isOver && "border-sky-400 bg-sky-50 dark:bg-sky-950/40"
      )}
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[color:var(--foreground)]">{title}</h3>
        <Badge>{count}</Badge>
      </div>
      <div className="flex flex-1 flex-col gap-3">{children}</div>
    </div>
  );
}

function SortableTaskCard({
  task,
  onClick,
  preventClick,
}: {
  task: Task;
  onClick: () => void;
  preventClick: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: {
      type: "task",
      taskId: task.id,
      columnId: task.columnId,
    },
  });

  return (
    <button
      ref={setNodeRef}
      style={{
        transform: isDragging ? undefined : CSS.Transform.toString(transform),
        transition: isDragging ? undefined : transition,
      }}
      className={cn("touch-none text-left", isDragging && "opacity-35")}
      onClick={(event) => {
        if (preventClick) {
          event.preventDefault();
          return;
        }

        onClick();
      }}
      type="button"
      {...attributes}
      {...listeners}
    >
      <TaskCardContent task={task} />
    </button>
  );
}

export function KanbanBoard({ project, onProjectChange, onTaskSelect }: KanbanBoardProps) {
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 150,
        tolerance: 5,
      },
    })
  );
  const [error, setError] = useState<string | null>(null);
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [overlayWidth, setOverlayWidth] = useState<number | null>(null);
  const activeTask = draggingTaskId ? findTask(project, draggingTaskId) : null;

  const columnMap = useMemo(
    () =>
      Object.fromEntries(
        project.columns.map((column) => [
          column.id,
          {
            ...column,
            taskIds: column.tasks.map((task) => task.id),
          },
        ])
      ),
    [project.columns]
  );

  function handleDragStart(event: DragStartEvent) {
    setDraggingTaskId(String(event.active.id));
    setOverlayWidth(event.active.rect.current.initial?.width ?? null);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const activeTaskId = String(event.active.id);
    const activeData = event.active.data.current;
    const over = event.over;
    const overData = over?.data.current;

    if (!over || activeData?.type !== "task") {
      setDraggingTaskId(null);
      setOverlayWidth(null);
      return;
    }

    const destinationColumnId =
      overData?.type === "task" ? String(overData.columnId) : overData?.type === "column" ? String(overData.columnId) : null;

    if (!destinationColumnId) {
      setDraggingTaskId(null);
      setOverlayWidth(null);
      return;
    }

    const destinationTasks = columnMap[destinationColumnId]?.taskIds ?? [];
    const overTaskIndex =
      overData?.type === "task" ? destinationTasks.findIndex((taskId) => taskId === String(over.id)) : destinationTasks.length;
    const destinationIndex = overTaskIndex === -1 ? destinationTasks.length : overTaskIndex;
    const currentLocation = findTaskLocation(project, activeTaskId);

    if (!currentLocation) {
      setDraggingTaskId(null);
      setOverlayWidth(null);
      return;
    }

    const droppedOnSameTask = overData?.type === "task" && String(over.id) === activeTaskId;
    const droppedInSamePlace =
      currentLocation.columnId === destinationColumnId && currentLocation.index === destinationIndex;
    const droppedOnOwnColumnAreaOnly =
      currentLocation.columnId === destinationColumnId && overData?.type === "column";

    if (droppedOnSameTask || droppedInSamePlace || droppedOnOwnColumnAreaOnly) {
      setDraggingTaskId(null);
      setOverlayWidth(null);
      return;
    }

    const previousProject = project;
    const nextProject = moveTaskInProject(project, activeTaskId, destinationColumnId, destinationIndex);
    const updatedTask = findTask(nextProject, activeTaskId);

    if (!updatedTask) {
      setDraggingTaskId(null);
      setOverlayWidth(null);
      return;
    }

    setError(null);
    onProjectChange(nextProject);

    try {
      await apiRequest(`/tasks/${activeTaskId}/move`, {
        method: "PATCH",
        body: {
          columnId: destinationColumnId,
          position: destinationIndex,
        },
      });
    } catch (error) {
      onProjectChange(previousProject);
      setError(error instanceof ApiError ? error.message : "Nao foi possivel mover a tarefa.");
    } finally {
      window.setTimeout(() => {
        setDraggingTaskId(null);
        setOverlayWidth(null);
      }, 120);
    }
  }

  return (
    <div className="space-y-3">
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}

      <DndContext
        collisionDetection={(args) => {
          const pointerCollisions = pointerWithin(args);

          if (pointerCollisions.length > 0) {
            return pointerCollisions;
          }

          return closestCorners(args);
        }}
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => {
          setDraggingTaskId(null);
          setOverlayWidth(null);
        }}
      >
        <div className="grid gap-4 lg:grid-cols-3">
          {project.columns.map((column) => (
            <KanbanColumn key={column.id} count={column.tasks.length} id={column.id} title={column.title}>
              <SortableContext items={column.tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
                {column.tasks.map((task) => (
                  <SortableTaskCard
                    key={task.id}
                    task={task}
                    preventClick={draggingTaskId === task.id}
                    onClick={() => onTaskSelect(task)}
                  />
                ))}
              </SortableContext>
            </KanbanColumn>
          ))}
        </div>

        <DragOverlay dropAnimation={overlayDropAnimation}>
          {activeTask ? (
            <div
              className="max-w-[calc(100vw-2rem)] cursor-grabbing shadow-2xl"
              style={{
                width: overlayWidth ? `${overlayWidth}px` : undefined,
              }}
            >
              <TaskCardContent task={activeTask} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
