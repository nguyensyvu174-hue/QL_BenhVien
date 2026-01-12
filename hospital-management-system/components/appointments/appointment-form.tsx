'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { paymentsAPI, appointmentsAPI, doctorsAPI } from '@/lib/api';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Appointment, Patient, Doctor } from '@/types';
import { toast } from 'react-toastify';
import PaymentModal from '@/components/payments/payment-modal';

interface AppointmentFormProps {
    appointment?: Appointment | null;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    patients?: Patient[];
    doctors?: Doctor[];
}

// Phí đặt lịch cố định
const APPOINTMENT_FEE = 50000; // 50,000 VNĐ

export default function AppointmentForm({
    appointment,
    isOpen,
    onClose,
    onSuccess,
    patients = [],
    doctors = []
}: AppointmentFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [selectedDoctor, setSelectedDoctor] = useState('');
    const [selectedDate, setSelectedDate] = useState('');
    const [availableSlots, setAvailableSlots] = useState<string[]>([]);
    const [currentDepartmentId, setCurrentDepartmentId] = useState('');
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [pendingPayment, setPendingPayment] = useState<any>(null);
    const [currentAppointmentTime, setCurrentAppointmentTime] = useState(''); // Thêm state để lưu giờ hẹn hiện tại

    const { data: slotsData } = useQuery({
        queryKey: ['available-slots', selectedDoctor, selectedDate],
        queryFn: () => doctorsAPI.getAvailableSlots(selectedDoctor, selectedDate),
        enabled: !!selectedDoctor && !!selectedDate,
    });

    const initiatePaymentMutation = useMutation({
        mutationFn: (data: any) => paymentsAPI.initiate(data),
        onSuccess: (response) => {
            setPendingPayment(response.payment);
            setShowPaymentModal(true);
            setIsLoading(false);
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Lỗi khi tạo yêu cầu thanh toán');
            setIsLoading(false);
        },
    });

    const {
        register,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: { errors },
    } = useForm<Partial<Appointment>>({
        defaultValues: {
            status: 'scheduled',
            paymentStatus: 'pending',
            amount: APPOINTMENT_FEE,
            appointmentDate: new Date().toISOString().split('T')[0],
            doctorId: '',
            departmentId: '',
            appointmentTime: ''
        },
    });

    // Reset form khi modal mở/đóng hoặc khi appointment thay đổi
    useEffect(() => {
        if (isOpen) {
            if (appointment) {
                // Chỉnh sửa lịch hẹn hiện có
                const doctorId = appointment.doctorId || appointment.doctor?.id || '';
                const departmentId = appointment.departmentId || appointment?.doctor?.departmentId || '';
                const appointmentDate = appointment.appointmentDate;
                const appointmentTime = appointment.appointmentTime;



                // Reset form với dữ liệu appointment
                reset({
                    ...appointment,
                    doctorId: doctorId,
                    departmentId: departmentId,
                    appointmentDate: appointmentDate,
                    appointmentTime: appointmentTime
                });

                // Cập nhật state
                setSelectedDoctor(doctorId);
                setSelectedDate(appointmentDate);
                setCurrentDepartmentId(departmentId);
                setCurrentAppointmentTime(appointmentTime); // Lưu giờ hẹn hiện tại

                // Set giá trị cho các trường
                setValue('appointmentTime', appointmentTime);
                setValue('appointmentDate', appointmentDate);
                setValue('doctorId', doctorId);
                setValue('departmentId', departmentId);

            } else {
                // Tạo lịch hẹn mới
                const doctorWithDept = doctors.find(d => d.departmentId && d.departmentId !== '');
                const defaultDoctor = doctorWithDept || (doctors.length > 0 ? doctors[0] : null);
                const defaultDoctorId = defaultDoctor?.id || '';
                const defaultDepartmentId = defaultDoctor?.departmentId || '';
                const today = new Date().toISOString().split('T')[0];

                reset({
                    status: 'scheduled',
                    paymentStatus: 'pending',
                    amount: APPOINTMENT_FEE,
                    appointmentDate: today,
                    doctorId: defaultDoctorId,
                    departmentId: defaultDepartmentId,
                    appointmentTime: ''
                });

                setSelectedDoctor(defaultDoctorId);
                setCurrentDepartmentId(defaultDepartmentId);
                setSelectedDate(today);
                setCurrentAppointmentTime(''); // Reset giờ hẹn khi tạo mới

                if (defaultDoctorId && defaultDepartmentId) {
                    setValue('departmentId', defaultDepartmentId);
                    setValue('doctorId', defaultDoctorId);
                }
            }
        } else {
            // Reset state khi đóng modal
            setSelectedDoctor('');
            setSelectedDate('');
            setAvailableSlots([]);
            setCurrentDepartmentId('');
            setShowPaymentModal(false);
            setPendingPayment(null);
            setCurrentAppointmentTime('');
        }
    }, [isOpen, appointment, reset, doctors, setValue]);

    // Xử lý available slots - QUAN TRỌNG: Đảm bảo giờ hẹn hiện tại luôn có trong danh sách
    useEffect(() => {
        if (slotsData) {
            let finalSlots = slotsData.availableSlots || [];

            // Khi chỉnh sửa, đảm bảo giờ hẹn hiện tại có trong danh sách available
            if (appointment && currentAppointmentTime) {
                if (!finalSlots.includes(currentAppointmentTime)) {
                    // Thêm giờ hẹn hiện tại vào đầu danh sách
                    finalSlots = [currentAppointmentTime, ...finalSlots];
                }
            }

            setAvailableSlots(finalSlots);

            // Khi slots thay đổi, đảm bảo giờ hẹn hiện tại được giữ nguyên
            if (appointment && currentAppointmentTime) {
                // Kiểm tra xem giá trị hiện tại trong form có khớp không
                const currentTimeValue = watch('appointmentTime');
                if (currentTimeValue !== currentAppointmentTime) {
                    setValue('appointmentTime', currentAppointmentTime);
                }
            }
        }
    }, [slotsData, appointment, currentAppointmentTime, setValue, watch]);

    const handleFormSubmit = async (data: Partial<Appointment>) => {
        setIsLoading(true);

        try {
            const selectedDoctorData = doctors.find(d => Number(d.id) === Number(selectedDoctor));
            const departmentIdToSubmit = selectedDoctorData?.departmentId || currentDepartmentId || '';

            // CHUẨN HÓA format thời gian: chuyển từ HH:mm:ss thành HH:mm
            const normalizeTimeFormat = (timeString: string) => {
                if (!timeString) return timeString;
                // Nếu có dạng HH:mm:ss thì cắt bỏ phần giây
                if (timeString.includes(':') && timeString.split(':').length === 3) {
                    return timeString.substring(0, 5); // Lấy 5 ký tự đầu (HH:mm)
                }
                return timeString;
            };

            const normalizedAppointmentTime = normalizeTimeFormat(data.appointmentTime || '');

            if (appointment) {
                // Chỉnh sửa - không yêu cầu thanh toán
                const updateData = {
                    ...data,
                    doctorId: selectedDoctor,
                    departmentId: departmentIdToSubmit,
                    // Chỉ cho phép sửa giờ hẹn và trạng thái
                    appointmentTime: normalizedAppointmentTime, // Sử dụng thời gian đã chuẩn hóa
                    status: data.status
                };

                console.log('Updating appointment with data:', updateData);

                await appointmentsAPI.update(appointment.id, updateData);
                toast.success('Cập nhật lịch hẹn thành công');
                onSuccess();
                onClose();
            } else {
                // Tạo mới - tạo payment session trước
                const paymentData = {
                    patientId: data.patientId,
                    doctorId: selectedDoctor,
                    departmentId: departmentIdToSubmit,
                    appointmentDate: data.appointmentDate,
                    appointmentTime: normalizedAppointmentTime, // Sử dụng thời gian đã chuẩn hóa
                    reason: data.reason,
                    notes: data.notes,
                    amount: APPOINTMENT_FEE,
                    paymentMethod: 'pending'
                };

                await initiatePaymentMutation.mutateAsync(paymentData);
            }
        } catch (error: any) {
            console.error('Error submitting appointment:', error);
            toast.error(error.response?.data?.message || 'Lỗi khi xử lý');
            setIsLoading(false);
        }
    };
    const handlePaymentSuccess = () => {
        toast.success('Thanh toán thành công! Lịch hẹn đã được xác nhận.');
        onSuccess();
        onClose();
        setShowPaymentModal(false);
        setPendingPayment(null);
    };

    const handlePaymentClose = async () => {
        if (pendingPayment) {
            try {
                await paymentsAPI.cancel(Number(pendingPayment.id));
                toast.info('Đã hủy yêu cầu đặt lịch');
            } catch (error) {
                console.error('Error cancelling payment:', error);
            }
        }
        setShowPaymentModal(false);
        setPendingPayment(null);
    };

    const handleDoctorChange = (doctorId: string) => {
        setSelectedDoctor(doctorId);
        setValue('doctorId', doctorId);

        const doctor = doctors.find(d => d.id === doctorId);
        if (doctor) {
            const departmentId = doctor.departmentId || '';
            setValue('departmentId', departmentId);
            setCurrentDepartmentId(departmentId);
        } else {
            setValue('departmentId', '');
            setCurrentDepartmentId('');
        }

        // Reset giờ hẹn khi đổi bác sĩ (chỉ với tạo mới)
        if (!appointment) {
            setValue('appointmentTime', '');
            setCurrentAppointmentTime('');
        }
    };

    const handleDateChange = (date: string) => {
        setSelectedDate(date);
        setValue('appointmentDate', date);

        // Reset giờ hẹn khi đổi ngày (chỉ với tạo mới)
        if (!appointment) {
            setValue('appointmentTime', '');
            setCurrentAppointmentTime('');
        }
    };

    return (
        <>
            <Modal
                isOpen={isOpen}
                onClose={onClose}
                title={appointment ? 'Chỉnh sửa lịch hẹn' : 'Đặt lịch hẹn mới'}
                size="lg"
            >
                <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
                    {/* Hiển thị phí đặt lịch */}
                    {!appointment && (
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <div className="flex justify-between items-center">
                                <span className="font-semibold">Phí đặt lịch:</span>
                                <span className="text-green-600 font-bold">
                                    {APPOINTMENT_FEE.toLocaleString()} VNĐ
                                </span>
                            </div>
                            <p className="text-sm text-blue-700 mt-1">
                                ※ Lịch hẹn sẽ được xác nhận sau khi thanh toán thành công
                            </p>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="form-label">Bệnh nhân *</label>
                            <Select
                                options={patients.map(patient => ({
                                    value: patient.id,
                                    label: patient.fullName
                                }))}
                                {...register('patientId', { required: 'Bệnh nhân là bắt buộc' })}
                                disabled={!!appointment} // Không cho sửa bệnh nhân khi chỉnh sửa
                            />
                            {errors.patientId && (
                                <p className="form-error">{errors.patientId.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="form-label">Bác sĩ *</label>
                            <Select
                                options={doctors.map(doctor => ({
                                    value: doctor.id,
                                    label: doctor.fullName
                                }))}
                                {...register('doctorId', { required: 'Bác sĩ là bắt buộc' })}
                                onChange={(e) => handleDoctorChange(e.target.value)}
                                value={selectedDoctor}
                                disabled={!!appointment} // Không cho sửa bác sĩ khi chỉnh sửa
                            />
                            {errors.doctorId && (
                                <p className="form-error">{errors.doctorId.message}</p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="form-label">Ngày hẹn *</label>
                            <Input
                                type="date"
                                min={new Date().toISOString().split('T')[0]}
                                {...register('appointmentDate', { required: 'Ngày hẹn là bắt buộc' })}
                                onChange={(e) => handleDateChange(e.target.value)}
                                disabled={!!appointment} // Không cho sửa ngày hẹn khi chỉnh sửa
                            />
                            {errors.appointmentDate && (
                                <p className="form-error">{errors.appointmentDate.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="form-label">Giờ hẹn *</label>
                            <Select
                                options={availableSlots.map(slot => ({
                                    value: slot,
                                    label: slot
                                }))}
                                {...register('appointmentTime', { required: 'Giờ hẹn là bắt buộc' })}
                                disabled={!selectedDoctor || !selectedDate}
                            />
                            {errors.appointmentTime && (
                                <p className="form-error">{errors.appointmentTime.message}</p>
                            )}
                            {selectedDoctor && selectedDate && availableSlots.length === 0 && (
                                <p className="text-sm text-yellow-600 mt-1">Không có khung giờ trống</p>
                            )}
                            {appointment && currentAppointmentTime && !availableSlots.includes(currentAppointmentTime) && (
                                <p className="text-sm text-blue-600 mt-1">
                                    Đang hiển thị giờ hẹn hiện tại: {currentAppointmentTime}
                                </p>
                            )}
                        </div>
                    </div>

                    <input
                        type="hidden"
                        {...register('departmentId')}
                        value={currentDepartmentId}
                    />

                    <div>
                        <label className="form-label">Lý do khám</label>
                        <textarea
                            {...register('reason')}
                            rows={3}
                            className="form-input"
                            placeholder="Mô tả lý do khám bệnh..."
                            disabled={!!appointment} // Không cho sửa lý do khi chỉnh sửa
                        />
                    </div>

                    <div>
                        <label className="form-label">Ghi chú</label>
                        <textarea
                            {...register('notes')}
                            rows={2}
                            className="form-input"
                            placeholder="Ghi chú thêm..."
                            disabled={!!appointment} // Không cho sửa ghi chú khi chỉnh sửa
                        />
                    </div>

                    {appointment && (
                        <div>
                            <label className="form-label">Trạng thái</label>
                            <Select
                                options={[
                                    { value: 'scheduled', label: 'Đã lên lịch' },
                                    { value: 'confirmed', label: 'Đã xác nhận' },
                                    { value: 'completed', label: 'Đã hoàn thành' },
                                    { value: 'cancelled', label: 'Đã hủy' },
                                    { value: 'no_show', label: 'Không đến' },
                                ]}
                                {...register('status')}
                            />
                        </div>
                    )}

                    <div className="flex justify-end space-x-3 pt-6">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Hủy
                        </Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading
                                ? 'Đang xử lý...'
                                : appointment
                                    ? 'Cập nhật'
                                    : 'Đặt lịch & Thanh toán'
                            }
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Modal thanh toán */}
            {pendingPayment && (
                <PaymentModal
                    isOpen={showPaymentModal}
                    onClose={handlePaymentClose}
                    onSuccess={handlePaymentSuccess}
                    payment={pendingPayment}
                />
            )}
        </>
    );
}