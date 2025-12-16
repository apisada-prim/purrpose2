"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    addMonths,
    subMonths
} from "date-fns";
import { ChevronLeft, ChevronRight, Filter } from "lucide-react";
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

export default function CalendarPage() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [tasks, setTasks] = useState<Task[]>([]);
    const [tags, setTags] = useState<Tag[]>([]);
    const [selectedTagFilter, setSelectedTagFilter] = useState<number | null>(null);
    const router = useRouter();

    const fetchData = useCallback(async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            const tagsRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/tags`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (tagsRes.ok) setTags(await tagsRes.json());

            let url = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/tasks`;
            if (selectedTagFilter) url += `?tag_id=${selectedTagFilter}`;

            const tasksRes = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (tasksRes.ok) setTasks(await tasksRes.json());
        } catch (err) {
            console.error(err);
        }
    }, [selectedTagFilter]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const days = eachDayOfInterval({ start: startDate, end: endDate });

    const getTasksForDay = (day: Date) => {
        return tasks.filter(task => {
            if (!task.due_date) return false;
            return isSameDay(new Date(task.due_date), day);
        });
    };

    return (
        <div className="max-w-4xl mx-auto h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold">Calendar 📅</h1>
                <div className="flex items-center gap-2">
                    <button onClick={prevMonth} className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full"><ChevronLeft /></button>
                    <span className="font-semibold text-lg w-40 text-center">{format(currentDate, "MMMM yyyy")}</span>
                    <button onClick={nextMonth} className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full"><ChevronRight /></button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <button onClick={() => setSelectedTagFilter(null)} className={cn("px-3 py-1 rounded-full text-sm border", selectedTagFilter === null ? "bg-foreground text-background" : "bg-transparent border-transparent")}>All</button>
                {tags.map(tag => (
                    <button
                        key={tag.id}
                        onClick={() => setSelectedTagFilter(selectedTagFilter === tag.id ? null : tag.id)}
                        className={cn("px-3 py-1 rounded-full text-sm border", selectedTagFilter === tag.id ? "text-white scale-105 shadow-md" : "bg-transparent border-transparent opacity-70")}
                        style={{ backgroundColor: selectedTagFilter === tag.id ? tag.color : 'transparent', color: selectedTagFilter === tag.id ? 'white' : 'inherit' }}
                    >
                        {tag.name}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-1 text-center font-bold text-gray-500 mb-2">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => <div key={d}>{d}</div>)}
            </div>

            <div className="flex-1 grid grid-cols-7 grid-rows-5 gap-2">
                {days.map((day, idx) => {
                    const dayTasks = getTasksForDay(day);
                    const isCurrentMonth = isSameMonth(day, monthStart);
                    const isToday = isSameDay(day, new Date());

                    return (
                        <div
                            key={idx}
                            className={cn(
                                "min-h-[100px] p-2 rounded-xl border transition-colors relative flex flex-col gap-1 items-start",
                                isCurrentMonth ? "bg-white dark:bg-zinc-800 border-transparent hover:border-accent/50" : "bg-gray-50 dark:bg-zinc-900 text-gray-400 border-transparent",
                                isToday && "ring-2 ring-accent"
                            )}
                        >
                            <span className={cn("text-sm font-semibold w-6 h-6 flex items-center justify-center rounded-full", isToday && "bg-accent text-white")}>
                                {format(day, "d")}
                            </span>

                            <div className="flex flex-wrap gap-1 mt-1 w-full content-start">
                                {dayTasks.map(task => (
                                    <div
                                        key={task.id}
                                        className="w-full h-1.5 rounded-full mb-0.5"
                                        style={{ backgroundColor: task.tags?.[0]?.color || '#ccc' }}
                                        title={task.title}
                                    />
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
