const { Patient, Appointment, MedicalRecord, User } = require('../models');
const { Op } = require('sequelize');

const getAllPatients = async (req, res) => {
    try {
        const { page = 1, limit = 10, search } = req.query;
        const offset = (page - 1) * limit;

        let whereCondition = {};
        if (search) {
            whereCondition = {
                [Op.or]: [
                    { fullName: { [Op.like]: `%${search}%` } },
                    { phoneNumber: { [Op.like]: `%${search}%` } },
                    { email: { [Op.like]: `%${search}%` } },
                    { identificationNumber: { [Op.like]: `%${search}%` } }
                ]
            };
        }

        const patients = await Patient.findAndCountAll({
            where: whereCondition,
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['createdAt', 'DESC']]
        });

        res.json({
            patients: patients.rows,
            totalPages: Math.ceil(patients.count / limit),
            currentPage: parseInt(page),
            totalPatients: patients.count
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const getPatientById = async (req, res) => {
    try {
        const { id } = req.params;
        const patient = await Patient.findByPk(id, {
            include: [
                {
                    model: Appointment,
                    as: 'Appointments',
                    limit: 5,
                    order: [['appointmentDate', 'DESC']]
                }
            ]
        });

        if (!patient) {
            return res.status(404).json({ message: 'Không tìm thấy bệnh nhân' });
        }

        res.json(patient);
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const createPatient = async (req, res) => {
    try {
        const userId = req.user.id;
        const patientData = req.body;

        // Kiểm tra xem user đã có patient profile chưa
        const existingPatient = await Patient.findOne({ where: { userId } });
        if (existingPatient) {
            return res.status(400).json({
                message: 'Bạn đã có thông tin bệnh nhân'
            });
        }

        // Kiểm tra xem số điện thoại đã tồn tại chưa
        const existingPhone = await Patient.findOne({
            where: { phoneNumber: patientData.phoneNumber }
        });

        if (existingPhone) {
            return res.status(400).json({
                message: 'Số điện thoại đã được đăng ký cho bệnh nhân khác'
            });
        }

        const patient = await Patient.create({
            ...patientData,
            userId: userId
        })
        await User.update({ profileId: patient.id }, { where: { id: userId } });
        res.status(201).json({
            message: 'Tạo bệnh nhân thành công',
            data: patient


        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const updatePatient = async (req, res) => {
    try {
        const { id } = req.params;
        const patientData = req.body;

        const patient = await Patient.findByPk(id);
        if (!patient) {
            return res.status(404).json({ message: 'Không tìm thấy bệnh nhân' });
        }
        // Kiểm tra số điện thoại trùng (nếu có thay đổi)
        if (patientData.phoneNumber && patientData.phoneNumber !== patient.phoneNumber) {
            const existingPhone = await Patient.findOne({
                where: {
                    phoneNumber: patientData.phoneNumber,
                    id: { [Op.ne]: id }
                }
            });

            if (existingPhone) {
                return res.status(400).json({
                    success: false,
                    message: 'Số điện thoại đã được đăng ký cho bệnh nhân khác'
                });
            }
        }

        await patient.update(patientData);
        res.json({
            message: 'Cập nhật thông tin bệnh nhân thành công',
            patient
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const deletePatient = async (req, res) => {
    try {
        const { id } = req.params;

        const patient = await Patient.findByPk(id);
        if (!patient) {
            return res.status(404).json({ message: 'Không tìm thấy bệnh nhân' });
        }

        // Kiểm tra xem bệnh nhân có lịch hẹn trong tương lai không
        const upcomingAppointments = await Appointment.count({
            where: {
                patientId: id,
                appointmentDate: { [Op.gte]: new Date() },
                status: { [Op.in]: ['scheduled', 'confirmed'] }
            }
        });

        if (upcomingAppointments > 0) {
            return res.status(400).json({
                message: 'Không thể xóa bệnh nhân vì có lịch hẹn trong tương lai'
            });
        }

        await patient.update({ status: 'inactive' });
        res.json({ message: 'Đã vô hiệu hóa bệnh nhân thành công' });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const getPatientAppointments = async (req, res) => {
    try {
        const { id } = req.params;
        const { page = 1, limit = 10, status } = req.query;
        const offset = (page - 1) * limit;

        let whereCondition = { patientId: id };
        if (status) {
            whereCondition.status = status;
        }

        const appointments = await Appointment.findAndCountAll({
            where: whereCondition,
            include: ['Doctor', 'Department'],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['appointmentDate', 'DESC'], ['appointmentTime', 'DESC']]
        });

        res.json({
            appointments: appointments.rows,
            totalPages: Math.ceil(appointments.count / limit),
            currentPage: parseInt(page),
            totalAppointments: appointments.count
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const getPatientMedicalRecords = async (req, res) => {
    try {
        const { id } = req.params;
        const { page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;

        const medicalRecords = await MedicalRecord.findAndCountAll({
            where: { patientId: id },
            include: ['Doctor'],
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

module.exports = {
    getAllPatients,
    getPatientById,
    createPatient,
    updatePatient,
    deletePatient,
    getPatientAppointments,
    getPatientMedicalRecords
};