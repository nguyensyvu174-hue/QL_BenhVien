// components/layout/sidebar.tsx
'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
    LayoutDashboard,
    Users,
    Stethoscope,
    Calendar,
    Building,
    FileText,
    Settings,
    X
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

interface MenuItem {
    path: string;
    label: string;
    icon: React.ComponentType<any>;
    roles: Role[];
}
type Role = "admin" | "doctor" | "nurse" | "receptionist" | "patient";

const menuItems: MenuItem[] = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'doctor', 'nurse', 'receptionist'] },
    { path: '/patients', label: 'Bệnh nhân', icon: Users, roles: ['admin', 'doctor', 'nurse', 'receptionist'] },
    { path: '/doctors', label: 'Bác sĩ', icon: Stethoscope, roles: ['admin'] },
    { path: '/appointments', label: 'Lịch hẹn', icon: Calendar, roles: ['admin', 'doctor', 'nurse', 'receptionist'] },
    { path: '/departments', label: 'Khoa phòng', icon: Building, roles: ['admin'] },
    { path: '/medical-records', label: 'Hồ sơ bệnh án', icon: FileText, roles: ['admin', 'doctor'] },
    { path: '/users', label: 'Quản lý User', icon: Users, roles: ['admin'] },
    { path: '/settings', label: 'Cài đặt', icon: Settings, roles: ['admin', 'doctor', 'nurse', 'receptionist'] },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
    const pathname = usePathname();
    const [isMounted, setIsMounted] = useState(false);
    const { user, canAccess } = useAuth();

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted || !user) {
        return null;
    }

    // Lọc menu items dựa trên role của user
    const accessibleMenuItems = menuItems.filter(item =>
        canAccess(item.roles)
    );

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-gray-600 bg-opacity-50 z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <div
                className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="flex items-center justify-between h-16 px-4 bg-gray-800">
                    <h1 className="text-white text-xl font-semibold">Phòng Khám</h1>
                    <button
                        onClick={onClose}
                        className="lg:hidden text-gray-400 hover:text-white"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <nav className="mt-8">
                    {accessibleMenuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.path;

                        return (
                            <Link
                                key={item.path}
                                href={item.path}
                                className={`flex items-center px-6 py-3 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors ${isActive ? 'bg-gray-700 text-white' : ''
                                    }`}
                                onClick={onClose}
                            >
                                <Icon className="w-5 h-5 mr-3" />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* User info */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-700">
                    <div className="flex items-center space-x-3">

                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-sm font-medium">
                                {user.username?.charAt(0).toUpperCase()}
                            </span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">
                                {user.username}
                            </p>
                            <p className="text-xs text-gray-400 capitalize">
                                {user.role}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}