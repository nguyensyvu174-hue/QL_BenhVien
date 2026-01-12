'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { patientsAPI } from '@/lib/api';
// ← ĐÃ CÓ IMPORT NÀY
import PatientForm from '@/components/patients/patient-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Download, Filter } from 'lucide-react';
import { toast } from 'react-toastify';
import PatientsTable from '@/components/patients/patients-table';

export default function PatientsPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingPatient, setEditingPatient] = useState<any>(null);
    const [filters, setFilters] = useState({
        status: '',
        gender: '',
    });
    const queryClient = useQueryClient();

    const { data: patientsData, isLoading } = useQuery({
        queryKey: ['patients', searchTerm, filters],
        queryFn: () => patientsAPI.getAll({
            search: searchTerm,
            status: filters.status,
            gender: filters.gender,
        }),
    });

    const createMutation = useMutation({
        mutationFn: patientsAPI.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['patients'] });
            toast.success('Thêm bệnh nhân thành công');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Lỗi khi thêm bệnh nhân');
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: any }) =>
            patientsAPI.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['patients'] });
            toast.success('Cập nhật bệnh nhân thành công');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Lỗi khi cập nhật bệnh nhân');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: patientsAPI.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['patients'] });
            toast.success('Xóa bệnh nhân thành công');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Lỗi khi xóa bệnh nhân');
        },
    });

    const handleCreate = () => {
        setEditingPatient(null);
        setIsFormOpen(true);
    };

    const handleEdit = (patient: any) => {
        setEditingPatient(patient);
        setIsFormOpen(true);
    };

    const handleView = (patient: any) => {
        // TODO: Implement view patient details
        console.log('View patient:', patient);
    };

    const handleDelete = async (id: string) => {
        if (confirm('Bạn có chắc muốn xóa bệnh nhân này?')) {
            await deleteMutation.mutateAsync(id);
        }
    };

    const handleFormSubmit = async (data: any) => {
        if (editingPatient) {
            await updateMutation.mutateAsync({ id: editingPatient.id, data });
        } else {
            await createMutation.mutateAsync(data);
        }
    };

    const handleFilterChange = (key: string, value: string) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const clearFilters = () => {
        setFilters({ status: '', gender: '' });
        setSearchTerm('');
    };

    const patients = patientsData?.patients || patientsData?.rows || [];
    const totalCount = patientsData?.totalPatients || patientsData?.count || 0;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Quản lý Bệnh nhân</h1>
                    <p className="text-gray-600 mt-1">
                        Tổng cộng {totalCount} bệnh nhân
                    </p>
                </div>
                <div className="flex space-x-3">
                    <Button variant="outline">
                        <Download className="w-4 h-4 mr-2" />
                        Xuất Excel
                    </Button>
                    <Button onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-2" />
                        Thêm Bệnh nhân
                    </Button>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow">
                {/* Search and Filter Bar */}
                <div className="p-6 border-b">
                    <div className="flex flex-col lg:flex-row gap-4">
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    placeholder="Tìm kiếm theo tên, số điện thoại, email..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>

                        <div className="flex space-x-3">
                            <select
                                value={filters.status}
                                onChange={(e) => handleFilterChange('status', e.target.value)}
                                className="border rounded-md px-3 py-2 text-sm"
                            >
                                <option value="">Tất cả trạng thái</option>
                                <option value="active">Hoạt động</option>
                                <option value="inactive">Ngừng hoạt động</option>
                            </select>

                            <select
                                value={filters.gender}
                                onChange={(e) => handleFilterChange('gender', e.target.value)}
                                className="border rounded-md px-3 py-2 text-sm"
                            >
                                <option value="">Tất cả giới tính</option>
                                <option value="male">Nam</option>
                                <option value="female">Nữ</option>
                                <option value="other">Khác</option>
                            </select>

                            <Button
                                variant="outline"
                                onClick={clearFilters}
                                className="flex items-center"
                            >
                                <Filter className="w-4 h-4 mr-2" />
                                Xóa bộ lọc
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Patients Table */}
                <div className="p-6">
                    <PatientsTable
                        patients={patients}
                        loading={isLoading}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        onView={handleView}
                    />
                </div>
            </div>

            {/* Patient Form Modal */}
            <PatientForm
                patient={editingPatient}
                isOpen={isFormOpen}
                onClose={() => {
                    setIsFormOpen(false);
                    setEditingPatient(null);
                }}
                onSubmit={handleFormSubmit}
            />
        </div>
    );
}