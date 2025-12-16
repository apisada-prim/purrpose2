"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { TaskInput } from "@/components/task-input";
import { TaskItem } from "@/components/task-item";
import { Filter } from "lucide-react";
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
    due_date?: string;
    tags: Tag[];
}

export default function DashboardPage() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [tags, setTags] = useState<Tag[]>([]);
    const [selectedTagFilter, setSelectedTagFilter] = useState<number | null>(null);
    const router = useRouter();

    const fetchData = useCallback(async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
            return;
        }

        try {
            // Fetch Tags
            const tagsRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/tags`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (tagsRes.ok) {
                setTags(await tagsRes.json());
            }

            // Fetch Tasks
            let url = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/tasks`;
            if (selectedTagFilter) {
                url += `?tag_id=${selectedTagFilter}`;
            }

            const tasksRes = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (tasksRes.status === 401) {
                router.push("/login");
                return;
            }

            if (tasksRes.ok) {
                setTasks(await tasksRes.json());
            }
        } catch (err) {
            console.error(err);
        }
    }, [router, selectedTagFilter]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        router.push("/login");
    }

    // Calculate stats
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.is_done).length;
    const progress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    return (
        <div className="max-w-3xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">My Tasks 📝</h1>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>{new Date().toLocaleDateString("en-US", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    <div className="h-1 w-1 rounded-full bg-gray-300"></div>
                    <span>{completedTasks} / {totalTasks} completed</span>
                </div>

                {/* Progress Bar */}
                <div className="mt-4 h-2 bg-gray-100 dark:bg-zinc-700 rounded-full overflow-hidden">
                    <div className="h-full bg-accent transition-all duration-500" style={{ width: `${progress}%` }}></div>
                </div>
            </div>

            <TaskInput onTaskCreated={fetchData} tags={tags} onTagsUpdated={fetchData} />

            {/* Filters */}
            <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <button
                    onClick={() => setSelectedTagFilter(null)}
                    className={cn(
                        "px-3 py-1 rounded-full text-sm transition-colors border",
                        selectedTagFilter === null
                            ? "bg-foreground text-background border-foreground"
                            : "bg-transparent border-transparent hover:bg-gray-100 dark:hover:bg-zinc-800"
                    )}
                >
                    All
                </button>
                {tags.map(tag => (
                    <button
                        key={tag.id}
                        onClick={() => setSelectedTagFilter(selectedTagFilter === tag.id ? null : tag.id)}
                        className={cn(
                            "px-3 py-1 rounded-full text-sm transition-all border",
                            selectedTagFilter === tag.id
                                ? "text-white shadow-md scale-105"
                                : "bg-transparent border-transparent hover:opacity-80 opacity-70"
                        )}
                        style={{
                            backgroundColor: selectedTagFilter === tag.id ? tag.color : 'transparent',
                            borderColor: selectedTagFilter === tag.id ? 'transparent' : tag.color,
                            color: selectedTagFilter === tag.id ? 'white' : 'inherit' // simplistic contrast handling
                        }}
                    >
                        {tag.name}
                    </button>
                ))}
            </div>

            <div className="space-y-3">
                {tasks.map(task => (
                    <TaskItem
                        key={task.id}
                        task={task}
                        onUpdate={fetchData}
                        onDelete={fetchData}
                    />
                ))}

                {tasks.length === 0 && (
                    <div className="text-center py-12 text-gray-400">
                        <p>No tasks found. Time to relax! 🐱</p>
                    </div>
                )}
            </div>
        </div>
    );
}
