'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Save, User, Shield, Bell, Database, Info } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'react-toastify';

export default function SettingsPage() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const queryClient = useQueryClient();

    const { data: settingsData } = useQuery({
        queryKey: ['settings'],
        queryFn: () => settingsAPI.get(),
        enabled: ['admin', 'doctor', 'nurse', 'receptionist'].includes(user?.role || ''),
    });

    const { data: systemInfo } = useQuery({
        queryKey: ['system-info'],
        queryFn: () => settingsAPI.getSystemInfo(),
        enabled: user?.role === 'admin',
    });

    const updateMutation = useMutation({
        mutationFn: settingsAPI.update,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['settings'] });
            toast.success('Cập nhật cài đặt thành công');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Lỗi khi cập nhật cài đặt');
        },
    });

    if (!['admin', 'doctor', 'nurse', 'receptionist'].includes(user?.role || '')) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-red-600">Truy cập bị từ chối</h1>
                    <p className="text-gray-600 mt-2">Bạn không có quyền truy cập trang này</p>
                </div>
            </div>
        );
    }

    const tabs = [
        { id: 'profile', label: 'Hồ sơ', icon: User, roles: ['admin', 'doctor', 'nurse', 'receptionist'] },
        { id: 'security', label: 'Bảo mật', icon: Shield, roles: ['admin', 'doctor', 'nurse', 'receptionist'] },
        { id: 'notifications', label: 'Thông báo', icon: Bell, roles: ['admin', 'doctor', 'nurse', 'receptionist'] },
        { id: 'system', label: 'Hệ thống', icon: Database, roles: ['admin'] },
    ].filter(tab => tab.roles.includes(user?.role || ''));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        const data = Object.fromEntries(formData.entries());

        await updateMutation.mutateAsync(data);
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Cài đặt</h1>
                <p className="text-gray-600 mt-1">Quản lý cài đặt hệ thống và tài khoản</p>
            </div>

            <div className="flex flex-col lg:flex-row gap-6">
                {/* Sidebar */}
                <div className="lg:w-64">
                    <nav className="space-y-1">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`settings-tab w-full text-left ${activeTab === tab.id ? 'settings-tab-active' : 'settings-tab-inactive'
                                        }`}
                                >
                                    <Icon className="w-4 h-4 mr-3" />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                {/* Content */}
                <div className="flex-1">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Profile Settings */}
                        {activeTab === 'profile' && (
                            <div className="settings-section">
                                <h3 className="form-section-title">Thông tin cá nhân</h3>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="form-label">Tên đăng nhập</label>
                                        <Input
                                            name="username"
                                            defaultValue={user?.username}
                                            disabled
                                        />
                                    </div>

                                    <div>
                                        <label className="form-label">Email</label>
                                        <Input
                                            name="email"
                                            type="email"
                                            defaultValue={user?.email}
                                            disabled
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="form-label">Họ và tên</label>
                                    <Input
                                        name="fullName"
                                        placeholder="Nhập họ và tên đầy đủ"
                                    />
                                </div>

                                <div>
                                    <label className="form-label">Số điện thoại</label>
                                    <Input
                                        name="phoneNumber"
                                        placeholder="Nhập số điện thoại"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Security Settings */}
                        {activeTab === 'security' && (
                            <div className="settings-section">
                                <h3 className="form-section-title">Bảo mật tài khoản</h3>

                                <div>
                                    <label className="form-label">Mật khẩu hiện tại</label>
                                    <Input
                                        name="currentPassword"
                                        type="password"
                                        placeholder="Nhập mật khẩu hiện tại"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="form-label">Mật khẩu mới</label>
                                        <Input
                                            name="newPassword"
                                            type="password"
                                            placeholder="Nhập mật khẩu mới"
                                        />
                                    </div>

                                    <div>
                                        <label className="form-label">Xác nhận mật khẩu</label>
                                        <Input
                                            name="confirmPassword"
                                            type="password"
                                            placeholder="Xác nhận mật khẩu mới"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* System Settings (Admin only) */}
                        {activeTab === 'system' && user?.role === 'admin' && (
                            <div className="space-y-6">
                                <div className="settings-section">
                                    <h3 className="form-section-title">Cài đặt hệ thống</h3>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="form-label">Tên bệnh viện</label>
                                            <Input
                                                name="hospitalName"
                                                placeholder="Nhập tên bệnh viện"
                                            />
                                        </div>

                                        <div>
                                            <label className="form-label">Địa chỉ</label>
                                            <Input
                                                name="hospitalAddress"
                                                placeholder="Nhập địa chỉ bệnh viện"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="form-label">Số điện thoại liên hệ</label>
                                        <Input
                                            name="hospitalPhone"
                                            placeholder="Nhập số điện thoại"
                                        />
                                    </div>

                                    <div>
                                        <label className="form-label">Email liên hệ</label>
                                        <Input
                                            name="hospitalEmail"
                                            type="email"
                                            placeholder="Nhập email liên hệ"
                                        />
                                    </div>
                                </div>

                                {/* System Information */}
                                {systemInfo && (
                                    <div className="settings-section">
                                        <h3 className="form-section-title flex items-center">
                                            <Info className="w-5 h-5 mr-2" />
                                            Thông tin hệ thống
                                        </h3>

                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <label className="font-medium">Phiên bản:</label>
                                                <p className="text-gray-600">1.0.0</p>
                                            </div>

                                            <div>
                                                <label className="font-medium">Số lượng bệnh nhân:</label>
                                                <p className="text-gray-600">{systemInfo.totalPatients || 0}</p>
                                            </div>

                                            <div>
                                                <label className="font-medium">Số lượng bác sĩ:</label>
                                                <p className="text-gray-600">{systemInfo.totalDoctors || 0}</p>
                                            </div>

                                            <div>
                                                <label className="font-medium">Số lượng lịch hẹn:</label>
                                                <p className="text-gray-600">{systemInfo.totalAppointments || 0}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Submit Button */}
                        <div className="flex justify-end">
                            <Button type="submit" disabled={updateMutation.isPending}>
                                <Save className="w-4 h-4 mr-2" />
                                {updateMutation.isPending ? 'Đang lưu...' : 'Lưu cài đặt'}
                            </Button>

                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}