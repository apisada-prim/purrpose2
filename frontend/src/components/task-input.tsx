"use client";

import { useState, useEffect } from "react";
import { Plus, X, Tag as TagIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Tag {
    id: number;
    name: string;
    color: string;
}

interface TaskInputProps {
    onTaskCreated: () => void;
    tags: Tag[];
    onTagsUpdated: () => void; // Refresh tags after creation/deletion
}

export function TaskInput({ onTaskCreated, tags, onTagsUpdated }: TaskInputProps) {
    const [text, setText] = useState("");
    const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
    const [isTagMenuOpen, setIsTagMenuOpen] = useState(false);
    const [newTagName, setNewTagName] = useState("");
    const [newTagColor, setNewTagColor] = useState("#FFAB91"); // Default Accent
    const [dueDate, setDueDate] = useState<Date | null>(null);

    // Smart date parsing
    useEffect(() => {
        // Regex for DD/MM/YY or DD/MM/YYYY
        // e.g. 25/12/25
        const dateRegex = /(\d{1,2})\/(\d{1,2})\/(\d{2,4})/;
        const match = text.match(dateRegex);

        if (match) {
            const day = parseInt(match[1]);
            const month = parseInt(match[2]) - 1; // JS months are 0-indexed
            let year = parseInt(match[3]);

            if (year < 100) year += 2000; // Assume 21st century

            const parsedDate = new Date(year, month, day);
            if (!isNaN(parsedDate.getTime())) {
                setDueDate(parsedDate);
            }
        } else if (!text) {
            setDueDate(null);
        }
    }, [text]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim()) return;

        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/tasks`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    title: text,
                    due_date: dueDate,
                    tag_ids: selectedTagIds,
                }),
            });

            if (!res.ok) throw new Error("Failed to create task");

            setText("");
            setDueDate(null);
            setSelectedTagIds([]);
            onTaskCreated();
        } catch (err) {
            console.error(err);
        }
    };

    const createTag = async () => {
        if (!newTagName.trim()) return;
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/tags`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ name: newTagName, color: newTagColor }),
            });

            if (res.ok) {
                setNewTagName("");
                onTagsUpdated();
            } else {
                alert("Could not create tag check limit (max 3)");
            }
        } catch (err) {
            console.error(err);
        }
    };

    const deleteTag = async (id: number) => {
        if (!confirm("Delete this tag?")) return;
        const token = localStorage.getItem("token");
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/tags/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });
            setSelectedTagIds(prev => prev.filter(tid => tid !== id));
            onTagsUpdated();
        } catch (err) {
            console.error(err);
        }
    }

    const toggleTag = (id: number) => {
        setSelectedTagIds((prev) =>
            prev.includes(id) ? prev.filter((tid) => tid !== id) : [...prev, id]
        );
    };

    return (
        <div className="bg-white dark:bg-zinc-800 p-4 rounded-xl shadow-sm border border-transparent focus-within:border-accent transition-colors mb-6">
            <form onSubmit={handleSubmit}>
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Add a new task... (try 'Buy milk 25/12/25')"
                        className="flex-1 bg-transparent outline-none text-foreground placeholder:text-gray-400"
                    />
                    {dueDate && (
                        <span className="text-xs bg-accent/20 text-accent px-2 py-1 rounded-full whitespace-nowrap flex items-center">
                            📅 {dueDate.toLocaleDateString()}
                        </span>
                    )}
                </div>

                <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setIsTagMenuOpen(!isTagMenuOpen)}
                            className={cn("p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors", isTagMenuOpen && "bg-gray-100 dark:bg-zinc-700")}
                        >
                            <TagIcon className="w-5 h-5 text-gray-500" />
                        </button>
                        <div className="flex gap-1">
                            {tags.filter(t => selectedTagIds.includes(t.id)).map(t => (
                                <span key={t.id} className="text-xs px-2 py-1 rounded-full text-white" style={{ backgroundColor: t.color }}>
                                    {t.name}
                                </span>
                            ))}
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={!text.trim()}
                        className="bg-accent text-white p-2 rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity"
                    >
                        <Plus className="w-5 h-5" />
                    </button>
                </div>
            </form>

            {/* Tag Menu */}
            {isTagMenuOpen && (
                <div className="mt-4 p-3 bg-gray-50 dark:bg-zinc-900 rounded-lg border border-gray-100 dark:border-zinc-700">
                    <h4 className="text-sm font-semibold mb-2">Select Tags</h4>
                    <div className="flex flex-wrap gap-2 mb-3">
                        {tags.map(tag => (
                            <div key={tag.id} className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => toggleTag(tag.id)}
                                    className={cn(
                                        "text-xs px-2 py-1 rounded-full text-white transition-opacity",
                                        selectedTagIds.includes(tag.id) ? "opacity-100 ring-2 ring-offset-1 ring-accent" : "opacity-50 hover:opacity-80"
                                    )}
                                    style={{ backgroundColor: tag.color }}
                                >
                                    {tag.name}
                                </button>
                                <button onClick={() => deleteTag(tag.id)} className="text-gray-400 hover:text-red-500">
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                        ))}
                    </div>

                    {tags.length < 3 && (
                        <div className="flex gap-2 items-center border-t border-gray-200 dark:border-zinc-700 pt-2">
                            <input
                                className="text-xs bg-transparent border border-gray-300 dark:border-zinc-600 rounded px-2 py-1 outline-none"
                                placeholder="New tag..."
                                value={newTagName}
                                onChange={e => setNewTagName(e.target.value)}
                            />
                            <input
                                type="color"
                                className="w-6 h-6 p-0 border-none rounded overflow-hidden"
                                value={newTagColor}
                                onChange={e => setNewTagColor(e.target.value)}
                            />
                            <button type="button" onClick={createTag} className="text-xs bg-accent text-white px-2 py-1 rounded hover:opacity-90">Add</button>
                        </div>
                    )}
                    {tags.length >= 3 && <p className="text-xs text-gray-400">Max 3 tags reached.</p>}
                </div>
            )}
        </div>
    );
}
