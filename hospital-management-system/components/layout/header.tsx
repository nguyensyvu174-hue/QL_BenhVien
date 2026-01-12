// components/layout/header.tsx
'use client';

import { useState } from 'react';
import { Menu, Bell, User, LogOut, Settings } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

interface HeaderProps {
    onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
    const [showDropdown, setShowDropdown] = useState(false);
    const { user, logout } = useAuth();

    // Lấy avatar từ user data

    let userAvatar = user?.doctor?.avatar || null;
    if (userAvatar && userAvatar.startsWith('localhost:3000/')) {
        userAvatar = `http://localhost:8080/${userAvatar.replace('localhost:3000/', '')}`;
    }



    return (
        <header className="bg-white shadow-sm border-b">
            <div className="flex items-center justify-between h-16 px-6">
                <div className="flex items-center">
                    <button
                        onClick={onMenuClick}
                        className="lg:hidden text-gray-500 hover:text-gray-700 mr-4"
                    >
                        <Menu className="w-6 h-6" />
                    </button>
                    <h1 className="text-2xl font-semibold text-gray-900">Hospital Management</h1>
                </div>

                <div className="flex items-center space-x-4">
                    <button className="relative p-2 text-gray-500 hover:text-gray-700">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
                    </button>

                    <div className="relative">
                        <button
                            onClick={() => setShowDropdown(!showDropdown)}
                            className="flex items-center space-x-2 text-gray-700 hover:text-gray-900"
                        >
                            {/* Hiển thị avatar nếu có */}
                            {userAvatar ? (
                                <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-300 bg-gray-200">
                                    <img
                                        src={userAvatar}
                                        // alt={userDisplayName}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            // Ẩn ảnh khi lỗi, background sẽ hiển thị
                                            e.currentTarget.style.display = 'none';
                                        }}
                                    />
                                </div>
                            ) : (
                                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                                    <User className="w-5 h-5 text-white" />
                                </div>
                            )}
                            <span className="hidden sm:block text-sm font-medium">
                                {user?.username}
                            </span>
                        </button>

                        {showDropdown && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
                                <div className="px-4 py-2 border-b">
                                    <p className="text-sm font-medium text-gray-900">{user?.username}</p>
                                    <p className="text-sm text-gray-500">{user?.email}</p>
                                </div>
                                <button className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                    <Settings className="w-4 h-4 mr-2" />
                                    Cài đặt
                                </button>
                                <button
                                    onClick={logout}
                                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                >
                                    <LogOut className="w-4 h-4 mr-2" />
                                    Đăng xuất
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}