const { MedicalRecord, Patient, Doctor, Appointment } = require('../models');
const { Op } = require('sequelize');
const { sendMedicalRecordToPatient } = require('../utils/emailService');
const getAllMedicalRecords = async (req, res) => {
    try {
        const { page = 1, limit = 10, patientId, search, doctorId, appointmentId } = req.query;
        const offset = (page - 1) * limit;

        let whereCondition = {};
        // QUAN TRỌNG: Doctor chỉ xem được hồ sơ do chính mình tạo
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
        if (patientId) {
            whereCondition.patientId = patientId;
        }
        if (doctorId) {
            whereCondition.doctorId = doctorId;
        }
        if (appointmentId) {
            whereCondition.appointmentId = appointmentId;
        }

        const medicalRecords = await MedicalRecord.findAndCountAll({
            where: whereCondition,
            include: [
                {
                    model: Patient,
                    as: 'Patient',
                    attributes: ['id', 'fullName', 'gender', 'dateOfBirth']
                },
                {
                    model: Doctor,
                    as: 'Doctor',
                    attributes: ['id', 'fullName', 'specialization']
                },
                {
                    model: Appointment,
                    as: 'Appointment',
                    attributes: ['id', 'appointmentDate', 'appointmentTime']
                }
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['createdAt', 'DESC']]
        });

        res.json({
            medicalRecords: medicalRecords.rows,
            totalPages: Math.ceil(medicalRecords.count / limit),
            currentPage: parseInt(page),
            totalRecords: medicalRecords.count
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const getMedicalRecordById = async (req, res) => {
    try {
        const { id } = req.params;
        const medicalRecord = await MedicalRecord.findByPk(id, {
            include: [
                {
                    model: Patient,
                    as: 'Patient',
                    attributes: ['id', 'fullName', 'gender', 'dateOfBirth', 'bloodType', 'allergies']
                },
                {
                    model: Doctor,
                    as: 'Doctor',
                    attributes: ['id', 'fullName', 'specialization', 'qualification']
                },
                {
                    model: Appointment,
                    as: 'Appointment',
                    attributes: ['id', 'appointmentDate', 'appointmentTime', 'reason']
                }
            ]
        });

        if (!medicalRecord) {
            return res.status(404).json({ message: 'Không tìm thấy hồ sơ bệnh án' });
        }

        res.json(medicalRecord);
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const createMedicalRecord = async (req, res) => {
    try {
        const medicalRecordData = req.body;

        // Kiểm tra patient có tồn tại không
        const patient = await Patient.findByPk(medicalRecordData.patientId);
        if (!patient) {
            return res.status(404).json({ message: 'Không tìm thấy bệnh nhân' });
        }
        // QUAN TRỌNG: Doctor chỉ có thể tạo hồ sơ cho bệnh nhân đã có lịch hẹn với mình
        if (req.user && req.user.role === 'doctor' && req.user.profileId) {
            // Kiểm tra xem bệnh nhân có lịch hẹn với bác sĩ này không
            const appointment = await Appointment.findOne({
                where: {
                    patientId: medicalRecordData.patientId,
                    doctorId: req.user.profileId,
                    status: { [Op.in]: ['scheduled', 'confirmed'] }
                }
            });

            if (!appointment) {
                return res.status(403).json({
                    message: 'Bạn chỉ có thể tạo hồ sơ cho bệnh nhân đã có lịch hẹn với bạn'
                });
            }

            // Gán doctorId tự động từ user profile
            // Gán doctorId tự động từ user profile
            medicalRecordData.doctorId = req.user.profileId;

        }
        // Kiểm tra doctor có tồn tại không
        const doctor = await Doctor.findByPk(medicalRecordData.doctorId);
        if (!doctor) {
            return res.status(404).json({ message: 'Không tìm thấy bác sĩ' });
        }

        const medicalRecord = await MedicalRecord.create(medicalRecordData);
        const newMedicalRecord = await MedicalRecord.findByPk(medicalRecord.id, {
            include: [
                {
                    model: Patient,
                    as: 'Patient',
                    attributes: ['id', 'fullName', 'email'] // Thêm email
                },
                {
                    model: Doctor,
                    as: 'Doctor',
                    attributes: ['id', 'fullName', 'specialization']
                },
                {
                    model: Appointment,
                    as: 'Appointment',
                    attributes: ['id', 'appointmentDate', 'appointmentTime']
                }
            ]
        });

        // GỬI EMAIL CHO BỆNH NHÂN - QUAN TRỌNG
        if (patient.email) {
            try {
                await sendMedicalRecordToPatient(
                    patient.email,
                    newMedicalRecord.toJSON(),
                    patient.fullName
                );


            } catch (emailError) {
                console.error('Lỗi gửi email:', emailError);
                // Không throw error để không ảnh hưởng đến response chính
            }
        } else {
            console.log('Bệnh nhân không có email, bỏ qua gửi email');
        }
        res.status(201).json({
            message: 'Tạo hồ sơ bệnh án thành công',
            medicalRecord: newMedicalRecord
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const updateMedicalRecord = async (req, res) => {
    try {
        const { id } = req.params;
        const medicalRecordData = req.body;

        let whereCondition = { id };

        // QUAN TRỌNG: Doctor chỉ có thể sửa hồ sơ do chính mình tạo
        if (req.user && req.user.role === 'doctor' && req.user.profileId) {
            whereCondition.doctorId = req.user.profileId;
        }

        const medicalRecord = await MedicalRecord.findOne({ where: whereCondition });
        if (!medicalRecord) {
            return res.status(404).json({ message: 'Không tìm thấy hồ sơ bệnh án' });
        }

        // QUAN TRỌNG: Doctor không thể chuyển hồ sơ cho bác sĩ khác
        if (req.user && req.user.role === 'doctor' && req.user.profileId) {
            if (medicalRecordData.doctorId && medicalRecordData.doctorId !== req.user.profileId) {
                return res.status(403).json({
                    message: 'Bạn không có quyền chuyển hồ sơ cho bác sĩ khác'
                });
            }
            // Đảm bảo doctorId luôn là của bác sĩ đang đăng nhập
            medicalRecordData.doctorId = req.user.profileId;
        }

        await medicalRecord.update(medicalRecordData);
        const updatedMedicalRecord = await MedicalRecord.findByPk(id, {
            include: [
                {
                    model: Patient,
                    as: 'Patient',
                    attributes: ['id', 'fullName']
                },
                {
                    model: Doctor,
                    as: 'Doctor',
                    attributes: ['id', 'fullName']
                }
            ]
        });

        res.json({
            message: 'Cập nhật hồ sơ bệnh án thành công',
            medicalRecord: updatedMedicalRecord
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const deleteMedicalRecord = async (req, res) => {
    try {
        const { id } = req.params;

        const medicalRecord = await MedicalRecord.findByPk(id);
        if (!medicalRecord) {
            return res.status(404).json({ message: 'Không tìm thấy hồ sơ bệnh án' });
        }

        await medicalRecord.destroy();
        res.json({ message: 'Xóa hồ sơ bệnh án thành công' });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const getPatientMedicalHistory = async (req, res) => {
    try {
        const { patientId } = req.params;
        const { page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;

        const patient = await Patient.findByPk(patientId);
        if (!patient) {
            return res.status(404).json({ message: 'Không tìm thấy bệnh nhân' });
        }

        const medicalRecords = await MedicalRecord.findAndCountAll({
            where: { patientId },
            include: [
                {
                    model: Doctor,
                    as: 'Doctor',
                    attributes: ['id', 'fullName', 'specialization']
                },
                {
                    model: Appointment,
                    as: 'Appointment',
                    attributes: ['id', 'appointmentDate', 'appointmentTime']
                }
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['createdAt', 'DESC']]
        });

        res.json({
            patient: {
                id: patient.id,
                fullName: patient.fullName,
                dateOfBirth: patient.dateOfBirth,
                bloodType: patient.bloodType,
                allergies: patient.allergies
            },
            medicalRecords: medicalRecords.rows,
            totalPages: Math.ceil(medicalRecords.count / limit),
            currentPage: parseInt(page),
            totalRecords: medicalRecords.count
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};
// Trong file controllers/medicalRecordController.js
const getDoctorPatients = async (req, res) => {
    try {
        let doctorId = req.params.doctorId;

        // Nếu là doctor, chỉ lấy bệnh nhân của chính mình
        if (req.user && req.user.role === 'doctor' && req.user.profileId) {
            doctorId = req.user.profileId;
        }

        // Kiểm tra nếu doctor tồn tại
        if (doctorId) {
            const doctor = await Doctor.findByPk(doctorId);
            if (!doctor) {
                return res.status(404).json({ message: 'Không tìm thấy bác sĩ' });
            }
        }

        const appointments = await Appointment.findAll({
            where: {
                doctorId: doctorId,
                status: { [Op.in]: ['scheduled', 'confirmed'] }
            },
            include: [
                {
                    model: Patient,
                    as: 'Patient',
                    attributes: ['id', 'fullName', 'gender', 'dateOfBirth', 'phoneNumber', 'email']
                }
            ],
            attributes: ['id', 'appointmentDate', 'appointmentTime', 'status'],
            order: [['appointmentDate', 'DESC']]
        });

        // Lọc bệnh nhân duy nhất
        const uniquePatients = [];
        const patientIds = new Set();

        appointments.forEach(apt => {
            if (apt.Patient && !patientIds.has(apt.Patient.id)) {
                patientIds.add(apt.Patient.id);
                uniquePatients.push({
                    ...apt.Patient.toJSON(),
                    lastAppointment: apt.appointmentDate,
                    lastAppointmentTime: apt.appointmentTime,
                    appointmentStatus: apt.status
                });
            }
        });

        res.json({
            success: true,
            data: {
                patients: uniquePatients,
                totalPatients: uniquePatients.length
            }
        });
    } catch (error) {
        console.error('Get doctor patients error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};
module.exports = {
    getAllMedicalRecords,
    getMedicalRecordById,
    createMedicalRecord,
    updateMedicalRecord,
    deleteMedicalRecord,
    getPatientMedicalHistory,
    getDoctorPatients
};