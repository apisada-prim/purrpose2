"use client";

import { useTheme } from "next-themes";
import { useState, useEffect } from "react";
import { Moon, Sun, Monitor, Cat, Volume2, Bell } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold mb-8">Settings ⚙️</h1>

            <div className="space-y-8">
                {/* Theme Settings */}
                <section className="bg-white dark:bg-zinc-800 p-6 rounded-2xl shadow-sm">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <Cat className="w-5 h-5 text-accent" /> Theme
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button
                            onClick={() => setTheme('light')}
                            className={cn("p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all", theme === 'light' ? "border-accent bg-accent/10" : "border-transparent bg-gray-50 dark:bg-zinc-900")}
                        >
                            <div className="w-full h-8 bg-[#FDFBF7] rounded flex items-center justify-center text-xs text-[#5D4037] border border-gray-200">Calico</div>
                            <span className="font-semibold">Cozy Calico</span>
                        </button>
                        <button
                            onClick={() => setTheme('russian-blue')}
                            className={cn("p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all", theme === 'russian-blue' ? "border-accent bg-accent/10" : "border-transparent bg-gray-50 dark:bg-zinc-900")}
                        >
                            <div className="w-full h-8 bg-[#ECEFF1] rounded flex items-center justify-center text-xs text-[#37474F] border border-gray-200">Russian</div>
                            <span className="font-semibold">Russian Blue</span>
                        </button>
                        <button
                            onClick={() => setTheme('dark')}
                            className={cn("p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all", theme === 'dark' ? "border-accent bg-accent/10" : "border-transparent bg-gray-50 dark:bg-zinc-900")}
                        >
                            <div className="w-full h-8 bg-zinc-900 rounded flex items-center justify-center text-xs text-white border border-zinc-700">Dark</div>
                            <span className="font-semibold">Dark Mode</span>
                        </button>
                    </div>
                </section>

                {/* Preferences */}
                <section className="bg-white dark:bg-zinc-800 p-6 rounded-2xl shadow-sm">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        Preferences
                    </h2>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                                    <Volume2 className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium">Sound Effects</p>
                                    <p className="text-sm text-gray-500">Play sounds when completing tasks</p>
                                </div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" defaultChecked />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-accent"></div>
                            </label>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                                    <Bell className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium">Notifications</p>
                                    <p className="text-sm text-gray-500">Receive reminders for due tasks</p>
                                </div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" defaultChecked />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-accent"></div>
                            </label>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
