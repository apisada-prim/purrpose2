"use client";

import { Check, Trash2, Calendar as CalendarIcon } from "lucide-react";
import confetti from "canvas-confetti";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface Tag {
    id: number;
    name: string;
    color: string;
}

interface Task {
    id: number;
    title: string;
    is_done: boolean;
    due_date?: string; // ISO string from backend
    tags: Tag[];
}

interface TaskItemProps {
    task: Task;
    onUpdate: () => void;
    onDelete: () => void;
}

export function TaskItem({ task, onUpdate, onDelete }: TaskItemProps) {
    const toggleDone = async () => {
        const token = localStorage.getItem("token");
        try {
            const newStatus = !task.is_done;

            if (newStatus) {
                // Fire confetti
                confetti({
                    particleCount: 100,
                    spread: 70,
                    origin: { y: 0.6 },
                    colors: ['#FFAB91', '#80CBC4', '#EFEBE9'] // Theme colors
                });
            }

            await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/tasks/${task.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ is_done: newStatus }),
            });
            onUpdate();
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async () => {
        if (!confirm("Delete this task?")) return;
        const token = localStorage.getItem("token");
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/tasks/${task.id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });
            onDelete();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className={cn(
            "group flex items-center justify-between p-4 bg-white dark:bg-zinc-700/50 rounded-xl shadow-sm border border-transparent transition-all hover:shadow-md hover:dark:bg-zinc-700",
            task.is_done && "opacity-60 bg-gray-50 dark:bg-zinc-800/50"
        )}>
            <div className="flex items-center gap-3">
                <button
                    onClick={toggleDone}
                    className={cn(
                        "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                        task.is_done
                            ? "bg-accent border-accent text-white"
                            : "border-gray-300 dark:border-gray-500 hover:border-accent"
                    )}
                >
                    {task.is_done && <Check className="w-4 h-4" />}
                </button>

                <div>
                    <p className={cn("text-foreground dark:text-zinc-100 font-medium transition-all", task.is_done && "line-through text-gray-400 dark:text-gray-500")}>
                        {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                        {task.due_date && (
                            <span className={cn("text-xs flex items-center gap-1", task.is_done ? "text-gray-300" : "text-gray-500 dark:text-gray-300")}>
                                <CalendarIcon className="w-3 h-3" />
                                {format(new Date(task.due_date), "dd MMM yyyy")}
                            </span>
                        )}
                        {task.tags?.map(tag => (
                            <span key={tag.id} className="text-[10px] px-1.5 py-0.5 rounded-md text-white opacity-80" style={{ backgroundColor: tag.color }}>
                                {tag.name}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            <button onClick={handleDelete} className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                <Trash2 className="w-5 h-5" />
            </button>
        </div>
    );
}
