const { Appointment, Patient, Doctor, Department } = require('../models');
const { Op } = require('sequelize');
const moment = require('moment');
const { sendAppointmentConfirmation } = require('../utils/emailService');
const { contains } = require('validator');
const getAllAppointments = async (req, res) => {
    try {
        const { page = 1, limit = 10, search, status, date, doctorId, patientId } = req.query;
        const offset = (page - 1) * limit;

        let whereCondition = {};
        // QUAN TRỌNG: Doctor chỉ xem được lịch hẹn của chính mình
        if (req.user && req.user.role === 'doctor' && req.user.profileId) {
            whereCondition.doctorId = req.user.profileId;
        } else if (doctorId) {
            // Admin có thể lọc theo doctorId
            whereCondition.doctorId = doctorId;
        }
        if (search) {
            whereCondition = {
                [Op.or]: [
                    { id: { [Op.like]: `%${search}%` } },

                ]
            };
        }
        if (status) {
            whereCondition.status = status;
        }
        if (date) {
            whereCondition.appointmentDate = date;
        }
        if (doctorId) {
            whereCondition.doctorId = doctorId;
        }
        if (patientId) {
            whereCondition.patientId = patientId;
        }


        const appointments = await Appointment.findAndCountAll({
            where: whereCondition,
            include: ['Patient', 'Doctor', 'Department'],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['appointmentDate', 'DESC'], ['appointmentTime', 'DESC']]
        });

        res.json({
            data: {
                appointments: appointments.rows,
                totalPages: Math.ceil(appointments.count / limit),
                currentPage: parseInt(page),
                totalAppointments: appointments.count
            }

        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const getAppointmentById = async (req, res) => {
    try {

        const { id } = req.params;
        const appointment = await Appointment.findByPk(id, {
            include: ['Patient', 'Doctor', 'Department']
        });

        if (!appointment) {
            return res.status(404).json({ message: 'Không tìm thấy lịch hẹn' });
        }

        res.json(appointment);
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const createAppointment = async (req, res) => {
    try {
        const appointmentData = req.body;

        // Lấy thông tin bác sĩ
        const doctor = await Doctor.findByPk(appointmentData.doctorId);
        if (!doctor) {
            return res.status(404).json({ message: 'Không tìm thấy bác sĩ' });
        }

        // Lấy thông tin khoa
        const department = await Department.findByPk(appointmentData.departmentId);

        // Lấy thông tin bệnh nhân
        const patient = await Patient.findByPk(appointmentData.patientId);



        // Kiểm tra ngày làm việc của bác sĩ
        const appointmentDate = moment(appointmentData.appointmentDate);
        const dayOfWeek = appointmentDate.format('dddd').toLowerCase();

        if (!doctor.availableDays || !doctor.availableDays.includes(dayOfWeek)) {
            return res.status(400).json({
                message: 'Bác sĩ không làm việc vào ngày này'
            });
        }

        // Kiểm tra trùng giờ
        const existingAppointment = await Appointment.findOne({
            where: {
                doctorId: appointmentData.doctorId,
                appointmentDate: appointmentData.appointmentDate,
                appointmentTime: appointmentData.appointmentTime,
                status: { [Op.in]: ['scheduled', 'confirmed'] }
            }
        });

        if (existingAppointment) {
            return res.status(400).json({
                message: 'Bác sĩ đã có lịch hẹn vào khung giờ này'
            });
        }

        // Tạo mới lịch hẹn
        const appointment = await Appointment.create(appointmentData);
        const newAppointment = await Appointment.findByPk(appointment.id, {
            include: ['Patient', 'Doctor', 'Department']
        });
        // Gửi email xác nhận (sau khi có đủ dữ liệu)
        const formatDate = (dateString) => {
            const date = new Date(dateString);
            return date.toLocaleDateString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        };

        if (patient && patient.email) {
            await sendAppointmentConfirmation(patient.email, {
                id: appointment.id,
                patientName: patient.fullName,
                doctorName: doctor.fullName,
                department: department?.name || "Chưa xác định",
                date: formatDate(appointmentData.appointmentDate),
                time: appointmentData.appointmentTime
            });
        }
        res.status(201).json({
            message: 'Tạo lịch hẹn thành công',
            appointment: newAppointment
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};


const updateAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const appointmentData = req.body;
        const patient = await Patient.findByPk(appointmentData.patientId);
        const doctor = await Doctor.findByPk(appointmentData.doctorId);
        if (!doctor) {
            return res.status(404).json({ message: 'Không tìm thấy bác sĩ' });
        }

        // Lấy thông tin khoa
        const department = await Department.findByPk(appointmentData.departmentId);

        const appointment = await Appointment.findByPk(id);
        if (!appointment) {
            return res.status(404).json({ message: 'Không tìm thấy lịch hẹn' });
        }

        await appointment.update(appointmentData);
        const updatedAppointment = await Appointment.findByPk(id, {
            include: ['Patient', 'Doctor', 'Department']
        });
        const formatDate = (dateString) => {
            const date = new Date(dateString);
            return date.toLocaleDateString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        };
        if (patient && patient.email) {
            await sendAppointmentConfirmation(patient.email, {
                id: appointment.id,
                patientName: patient.fullName,
                doctorName: doctor.fullName,
                department: department?.name || "Chưa xác định",
                date: formatDate(appointmentData.appointmentDate),
                time: appointmentData.appointmentTime
            });
        }
        res.json({
            message: 'Cập nhật lịch hẹn thành công',
            appointment: updatedAppointment
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const cancelAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const { cancellationReason } = req.body;

        const appointment = await Appointment.findByPk(id);
        if (!appointment) {
            return res.status(404).json({ message: 'Không tìm thấy lịch hẹn' });
        }

        if (appointment.status === 'cancelled' || appointment.status === 'no-show') {
            return res.status(400).json({ message: 'Lịch hẹn đã được hủy trước đó' });
        }

        if (appointment.status === 'completed') {
            return res.status(400).json({ message: 'Không thể hủy lịch hẹn đã hoàn thành' });
        }

        // Xác định status dựa trên cancellationReason
        let newStatus = 'no_show'; // Mặc định là no-show
        if (cancellationReason && cancellationReason.trim() !== '') {
            newStatus = 'cancelled'; // Nếu có lý do thì thành cancelled
        }

        await appointment.update({
            status: newStatus,
            cancellationReason: cancellationReason || null
        });
        res.json({
            message: 'Cập nhật lịch hẹn thành công',
            status: newStatus
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const getAvailableSlots = async (req, res) => {
    try {
        const { doctorId, date } = req.query;

        if (!doctorId || !date) {
            return res.status(400).json({ message: 'Thiếu thông tin bác sĩ hoặc ngày' });
        }

        const doctor = await Doctor.findByPk(doctorId);
        if (!doctor) {
            return res.status(404).json({ message: 'Không tìm thấy bác sĩ' });
        }

        const appointmentDate = moment(date);
        const dayOfWeek = appointmentDate.format('dddd').toLowerCase();

        if (!doctor.availableDays || !doctor.availableDays.includes(dayOfWeek)) {
            return res.json({ availableSlots: [] });
        }

        // Lấy tất cả lịch hẹn của bác sĩ trong ngày
        const appointments = await Appointment.findAll({
            where: {
                doctorId,
                appointmentDate: date,
                status: { [Op.in]: ['scheduled', 'confirmed'] }
            }
        });

        const bookedSlots = appointments.map(app => app.appointmentTime);

        // Tạo danh sách các khung giờ làm việc của bác sĩ
        const workingHours = doctor.workingHours && doctor.workingHours[dayOfWeek];
        if (!workingHours || !workingHours.start || !workingHours.end) {
            return res.json({ availableSlots: [] });
        }

        const availableSlots = [];
        const startTime = moment(workingHours.start, 'HH:mm');
        const endTime = moment(workingHours.end, 'HH:mm');
        const slotDuration = 30; // mỗi khung giờ 30 phút

        let currentTime = startTime.clone();
        while (currentTime < endTime) {
            const timeStr = currentTime.format('HH:mm');

            if (!bookedSlots.includes(timeStr)) {
                availableSlots.push(timeStr);
            }

            currentTime.add(slotDuration, 'minutes');
        }

        res.json({ availableSlots });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

module.exports = {
    getAllAppointments,
    getAppointmentById,
    createAppointment,
    updateAppointment,
    cancelAppointment,
    getAvailableSlots
};