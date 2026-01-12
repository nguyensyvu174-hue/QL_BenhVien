'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Patient } from '@/types';

interface PatientFormProps {
    patient?: Patient | null;
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: Partial<Patient>) => Promise<void>;
}

const genderOptions = [
    { value: 'male', label: 'Nam' },
    { value: 'female', label: 'Nữ' },
    { value: 'other', label: 'Khác' },
];

const bloodTypeOptions = [
    { value: 'A+', label: 'A+' },
    { value: 'A-', label: 'A-' },
    { value: 'B+', label: 'B+' },
    { value: 'B-', label: 'B-' },
    { value: 'AB+', label: 'AB+' },
    { value: 'AB-', label: 'AB-' },
    { value: 'O+', label: 'O+' },
    { value: 'O-', label: 'O-' },
];

export default function PatientForm({
    patient,
    isOpen,
    onClose,
    onSubmit,
}: PatientFormProps) {
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<Partial<Patient>>({
        defaultValues: patient || {
            status: 'active',
        },
    });

    useEffect(() => {
        if (patient) {
            reset(patient);
        } else {
            reset({
                status: 'active',
            });
        }
    }, [patient, reset]);

    const handleFormSubmit = async (data: Partial<Patient>) => {
        setIsLoading(true);
        try {
            await onSubmit(data);
            onClose();
            reset();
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
            title={patient ? 'Chỉnh sửa bệnh nhân' : 'Thêm bệnh nhân mới'}
            size="lg"
        >
            <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Họ và tên *
                        </label>
                        <Input
                            {...register('fullName', { required: 'Họ tên là bắt buộc' })}
                            placeholder="Nhập họ và tên"
                        />
                        {errors.fullName && (
                            <p className="text-red-500 text-sm mt-1">{errors.fullName.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Giới tính *
                        </label>
                        <Select
                            options={genderOptions}
                            {...register('gender', { required: 'Giới tính là bắt buộc' })}
                        />
                        {errors.gender && (
                            <p className="text-red-500 text-sm mt-1">{errors.gender.message}</p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Ngày sinh *
                        </label>
                        <Input
                            type="date"
                            {...register('dateOfBirth', { required: 'Ngày sinh là bắt buộc' })}
                        />
                        {errors.dateOfBirth && (
                            <p className="text-red-500 text-sm mt-1">{errors.dateOfBirth.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Số điện thoại *
                        </label>
                        <Input
                            {...register('phoneNumber', { required: 'Số điện thoại là bắt buộc' })}
                            placeholder="Nhập số điện thoại"
                        />
                        {errors.phoneNumber && (
                            <p className="text-red-500 text-sm mt-1">{errors.phoneNumber.message}</p>
                        )}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                    </label>
                    <Input
                        type="email"
                        {...register('email')}
                        placeholder="Nhập email"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Địa chỉ
                    </label>
                    <Input
                        {...register('address')}
                        placeholder="Nhập địa chỉ"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Nhóm máu
                        </label>
                        <Select options={bloodTypeOptions} {...register('bloodType')} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Trạng thái
                        </label>
                        <Select
                            options={[
                                { value: 'active', label: 'Hoạt động' },
                                { value: 'inactive', label: 'Ngừng hoạt động' },
                            ]}
                            {...register('status')}
                        />
                    </div>
                </div>

                <div className="flex justify-end space-x-3 pt-6">
                    <Button type="button" variant="outline" onClick={onClose}>
                        Hủy
                    </Button>
                    <Button type="submit" disabled={isLoading}>
                        {isLoading ? 'Đang lưu...' : patient ? 'Cập nhật' : 'Thêm mới'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}