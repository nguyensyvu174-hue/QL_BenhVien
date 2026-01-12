'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { doctorsAPI, departmentsAPI, reviewsAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Filter, Edit, Trash2, Eye, Mail, Phone, ChevronLeft, ChevronRight, Building, Star, Calendar, User } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'react-toastify';
import DoctorForm from '@/components/doctors/doctor-form';
import { formatDate } from '@/lib/utils';

export default function DoctorsPage() {
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingDoctor, setEditingDoctor] = useState<any>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
    const [isReviewsOpen, setIsReviewsOpen] = useState(false);
    const [reviewsPage, setReviewsPage] = useState(1);

    const queryClient = useQueryClient();

    // Query để lấy reviews của bác sĩ với phân trang
    const { data: reviewsData, isLoading: reviewsLoading } = useQuery({
        queryKey: ['reviews', selectedDoctor?.id, reviewsPage],
        queryFn: () => reviewsAPI.getDoctorReviews(selectedDoctor?.id, {
            page: reviewsPage,

            limit: 2
        }),
        enabled: !!selectedDoctor && isReviewsOpen,
    });

    // Sửa query để sử dụng phân trang
    const { data: doctorsData, isLoading } = useQuery({
        queryKey: ['doctors', searchTerm, selectedDepartment, currentPage],
        queryFn: () => doctorsAPI.getAll({
            search: searchTerm,
            departmentId: selectedDepartment,
            page: currentPage,
            limit: 6
        }),
        enabled: user?.role === 'admin',
    });

    const { data: departmentsData } = useQuery({
        queryKey: ['departments'],
        queryFn: () => departmentsAPI.getAll({ limit: 100 }),
        enabled: user?.role === 'admin',
    });

    // Hàm xử lý mở modal reviews
    const handleViewReviews = (doctor: any) => {
        setSelectedDoctor(doctor);
        setIsReviewsOpen(true);
        setReviewsPage(1); // Reset về trang 1 khi mở modal mới
    };

    // Hàm render sao đánh giá
    const renderStars = (rating: number) => {
        return (
            <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={`w-4 h-4 ${star <= rating
                            ? 'text-yellow-400 fill-yellow-400'
                            : 'text-gray-300'
                            }`}
                    />
                ))}
                <span className="ml-2 text-sm font-medium text-gray-700">
                    {rating}
                </span>
            </div>
        );
    };

    // Hàm xử lý chuyển trang reviews
    const handleReviewsPageChange = (newPage: number) => {
        setReviewsPage(newPage);
    };

    // Tạo mảng các trang reviews để hiển thị
    const getReviewsPageNumbers = () => {
        const totalReviewsPages = reviewsData?.data?.pagination?.totalPages || 1;
        const pages = [];
        const maxVisiblePages = 5;

        let startPage = Math.max(1, reviewsPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalReviewsPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }

        return pages;
    };

    const deleteMutation = useMutation({
        mutationFn: doctorsAPI.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['doctors'], exact: false });
            toast.success('Xóa bác sĩ thành công');

            // Reset về trang 1 nếu xóa hết bác sĩ trên trang hiện tại
            if (doctorsData && doctorsData.doctors.length === 1 && currentPage > 1) {
                setCurrentPage(currentPage - 1);
            }
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Lỗi khi xóa bác sĩ');
        },
    });

    // Hàm xử lý lỗi ảnh
    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
        const target = e.target as HTMLImageElement;
        target.style.display = 'none';
        const parent = target.parentElement;
        if (parent) {
            const fallback = parent.querySelector('.image-fallback') as HTMLElement;
            if (fallback) {
                fallback.style.display = 'flex';
            }
        }
    };

    // Hàm kiểm tra và sửa URL ảnh
    const getImageUrl = (url: string) => {
        if (!url) return null;

        if (url.includes('localhost:3000')) {
            const pathPart = url.split('localhost:3000')[1];
            const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';
            return `${baseUrl}${pathPart}`;
        }

        if (url.startsWith('http')) {
            return url;
        }

        if (url.startsWith('/uploads')) {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';
            return `${baseUrl}${url}`;
        }

        const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';
        return `${baseUrl}/uploads/${url}`;
    };

    // Hàm xử lý chuyển trang doctors
    const handlePageChange = (newPage: number) => {
        setCurrentPage(newPage);
    };

    // Hàm xử lý tìm kiếm - reset về trang 1
    const handleSearch = (value: string) => {
        setSearchTerm(value);
        setCurrentPage(1);
    };

    // Hàm xử lý filter khoa - reset về trang 1
    const handleDepartmentChange = (value: string) => {
        setSelectedDepartment(value);
        setCurrentPage(1);
    };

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

    const doctors = doctorsData?.doctors || [];
    const departments = departmentsData?.data || departmentsData?.rows || [];
    const totalPages = doctorsData?.totalPages || 1;
    const totalDoctors = doctorsData?.totalDoctors || 0;

    const handleEdit = (doctor: any) => {
        setEditingDoctor(doctor);
        setIsFormOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (confirm('Bạn có chắc muốn xóa bác sĩ này?')) {
            await deleteMutation.mutateAsync(id);
        }
    };

    const getStatusBadge = (status: string) => {
        const statusConfig = {
            active: { class: 'bg-green-100 text-green-800', label: 'Đang làm việc' },
            on_leave: { class: 'bg-yellow-100 text-yellow-800', label: 'Nghỉ phép' },
            inactive: { class: 'bg-red-100 text-red-800', label: 'Ngừng làm' },
        };

        const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.inactive;
        return (
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.class}`}>
                {config.label}
            </span>
        );
    };

    // Tạo mảng các trang doctors để hiển thị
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

    // Biến cho reviews pagination
    const reviews = reviewsData?.data?.reviews || [];
    const totalReviewsPages = reviewsData?.data?.pagination?.totalPages || 1;
    const totalReviews = reviewsData?.data?.pagination?.totalReviews || 0;
    const currentReviewsPage = reviewsData?.data?.pagination?.currentPage || 1;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Quản lý Bác sĩ</h1>
                    <p className="text-gray-600 mt-1">
                        Hiển thị {doctors.length} trên tổng số {totalDoctors} bác sĩ
                    </p>
                </div>
                <Button onClick={() => setIsFormOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Thêm Bác sĩ
                </Button>
            </div>

            {/* Search and Filter */}
            <div className="bg-white rounded-lg shadow p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <Input
                            placeholder="Tìm kiếm bác sĩ..."
                            value={searchTerm}
                            onChange={(e) => handleSearch(e.target.value)}
                            className="pl-10"
                        />
                    </div>

                    <select
                        value={selectedDepartment}
                        onChange={(e) => handleDepartmentChange(e.target.value)}
                        className="border rounded-md px-3 py-2 text-sm"
                    >
                        <option value="">Tất cả khoa</option>
                        {departments.map((dept: any) => (
                            <option key={dept.id} value={dept.id}>{dept.name}</option>
                        ))}
                    </select>

                    <Button variant="outline" className="flex items-center">
                        <Filter className="w-4 h-4 mr-2" />
                        Bộ lọc
                    </Button>
                </div>

                {/* Doctors Grid */}
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
                                <div className="h-48 bg-gray-300"></div>
                                <div className="p-4 space-y-3">
                                    <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                                    <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                                    <div className="h-4 bg-gray-300 rounded w-2/3"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : doctors.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="text-gray-400 text-6xl mb-4">👨‍⚕️</div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Không tìm thấy bác sĩ</h3>
                        <p className="text-gray-600 mb-4">Thử thay đổi điều kiện tìm kiếm hoặc thêm bác sĩ mới</p>
                        <Button onClick={() => setIsFormOpen(true)}>
                            <Plus className="w-4 h-4 mr-2" />
                            Thêm Bác sĩ
                        </Button>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {doctors.map((doctor: any) => {
                                const avatarUrl = getImageUrl(doctor.avatar);

                                return (
                                    <div key={doctor.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                                        <div className="relative bg-gray-100">
                                            {avatarUrl ? (
                                                <img
                                                    src={avatarUrl}
                                                    alt={doctor.fullName}
                                                    className="w-full h-full object-contain"
                                                    onError={handleImageError}
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                                                    <span className="text-4xl">👨‍⚕️</span>
                                                </div>
                                            )}
                                            <div className="absolute top-3 right-3">
                                                {getStatusBadge(doctor.status)}
                                            </div>
                                        </div>

                                        <div className="p-4">
                                            <h3 className="font-semibold text-lg text-gray-900 mb-1">
                                                {doctor.fullName}
                                            </h3>

                                            <p className="text-blue-600 font-medium mb-2">{doctor.specialization}</p>
                                            {/* Hiển thị rating */}
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center">
                                                    {renderStars(doctor.averageRating)}
                                                </div>
                                                <span className="text-sm text-gray-500">
                                                    ({doctor.totalReviews} đánh giá)
                                                </span>
                                            </div>
                                            {doctor.experience && (
                                                <p className="text-sm text-gray-600 mb-2">
                                                    {doctor.experience} năm kinh nghiệm
                                                </p>
                                            )}

                                            {doctor.qualification && (
                                                <p className="text-sm text-gray-600 mb-3">{doctor.qualification}</p>
                                            )}

                                            <div className="space-y-2 mb-4">
                                                {doctor.roomNumber && (
                                                    <div className="flex items-center text-sm text-gray-600">
                                                        <Building className="w-4 h-4 mr-2" />
                                                        Phòng: {doctor.roomNumber}
                                                    </div>
                                                )}
                                                {doctor.phoneNumber && (
                                                    <div className="flex items-center text-sm text-gray-600">
                                                        <Phone className="w-4 h-4 mr-2" />
                                                        {doctor.phoneNumber}
                                                    </div>
                                                )}

                                                {doctor.email && (
                                                    <div className="flex items-center text-sm text-gray-600">
                                                        <Mail className="w-4 h-4 mr-2" />
                                                        {doctor.email}
                                                    </div>
                                                )}

                                                {doctor.consultationFee && (
                                                    <div className="text-sm font-medium text-green-600">
                                                        Phí khám: {new Intl.NumberFormat('vi-VN').format(doctor.consultationFee)} VND
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex space-x-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="flex-1"
                                                    onClick={() => handleViewReviews(doctor)}
                                                >
                                                    <Eye className="w-4 h-4 mr-1" />
                                                    Xem đánh giá
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleEdit(doctor)}
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleDelete(doctor.id)}
                                                    className="text-red-600 hover:text-red-900 hover:bg-red-50"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Modal hiển thị reviews với phân trang */}
                        {isReviewsOpen && selectedDoctor && (
                            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                                <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
                                    <div className="flex justify-between items-center p-6 border-b">
                                        <div>
                                            <h2 className="text-xl font-bold text-gray-900">
                                                Đánh giá & Nhận xét - {selectedDoctor.fullName}
                                            </h2>
                                            <div className="flex items-center mt-2">
                                                {renderStars(selectedDoctor.averageRating)}
                                                <span className="ml-4 text-gray-600">
                                                    {totalReviews} đánh giá
                                                </span>
                                            </div>
                                        </div>
                                        <Button
                                            variant="outline"
                                            onClick={() => {
                                                setIsReviewsOpen(false);
                                                setSelectedDoctor(null);
                                                setReviewsPage(1);
                                            }}
                                        >
                                            ✕
                                        </Button>
                                    </div>

                                    <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
                                        {reviewsLoading ? (
                                            <div className="space-y-4">
                                                {[...Array(5)].map((_, i) => (
                                                    <div key={i} className="animate-pulse">
                                                        <div className="flex space-x-3">
                                                            <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
                                                            <div className="flex-1 space-y-2">
                                                                <div className="h-4 bg-gray-300 rounded w-1/4"></div>
                                                                <div className="h-4 bg-gray-300 rounded w-1/6"></div>
                                                                <div className="h-4 bg-gray-300 rounded w-full"></div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : reviews.length === 0 ? (
                                            <div className="text-center py-8">
                                                <div className="text-gray-400 text-6xl mb-4">💬</div>
                                                <h3 className="text-lg font-medium text-gray-900 mb-2">
                                                    Chưa có đánh giá nào
                                                </h3>
                                                <p className="text-gray-600">
                                                    Bác sĩ chưa có đánh giá nào từ bệnh nhân.
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="space-y-6">
                                                {reviews.map((review: any) => (
                                                    <div key={review.id} className="border-b pb-6 last:border-b-0">
                                                        <div className="flex justify-between items-start mb-3">
                                                            <div className="flex items-center space-x-3">
                                                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                                                    {review.Patient?.User?.avatar && !review.isAnonymous ? (
                                                                        <img
                                                                            src={getImageUrl(review.Patient.User.avatar) || ''}
                                                                            alt={review.Patient.fullName}
                                                                            className="w-10 h-10 rounded-full object-cover"
                                                                        />
                                                                    ) : (
                                                                        <User className="w-6 h-6 text-blue-600" />
                                                                    )}
                                                                </div>
                                                                <div>
                                                                    <h4 className="font-medium text-gray-900">
                                                                        {review.isAnonymous ? 'Ẩn danh' : review.Patient?.fullName}
                                                                    </h4>
                                                                    <div className="flex items-center space-x-2">
                                                                        {renderStars(review.rating)}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center text-gray-500 text-sm">
                                                                <Calendar className="w-4 h-4 mr-1" />
                                                                {formatDate(review.createdAt)}
                                                            </div>
                                                        </div>

                                                        {review.comment && (
                                                            <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">
                                                                {review.comment}
                                                            </p>
                                                        )}

                                                        {review.appointmentId && (
                                                            <div className="mt-2 text-sm text-gray-500">
                                                                Mã khám: {review.appointmentId}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Pagination cho reviews */}
                                    {totalReviewsPages > 1 && (
                                        <div className="border-t p-4 bg-gray-50">
                                            <div className="flex justify-between items-center">
                                                <div className="text-sm text-gray-600">
                                                    Hiển thị {reviews.length} trên {totalReviews} đánh giá
                                                </div>
                                                <div className="flex justify-center items-center space-x-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleReviewsPageChange(currentReviewsPage - 1)}
                                                        disabled={currentReviewsPage === 1}
                                                    >
                                                        <ChevronLeft className="w-4 h-4" />
                                                    </Button>

                                                    {getReviewsPageNumbers().map(page => (
                                                        <Button
                                                            key={page}
                                                            variant={currentReviewsPage === page ? "default" : "outline"}
                                                            size="sm"
                                                            onClick={() => handleReviewsPageChange(page)}
                                                        >
                                                            {page}
                                                        </Button>
                                                    ))}

                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleReviewsPageChange(currentReviewsPage + 1)}
                                                        disabled={currentReviewsPage === totalReviewsPages}
                                                    >
                                                        <ChevronRight className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Pagination cho doctors */}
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

            {/* Doctor Form Modal */}
            <DoctorForm
                doctor={editingDoctor}
                isOpen={isFormOpen}
                onClose={() => {
                    setIsFormOpen(false);
                    setEditingDoctor(null);
                }}
                onSuccess={() => {
                    setIsFormOpen(false);
                    setEditingDoctor(null);
                    queryClient.invalidateQueries({ queryKey: ['doctors'], exact: false });
                }}
            />
        </div>
    );
}