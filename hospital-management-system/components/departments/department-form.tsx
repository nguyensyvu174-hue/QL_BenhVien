'use client';

import { useState, useEffect } from 'react';
import { useForm } from "react-hook-form";

import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

import { departmentsAPI } from '@/lib/api';
import { toast } from 'react-toastify';
import { Department, Doctor } from '@/types';
import { Textarea } from '../ui/textarea';

interface DepartmentFormProps {
    department?: Department | null;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    doctors?: Doctor[];
}

export default function DepartmentForm({
    department,
    isOpen,
    onClose,
    onSuccess,
    doctors = []
}: DepartmentFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    const departmentDoctors = department?.id
        ? doctors.filter((doctor: Doctor) => doctor.departmentId === department.id)
        : [];
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<Partial<Department>>({
        defaultValues: department || {
            status: 'active',
        },
    });

    useEffect(() => {
        if (department) {
            reset(department);
        } else {
            reset({
                status: 'active',
            });
        }
    }, [department, reset]);

    const handleFormSubmit = async (data: Partial<Department>) => {
        setIsLoading(true);
        try {
            if (department) {
                await departmentsAPI.update(department.id, data);
                toast.success('Cập nhật khoa phòng thành công');
            } else {
                await departmentsAPI.create(data);
                toast.success('Tạo khoa phòng thành công');
            }
            onSuccess();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Lỗi khi lưu khoa phòng');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={department ? 'Chỉnh sửa khoa phòng' : 'Thêm khoa phòng mới'}
            size="lg"
        >
            <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
                <div>
                    <label className="form-label">Tên khoa phòng *</label>
                    <Input
                        {...register('name', { required: 'Tên khoa phòng là bắt buộc' })}
                        placeholder="Nhập tên khoa phòng"
                    />
                    {errors.name && (
                        <p className="form-error">{errors.name.message}</p>
                    )}
                </div>

                <div>
                    <label className="form-label">Mô tả</label>
                    <Textarea
                        {...register('description')}
                        rows={3}
                        placeholder="Mô tả về khoa phòng..."
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="form-label">Số điện thoại liên hệ</label>
                        <Input
                            {...register('contactNumber')}
                            placeholder="Nhập số điện thoại"
                        />
                    </div>

                    <div>
                        <label className="form-label">Trưởng khoa</label>
                        <Select
                            options={[
                                { value: '', label: 'Chọn trưởng khoa' },
                                ...departmentDoctors.map(doctor => ({
                                    value: doctor.id,
                                    label: doctor.fullName
                                }))
                            ]}
                            {...register('headDoctorId')}
                        />
                    </div>
                </div>

                <div>
                    <label className="form-label">Trạng thái</label>
                    <Select
                        options={[
                            { value: 'active', label: 'Hoạt động' },
                            { value: 'inactive', label: 'Ngừng hoạt động' },
                        ]}
                        {...register('status')}
                    />
                </div>

                <div className="flex justify-end space-x-3 pt-6">
                    <Button type="button" variant="outline" onClick={onClose}>
                        Hủy
                    </Button>
                    <Button type="submit" disabled={isLoading}>
                        {isLoading ? 'Đang lưu...' : department ? 'Cập nhật' : 'Thêm mới'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}