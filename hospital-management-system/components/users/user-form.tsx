'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { User } from '@/types';

interface UserFormProps {
    user?: User | null;
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: Partial<User>) => Promise<void>;
}

const roleOptions = [
    { value: 'patient', label: 'Bệnh nhân' },
    { value: 'doctor', label: 'Bác sĩ' },
    { value: 'admin', label: 'Quản trị viên' },
];

const statusOptions = [
    { value: 'active', label: 'Hoạt động' },
    { value: 'inactive', label: 'Ngừng hoạt động' },
];

export default function UserForm({
    user,
    isOpen,
    onClose,
    onSubmit,
}: UserFormProps) {
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
        watch,
    } = useForm<Partial<User>>({
        defaultValues: user || {
            status: 'active',
            role: 'patient',
        },
    });

    // Theo dõi xem có đang edit hay không để xử lý email field
    const isEditing = !!user;

    useEffect(() => {
        if (user) {
            reset(user);
        } else {
            reset({
                status: 'active',
                role: 'patient',
            });
        }
    }, [user, reset]);

    const handleFormSubmit = async (data: Partial<User>) => {
        setIsLoading(true);
        try {
            // Nếu đang edit, không gửi email và password
            if (isEditing) {
                delete data.email;
                delete data.password;
            }
            await onSubmit(data);
            onClose();
            if (!isEditing) {
                reset(); // Chỉ reset form khi tạo mới
            }
        } catch (error) {
            console.error('Error submitting form:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={user ? 'Chỉnh sửa người dùng' : 'Thêm người dùng mới'}
            size="lg"
        >
            <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Tên người dùng *
                        </label>
                        <Input
                            {...register('username', { required: 'Tên người dùng là bắt buộc' })}
                            placeholder="Nhập tên người dùng"
                        />
                        {errors.username && (
                            <p className="text-red-500 text-sm mt-1">{errors.username.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Vai trò *
                        </label>
                        <Select
                            options={roleOptions}
                            {...register('role', { required: 'Vai trò là bắt buộc' })}
                        />
                        {errors.role && (
                            <p className="text-red-500 text-sm mt-1">{errors.role.message}</p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Email {!isEditing && '*'}
                        </label>
                        <Input
                            type="email"
                            {...register('email', {
                                required: !isEditing ? 'Email là bắt buộc' : false,
                                pattern: {
                                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                    message: 'Email không hợp lệ'
                                }
                            })}
                            placeholder="Nhập email"
                            disabled={isEditing} // Không cho phép chỉnh sửa email khi edit
                        />
                        {errors.email && (
                            <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
                        )}
                        {isEditing && (
                            <p className="text-gray-500 text-xs mt-1">Không thể thay đổi email</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Trạng thái *
                        </label>
                        <Select
                            options={statusOptions}
                            {...register('status', { required: 'Trạng thái là bắt buộc' })}
                        />
                        {errors.status && (
                            <p className="text-red-500 text-sm mt-1">{errors.status.message}</p>
                        )}
                    </div>
                </div>

                {!isEditing && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Mật khẩu *
                        </label>
                        <Input
                            type="password"
                            {...register('password', {
                                required: 'Mật khẩu là bắt buộc',
                                minLength: {
                                    value: 6,
                                    message: 'Mật khẩu phải có ít nhất 6 ký tự'
                                }
                            })}
                            placeholder="Nhập mật khẩu"
                        />
                        {errors.password && (
                            <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
                        )}
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mã hồ sơ (Profile ID)
                    </label>
                    <Input
                        {...register('profileId')}
                        placeholder="Nhập mã hồ sơ (nếu có)"
                    />
                    <p className="text-gray-500 text-xs mt-1">
                        Liên kết với ID của bác sĩ hoặc bệnh nhân trong hệ thống
                    </p>
                </div>

                <div className="flex justify-end space-x-3 pt-6">
                    <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                        Hủy
                    </Button>
                    <Button type="submit" disabled={isLoading}>
                        {isLoading ? 'Đang lưu...' : user ? 'Cập nhật' : 'Thêm mới'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}