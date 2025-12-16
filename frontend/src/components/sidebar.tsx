"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, CheckSquare, Settings, LogOut, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
    const pathname = usePathname();

    const links = [
        { href: "/dashboard", label: "My Tasks", icon: CheckSquare },
        { href: "/calendar", label: "Calendar", icon: Calendar },
        { href: "/settings", label: "Settings", icon: Settings },
    ];

    return (
        <>
            {/* Overlay for mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-20 md:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed top-0 left-0 z-30 h-full w-64 bg-sidebar text-foreground transition-transform duration-300 transform shadow-lg",
                    isOpen ? "translate-x-0" : "-translate-x-full",
                    "md:relative md:translate-x-0"
                )}
            >
                <div className="p-4 flex justify-between items-center md:hidden">
                    <h2 className="text-xl font-bold">Purrpose</h2>
                    <button onClick={onClose}>
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6 hidden md:block">
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        🐱 Purrpose
                    </h1>
                </div>

                <nav className="mt-4 px-4 space-y-2">
                    {links.map((link) => {
                        const Icon = link.icon;
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-colors",
                                    isActive
                                        ? "bg-accent text-white shadow-md"
                                        : "hover:bg-white/50"
                                )}
                                onClick={() => onClose()} // Close on mobile navigation
                            >
                                <Icon className="w-5 h-5" />
                                <span>{link.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="absolute bottom-6 left-0 w-full px-4">
                    <button className="flex items-center gap-3 px-4 py-3 w-full rounded-xl hover:bg-white/50 text-red-500 transition-colors">
                        <LogOut className="w-5 h-5" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>
        </>
    );
}
