'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { departmentsAPI, doctorsAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Users, Phone, Edit, Trash2, Building, ChevronLeft, ChevronRight, Stethoscope } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'react-toastify';
import DepartmentForm from '@/components/departments/department-form';
import SymptomsManagement from '@/components/departments/symptoms-management';


export default function DepartmentsPage() {
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isSymptomsManagementOpen, setIsSymptomsManagementOpen] = useState(false);
    const [selectedDepartment, setSelectedDepartment] = useState<any>(null);
    const [editingDepartment, setEditingDepartment] = useState<any>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const queryClient = useQueryClient();

    // Sửa query để sử dụng phân trang
    const { data: departmentsData, isLoading } = useQuery({
        queryKey: ['departments', searchTerm, currentPage],
        queryFn: () => departmentsAPI.getAll({
            search: searchTerm,
            page: currentPage,
            limit: 6 // Sửa thành 6 khoa mỗi trang
        }),
        enabled: user?.role === 'admin',
    });

    const { data: doctorsData } = useQuery({
        queryKey: ['doctors'],
        queryFn: () => doctorsAPI.getAll({ limit: 100 }),
    });

    const deleteMutation = useMutation({
        mutationFn: departmentsAPI.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['departments'] });
            toast.success('Xóa khoa phòng thành công');

            // Reset về trang 1 nếu xóa hết khoa trên trang hiện tại
            if (departmentsData && departmentsData.data.length === 1 && currentPage > 1) {
                setCurrentPage(currentPage - 1);
            }
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Lỗi khi xóa khoa phòng');
        },
    });

    if (user?.role !== 'admin') {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-red-600">Truy cập bị từ chối</h1>
                    <p className="text-gray-600 mt-2">Chỉ Administrator mới có quyền truy cập trang này</p>
                </div>
            </div>
        );
    }

    const departments = departmentsData?.data || [];
    const doctors = doctorsData?.doctors || doctorsData?.rows || [];
    const totalPages = departmentsData?.totalPages || 1;
    const totalDepartments = departmentsData?.totalDepartments || 0;

    const handleCreate = () => {
        setEditingDepartment(null);
        setIsFormOpen(true);
    };

    const handleEdit = (department: any) => {
        setEditingDepartment(department);
        setIsFormOpen(true);
    };

    const handleManageSymptoms = (department: any) => {
        setSelectedDepartment(department);
        setIsSymptomsManagementOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (confirm('Bạn có chắc muốn xóa khoa phòng này?')) {
            await deleteMutation.mutateAsync(id);
        }
    };

    // Hàm xử lý chuyển trang
    const handlePageChange = (newPage: number) => {
        setCurrentPage(newPage);
    };

    // Hàm xử lý tìm kiếm - reset về trang 1
    const handleSearch = (value: string) => {
        setSearchTerm(value);
        setCurrentPage(1);
    };

    const getDoctorsCount = (departmentId: string) => {
        return doctors.filter((doctor: any) => doctor.departmentId === departmentId).length;
    };

    const getHeadDoctor = (headDoctorId: string) => {
        const headDoctor = doctors.find((doctor: any) => doctor.id === headDoctorId);
        return headDoctor?.fullName || 'Chưa có trưởng khoa';
    };

    // Tạo mảng các trang để hiển thị
    const getPageNumbers = () => {
        const pages = [];
        const maxVisiblePages = 5;

        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }

        return pages;
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Quản lý Khoa phòng</h1>
                    <p className="text-gray-600 mt-1">
                        Hiển thị {departments.length} trên tổng số {totalDepartments} khoa phòng
                    </p>
                </div>
                <Button onClick={handleCreate}>
                    <Plus className="w-4 h-4 mr-2" />
                    Thêm Khoa
                </Button>
            </div>

            {/* Search */}
            <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-6">
                    <div className="relative w-80">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <Input
                            placeholder="Tìm kiếm khoa phòng..."
                            value={searchTerm}
                            onChange={(e) => handleSearch(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                </div>

                {/* Departments Grid */}
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
                                <div className="w-12 h-12 bg-gray-300 rounded-full mb-4"></div>
                                <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                                <div className="h-4 bg-gray-300 rounded w-full mb-4"></div>
                                <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                            </div>
                        ))}
                    </div>
                ) : departments.length === 0 ? (
                    <div className="text-center py-12">
                        <Building className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            {searchTerm ? 'Không tìm thấy khoa phòng' : 'Chưa có khoa phòng nào'}
                        </h3>
                        <p className="text-gray-600 mb-4">
                            {searchTerm
                                ? 'Thử thay đổi điều kiện tìm kiếm hoặc thêm khoa phòng mới'
                                : 'Thêm khoa phòng đầu tiên để bắt đầu quản lý'
                            }
                        </p>
                        <Button onClick={handleCreate}>
                            <Plus className="w-4 h-4 mr-2" />
                            Thêm Khoa phòng
                        </Button>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {departments.map((department: any) => (
                                <div key={department.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                                    <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-4">
                                        <Building className="w-6 h-6 text-blue-600" />
                                    </div>

                                    <h3 className="font-semibold text-xl text-gray-900 mb-2">
                                        {department.name}
                                    </h3>

                                    {department.description && (
                                        <p className="text-gray-600 mb-4 line-clamp-2">
                                            {department.description}
                                        </p>
                                    )}

                                    <div className="space-y-2 mb-4">
                                        <div className="flex items-center text-sm text-gray-600">
                                            <Users className="w-4 h-4 mr-2" />
                                            {getDoctorsCount(department.id)} bác sĩ
                                        </div>

                                        {department.contactNumber && (
                                            <div className="flex items-center text-sm text-gray-600">
                                                <Phone className="w-4 h-4 mr-2" />
                                                {department.contactNumber}
                                            </div>
                                        )}

                                        {department.headDoctorId && (
                                            <div className="text-sm text-gray-600">
                                                Trưởng khoa: {getHeadDoctor(department.headDoctorId)}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex justify-between items-center">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${department.status === 'active'
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-red-100 text-red-800'
                                            }`}>
                                            {department.status === 'active' ? 'Hoạt động' : 'Ngừng hoạt động'}
                                        </span>

                                        <div className="flex space-x-2">
                                            {/* Nút Quản lý triệu chứng */}
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleManageSymptoms(department)}
                                                title="Quản lý triệu chứng"
                                                className="text-blue-600 hover:text-blue-900 hover:bg-blue-50"
                                            >
                                                <Stethoscope className="w-4 h-4" />
                                            </Button>

                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleEdit(department)}
                                                title="Chỉnh sửa khoa"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleDelete(department.id)}
                                                className="text-red-600 hover:text-red-900 hover:bg-red-50"
                                                title="Xóa khoa"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex justify-center items-center space-x-2 mt-8">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 1}
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </Button>

                                {getPageNumbers().map(page => (
                                    <Button
                                        key={page}
                                        variant={currentPage === page ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => handlePageChange(page)}
                                    >
                                        {page}
                                    </Button>
                                ))}

                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </Button>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Department Form Modal */}
            <DepartmentForm
                department={editingDepartment}
                isOpen={isFormOpen}
                onClose={() => {
                    setIsFormOpen(false);
                    setEditingDepartment(null);
                }}
                onSuccess={() => {
                    setIsFormOpen(false);
                    setEditingDepartment(null);
                    queryClient.invalidateQueries({ queryKey: ['departments'] });
                    // Reset về trang 1 sau khi thêm mới
                    setCurrentPage(1);
                }}
                doctors={doctors}
            />

            {/* Symptoms Management Modal */}
            <SymptomsManagement
                department={selectedDepartment}
                isOpen={isSymptomsManagementOpen}
                onClose={() => {
                    setIsSymptomsManagementOpen(false);
                    setSelectedDepartment(null);
                }}
                onSuccess={() => {
                    queryClient.invalidateQueries({ queryKey: ['departments'] });
                }}
            />
        </div>
    );
}