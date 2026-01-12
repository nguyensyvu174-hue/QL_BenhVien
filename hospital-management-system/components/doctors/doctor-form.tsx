'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { departmentsAPI } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { Doctor } from '@/types';
import { doctorsAPI } from '@/lib/api';
import { toast } from 'react-toastify';

interface DoctorFormProps {
    doctor?: Doctor | null;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const specializationOptions = [
    { value: 'Nội tổng quát', label: 'Nội tổng quát' },
    { value: 'Ngoại tổng quát', label: 'Ngoại tổng quát' },
    { value: 'Sản phụ khoa', label: 'Sản phụ khoa' },
    { value: 'Nhi khoa', label: 'Nhi khoa' },
    { value: 'Tim mạch', label: 'Tim mạch' },
    { value: 'Thần kinh', label: 'Thần kinh' },
    { value: 'Tiêu hóa', label: 'Tiêu hóa' },
    { value: 'Da liễu', label: 'Da liễu' },
    { value: 'Xương khớp', label: 'Xương khớp' },
    { value: 'Mắt', label: 'Mắt' },
    { value: 'Tai mũi họng', label: 'Tai mũi họng' },
    { value: 'Răng hàm mặt', label: 'Răng hàm mặt' },
];

const statusOptions = [
    { value: 'active', label: 'Đang làm việc' },
    { value: 'on_leave', label: 'Nghỉ phép' },
    { value: 'inactive', label: 'Ngừng làm' },
];

export default function DoctorForm({ doctor, isOpen, onClose, onSuccess }: DoctorFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string>(doctor?.avatar || '');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>(doctor?.image || '');

    const { data: departmentsData } = useQuery({
        queryKey: ['departments-for-select'],
        queryFn: () => departmentsAPI.getAll({ limit: 100 }),
    });

    const departments = departmentsData?.data || [];

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<Partial<Doctor>>({
        defaultValues: doctor || {
            status: 'active',
        },
    });

    useEffect(() => {
        if (doctor) {
            reset(doctor);
            setAvatarPreview(doctor.avatar || '');
            setImagePreview(doctor.image || '');
        } else {
            reset({
                status: 'active',
            });
            setAvatarPreview('');
            setImagePreview('');
        }
        setAvatarFile(null);
        setImageFile(null);
    }, [doctor, reset, isOpen]);

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setAvatarFile(file);
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setAvatarPreview(reader.result as string);
            reader.readAsDataURL(file);
        } else {
            setAvatarPreview(doctor?.avatar || '');
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setImageFile(file);
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result as string);
            reader.readAsDataURL(file);
        } else {
            setImagePreview(doctor?.image || '');
        }
    };

    const handleFormSubmit = async (data: Partial<Doctor>) => {
        setIsLoading(true);
        try {
            const formData = new FormData();

            // Thêm các trường dữ liệu vào formData
            Object.entries(data).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== '') {
                    if (key === 'departmentId' && value === '') return;
                    formData.append(key, value.toString());
                }
            });

            // Thêm file avatar nếu có
            if (avatarFile) {
                formData.append('avatar', avatarFile);
            }

            // Thêm file image nếu có
            if (imageFile) {
                formData.append('image', imageFile);
            }

            if (doctor) {
                await doctorsAPI.update(doctor.id, formData);
                toast.success('Cập nhật bác sĩ thành công!');
            } else {
                await doctorsAPI.create(formData);
                toast.success('Thêm bác sĩ mới thành công!');
            }

            onSuccess();
            onClose();
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || 'Có lỗi xảy ra khi lưu bác sĩ';
            toast.error(errorMessage);
            console.error('Error submitting form:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={doctor ? 'Chỉnh sửa bác sĩ' : 'Thêm bác sĩ mới'}
            size="lg"
        >
            <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
                {/* Phần upload ảnh */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                        <label className="form-label font-semibold">Hình ảnh bác sĩ</label>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="form-label">Avatar (ảnh đại diện nhỏ)</label>
                                <div className="flex items-center space-x-4 mb-3">
                                    {avatarPreview ? (
                                        <img
                                            src={avatarPreview}
                                            alt="Avatar preview"
                                            className="w-20 h-20 object-cover rounded-full border-2 border-gray-300"
                                        />
                                    ) : (
                                        <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center">
                                            <span className="text-2xl">👨‍⚕️</span>
                                        </div>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleAvatarChange}
                                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                />
                                <p className="text-xs text-gray-500 mt-1">Kích thước đề xuất: 200x200px</p>
                            </div>

                            <div>
                                <label className="form-label">Phòng số</label>
                                <Input
                                    {...register('roomNumber')}
                                    placeholder="VD: P301, P102, ..."
                                />
                                <p className="text-xs text-gray-500 mt-1">Số phòng làm việc của bác sĩ</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Thông tin cơ bản */}
                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="form-label">Họ và tên *</label>
                        <Input
                            {...register('fullName', { required: 'Họ tên là bắt buộc' })}
                            placeholder="Nhập họ và tên"
                        />
                        {errors.fullName && (
                            <p className="form-error">{errors.fullName.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="form-label">Chuyên khoa *</label>
                        <select
                            {...register('specialization', { required: 'Chuyên khoa là bắt buộc' })}
                            className="form-input"
                        >
                            <option value="">Chọn chuyên khoa</option>
                            {departments.map((option: any) => (
                                <option key={option.id} value={option.name}>
                                    {option.name}
                                </option>
                            ))}
                        </select>
                        {errors.specialization && (
                            <p className="form-error">{errors.specialization.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="form-label">Khoa phòng</label>
                        <select
                            {...register('departmentId')}
                            className="form-input"
                        >
                            <option value="">Chọn khoa phòng</option>
                            {departments.map((dept: any) => (
                                <option key={dept.id} value={dept.id}>
                                    {dept.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* THÊM DÒNG NÀY - PHÒNG SỐ */}
                <div className="grid grid-cols-3 gap-4">


                    <div>
                        <label className="form-label">Số năm kinh nghiệm</label>
                        <Input
                            type="number"
                            {...register('experience')}
                            placeholder="Nhập số năm kinh nghiệm"
                            min="0"
                        />
                    </div>

                    <div>
                        <label className="form-label">Số điện thoại</label>
                        <Input
                            {...register('phoneNumber')}
                            placeholder="Nhập số điện thoại"
                        />
                    </div>
                    <div>
                        <label className="form-label">Email</label>
                        <Input
                            type="email"
                            {...register('email')}
                            placeholder="Nhập email"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-4">


                    <div>
                        <label className="form-label">Bằng cấp/Chứng chỉ</label>
                        <Input
                            {...register('qualification')}
                            placeholder="Nhập bằng cấp, chứng chỉ"
                        />
                    </div>

                    <div>
                        <label className="form-label">Phí tư vấn (VND)</label>
                        <Input
                            type="number"
                            {...register('consultationFee')}
                            placeholder="Nhập phí tư vấn"
                            min="0"
                        />
                    </div>
                    <div>
                        <label className="form-label">Trạng thái</label>
                        <select
                            {...register('status')}
                            className="form-input"
                        >
                            {statusOptions.map(option => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">


                    <div>
                        <label className="form-label">Mô tả</label>
                        <textarea
                            {...register('description')}
                            rows={3}
                            className="form-input"
                            placeholder="Mô tả về bác sĩ, chuyên môn, kinh nghiệm..."
                        />
                    </div>
                    <div className="flex justify-end space-x-3 pt-6 border-t">
                        <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                            Hủy
                        </Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? 'Đang lưu...' : doctor ? 'Cập nhật' : 'Thêm mới'}
                        </Button>
                    </div>
                </div>


            </form>
        </Modal>
    );
}