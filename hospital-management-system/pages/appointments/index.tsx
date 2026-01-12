'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentsAPI, patientsAPI, doctorsAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Filter, Calendar, Clock, User, Stethoscope, MoreVertical, Building, CircleDollarSign } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'react-toastify';

import { formatDate, formatDateTime } from '@/lib/utils';
import AppointmentForm from '@/components/appointments/appointment-form';
import { Appointment } from '@/types';
import { useEffect, useCallback } from 'react';

export default function AppointmentsPage() {
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingAppointment, setEditingAppointment] = useState<any>(null);
    const [view, setView] = useState<'list' | 'calendar'>('list');
    const queryClient = useQueryClient();

    // Lấy doctorId từ user nếu role là doctor
    const currentDoctorId = user?.role === 'doctor' ? user?.profileId : undefined;

    const { data: appointmentsData, isLoading } = useQuery({
        queryKey: ['appointments', searchTerm, selectedDate, selectedStatus, currentDoctorId],
        queryFn: () => appointmentsAPI.getAll({
            search: searchTerm,
            date: selectedDate,
            status: selectedStatus,
            // Chỉ truyền doctorId nếu user là doctor
            doctorId: currentDoctorId
        }),
        enabled: ['admin', 'doctor', 'nurse', 'receptionist'].includes(user?.role || ''),
    });

    // Chỉ lấy danh sách doctors và patients cho admin
    const { data: doctorsData } = useQuery({
        queryKey: ['doctors'],
        queryFn: () => doctorsAPI.getAll({ limit: 100 }),
        enabled: user?.role === 'admin', // Chỉ admin có thể tạo/sửa lịch hẹn
    });

    const { data: patientsData } = useQuery({
        queryKey: ['patients'],
        queryFn: () => patientsAPI.getAll({ limit: 100 }),
        enabled: user?.role === 'admin', // Chỉ admin có thể tạo/sửa lịch hẹn
    });

    // Hàm kiểm tra và hủy lịch hẹn quá hạn - CHỈ ADMIN
    const checkAndCancelExpiredAppointments = useCallback(async () => {
        // Chỉ admin mới được tự động hủy lịch hẹn
        if (user?.role !== 'admin') return;

        try {
            const now = new Date();
            const today = now.toISOString().split('T')[0];
            const currentTime = now.toTimeString().split(' ')[0].substring(0, 5);

            const getExpiryTime = (appointmentTime: any) => {
                const [hours, minutes] = appointmentTime.split(':').map(Number);
                const appointmentDate = new Date();
                appointmentDate.setHours(hours, minutes + 15, 0, 0);
                return appointmentDate.toTimeString().split(' ')[0].substring(0, 5);
            };

            const appointments = appointmentsData?.data.appointments || appointmentsData?.rows || [];

            for (const appointment of appointments) {
                if ((appointment.status === 'scheduled') && !appointment.isCancelled) {
                    const appointmentDate = appointment.appointmentDate;
                    const appointmentTime = appointment.appointmentTime;
                    const expiryTime = getExpiryTime(appointmentTime);

                    if (appointmentDate < today ||
                        (appointmentDate === today && currentTime > expiryTime)) {
                        try {
                            await appointmentsAPI.cancel(appointment.id);
                            toast.success(`Đã tự động hủy lịch hẹn quá hạn #${appointment.id}`);
                        } catch (error) {
                            console.error(`Lỗi khi hủy lịch hẹn ${appointment.id}:`, error);
                        }
                    }
                }
            }
        } catch (error) {
            console.error('Lỗi khi kiểm tra lịch hẹn quá hạn:', error);
        }
    }, [appointmentsData, user?.role]);

    useEffect(() => {
        checkAndCancelExpiredAppointments();
        const interval = setInterval(checkAndCancelExpiredAppointments, 5 * 60 * 1000);
        return () => clearInterval(interval);
    }, [checkAndCancelExpiredAppointments]);

    const cancelMutation = useMutation({
        mutationFn: ({ id, reason }: { id: string; reason: string }) =>
            appointmentsAPI.cancel(id, reason),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
            toast.success('Hủy lịch hẹn thành công');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Lỗi khi hủy lịch hẹn');
        },
    });

    // Kiểm tra quyền truy cập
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

    const appointments: Appointment[] = appointmentsData?.data.appointments || appointmentsData?.rows || [];
    const patients = patientsData?.patients || patientsData?.rows || [];
    const doctors = doctorsData?.doctors || doctorsData?.rows || [];

    const handleCreate = () => {
        setEditingAppointment(null);
        setIsFormOpen(true);
    };

    const handleEdit = (appointment: any) => {
        setEditingAppointment(appointment);
        setIsFormOpen(true);
    };

    const handleCancel = async (id: string) => {
        const reason = prompt('Lý do hủy lịch hẹn:');
        if (reason) {
            await cancelMutation.mutateAsync({ id, reason });
        }
    };

    const getStatusBadge = (status: string, paymentStatus: string) => {
        const paymentBadge = status === 'cancelled' ? (
            <span className="ml-2 bg-red-100 text-red-800 text-xs px-2 py-1 rounded">Đã hủy</span>
        ) : status === 'completed' ? (
            <span className="ml-2 bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">Đã hoàn thành</span>
        ) : status === 'confirmed' ? (
            <span className="ml-2 bg-green-100 text-green-800 text-xs px-2 py-1 rounded">Đã xác nhận</span>
        ) : status === 'scheduled' ? (
            <span className="ml-2 bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded">Đã lên lịch</span>
        ) : null;

        return (
            <div className="flex items-center">
                {paymentBadge}
            </div>
        );
    };

    const todayAppointments = appointments.filter((apt: Appointment) =>
        apt.appointmentDate === new Date().toISOString().split('T')[0]
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        {user?.role === 'doctor' ? 'Lịch hẹn của tôi' : 'Quản lý Lịch hẹn'}
                    </h1>
                    <p className="text-gray-600 mt-1">
                        Tổng cộng {appointments.length} lịch hẹn •
                        <span className="text-green-600 ml-1">Hôm nay: {todayAppointments.length}</span>
                        {user?.role === 'doctor' && (
                            <span className="text-blue-600 ml-2">• Chỉ hiển thị lịch hẹn của bạn</span>
                        )}
                    </p>
                </div>
                <div className="flex space-x-3">
                    <Button
                        variant={view === 'calendar' ? 'default' : 'outline'}
                        onClick={() => setView('calendar')}
                    >
                        <Calendar className="w-4 h-4 mr-2" />
                        Lịch
                    </Button>
                    <Button
                        variant={view === 'list' ? 'default' : 'outline'}
                        onClick={() => setView('list')}
                    >
                        Danh sách
                    </Button>
                    {/* CHỈ ADMIN mới có quyền tạo lịch hẹn */}
                    {user?.role === 'admin' && (
                        <Button onClick={handleCreate}>
                            <Plus className="w-4 h-4 mr-2" />
                            Đặt lịch
                        </Button>
                    )}
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg shadow-sm p-4">
                    <div className="text-2xl font-bold text-blue-600">{appointments.length}</div>
                    <div className="text-sm text-gray-600">Tổng lịch hẹn</div>
                </div>
                <div className="bg-white rounded-lg shadow-sm p-4">
                    <div className="text-2xl font-bold text-green-600">
                        {appointments.filter(a => a.status === 'confirmed').length}
                    </div>
                    <div className="text-sm text-gray-600">Đã xác nhận</div>
                </div>
                <div className="bg-white rounded-lg shadow-sm p-4">
                    <div className="text-2xl font-bold text-yellow-600">
                        {appointments.filter(a => a.status === 'scheduled').length}
                    </div>
                    <div className="text-sm text-gray-600">Chờ xác nhận</div>
                </div>
                <div className="bg-white rounded-lg shadow-sm p-4">
                    <div className="text-2xl font-bold text-red-600">
                        {appointments.filter(a => a.status === 'cancelled').length}
                    </div>
                    <div className="text-sm text-gray-600">Đã hủy</div>
                </div>
            </div>

            {/* Search and Filter */}
            <div className="bg-white rounded-lg shadow p-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <Input
                            placeholder="Tìm kiếm theo tên bệnh nhân, bác sĩ..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>

                    <Input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                    />

                    <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="border rounded-md px-3 py-2 text-sm"
                    >
                        <option value="">Tất cả trạng thái</option>
                        <option value="scheduled">Đã lên lịch</option>
                        <option value="confirmed">Đã xác nhận</option>
                        <option value="completed">Đã hoàn thành</option>
                        <option value="cancelled">Đã hủy</option>
                    </select>

                    <Button variant="outline" onClick={() => {
                        setSearchTerm('');
                        setSelectedDate('');
                        setSelectedStatus('');
                    }}>
                        Xóa bộ lọc
                    </Button>
                </div>

                {/* Appointments List */}
                {view === 'list' ? (
                    <div className="space-y-4">
                        {isLoading ? (
                            [...Array(5)].map((_, i) => (
                                <div key={i} className="appointment-card animate-pulse p-4">
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-2 flex-1">
                                            <div className="skeleton-text w-1/3"></div>
                                            <div className="skeleton-text w-1/2"></div>
                                        </div>
                                        <div className="skeleton-text w-20"></div>
                                    </div>
                                </div>
                            ))
                        ) : appointments.length === 0 ? (
                            <div className="text-center py-12">
                                <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">
                                    {user?.role === 'doctor' ? 'Chưa có lịch hẹn nào' : 'Chưa có lịch hẹn nào'}
                                </h3>
                                <p className="text-gray-600 mb-4">
                                    {user?.role === 'doctor'
                                        ? 'Bạn chưa có lịch hẹn nào được đặt'
                                        : 'Tạo lịch hẹn đầu tiên để bắt đầu quản lý'
                                    }
                                </p>
                                {user?.role === 'admin' && (
                                    <Button onClick={handleCreate}>
                                        <Plus className="w-4 h-4 mr-2" />
                                        Đặt lịch đầu tiên
                                    </Button>
                                )}
                            </div>
                        ) : (
                            appointments.map((appointment: any) => (
                                <div key={appointment.id} className="appointment-card p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="font-semibold text-lg text-gray-900 mb-2">
                                                {appointment?.Patient?.fullName || 'Bệnh nhân'}
                                            </h3>
                                            <div className="flex items-center text-sm text-gray-600 mb-1">
                                                <Stethoscope className="w-4 h-4 mr-2" />
                                                {appointment.Doctor?.fullName || 'Bác sĩ'}
                                            </div>
                                            <div className="flex items-center text-sm text-gray-600">
                                                <Building className="w-4 h-4 mr-2" />
                                                Khoa: {appointment.Department?.name}
                                            </div>
                                            <div className="flex items-center text-sm text-gray-600">
                                                <Building className="w-4 h-4 mr-2" />
                                                Phòng: {appointment.Doctor?.roomNumber}
                                            </div>

                                            <div className="flex items-center text-sm text-gray-600">
                                                <Clock className="w-4 h-4 mr-2" />
                                                {formatDate(appointment.appointmentDate)} • {appointment.appointmentTime}
                                            </div>
                                            <div className="flex items-center text-sm text-gray-600">
                                                <CircleDollarSign className="w-4 h-4 mr-2" />
                                                {new Intl.NumberFormat('vi-VN').format(appointment.Doctor.consultationFee)} VND
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            {getStatusBadge(appointment.status, appointment.paymentStatus)}
                                            <div className="text-sm text-gray-500 mt-2">
                                                {formatDateTime(appointment.createdAt)}
                                            </div>
                                        </div>
                                    </div>

                                    {appointment.reason && (
                                        <p className="text-sm text-gray-700 mb-4">
                                            <span className="font-medium">Lý do:</span> {appointment.reason}
                                        </p>
                                    )}

                                    <div className="flex justify-between items-center">
                                        <div className="text-sm text-gray-600">
                                            Mã hẹn: <span className="font-mono">#{appointment.id}</span>
                                        </div>
                                        <div className="flex space-x-2">
                                            <Button variant="outline" size="sm">
                                                Chi tiết
                                            </Button>
                                            {/* CHỈ ADMIN mới có quyền sửa và hủy lịch hẹn */}
                                            {appointment.status === 'scheduled' && user?.role === 'admin' && (
                                                <>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleEdit(appointment)}
                                                    >
                                                        Sửa
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleCancel(appointment.id)}
                                                        className="text-red-600 hover:text-red-900"
                                                    >
                                                        Hủy
                                                    </Button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                ) : (
                    /* Calendar View */
                    <div className="text-center py-12">
                        <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Chế độ xem lịch</h3>
                        <p className="text-gray-600">Tính năng xem lịch đang được phát triển</p>
                    </div>
                )}
            </div>

            {/* Appointment Form Modal - CHỈ CHO ADMIN */}
            {user?.role === 'admin' && (
                <AppointmentForm
                    appointment={editingAppointment}
                    isOpen={isFormOpen}
                    onClose={() => {
                        setIsFormOpen(false);
                        setEditingAppointment(null);
                    }}
                    onSuccess={() => {
                        setIsFormOpen(false);
                        setEditingAppointment(null);
                        queryClient.invalidateQueries({ queryKey: ['appointments'] });
                    }}
                    patients={patients}
                    doctors={doctors}
                // currentUser={user}
                />
            )}
        </div>
    );
}