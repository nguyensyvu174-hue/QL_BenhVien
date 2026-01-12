// controllers/dashboardController.js
const { Patient, Doctor, Appointment, User, MedicalRecord, Department, sequelize } = require('../models');
const { Op, fn, col } = require('sequelize');

const getStats = async (req, res) => {
    try {
        // Lấy tổng số bệnh nhân
        const totalPatients = await Patient.count();

        // Lấy tổng số bác sĩ
        const totalDoctors = await Doctor.count();

        // Lấy tổng số cuộc hẹn
        const totalAppointments = await Appointment.count({
            where: {
                status: {
                    [Op.in]: ['scheduled', 'confirmed', 'completed']
                }
            }
        });

        // Lấy số cuộc hẹn trong tháng
        const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        const appointmentsThisMonth = await Appointment.count({
            where: {
                createdAt: {
                    [Op.gte]: startOfMonth
                }
            }
        });

        // 👉 TÍNH DOANH THU THEO FEE CỦA BÁC SĨ
        const revenueResult = await Appointment.findOne({
            attributes: [
                [fn('SUM', col('Doctor.consultationFee')), 'totalRevenue']
            ],
            where: {
                status: {
                    [Op.in]: ['confirmed', 'completed']
                }
            },
            include: [{
                model: Doctor,
                attributes: []
            }],
            raw: true
        });

        const revenue = parseFloat(revenueResult.totalRevenue || 0); // VND


        // Lấy số bệnh nhân mới trong tháng
        const newPatientsThisMonth = await Patient.count({
            where: {
                createdAt: {
                    [Op.gte]: startOfMonth
                }
            }
        });

        // Lấy số bác sĩ mới trong tháng
        const newDoctorsThisMonth = await Doctor.count({
            where: {
                createdAt: {
                    [Op.gte]: startOfMonth
                }
            }
        });

        // Thống kê trạng thái cuộc hẹn (SỬA LỖI: sử dụng sequelize từ import)
        const appointmentStatusStats = await Appointment.findAll({
            attributes: [
                'status',
                [sequelize.fn('COUNT', sequelize.col('id')), 'count']
            ],
            group: ['status']
        });

        // Thống kê theo khoa (SỬA LỖI: sử dụng sequelize từ import)
        const departmentStats = await Department.findAll({
            attributes: ['id', 'name'],
            include: [{
                model: Doctor,
                attributes: [],
                required: true
            }],
            group: ['Department.id'],
            attributes: [
                'id',
                'name',
                [sequelize.fn('COUNT', sequelize.col('Doctors.id')), 'doctorCount']
            ]
        });

        res.json({
            totalPatients,
            totalDoctors,
            totalAppointments,
            appointmentsThisMonth,
            revenue,
            newPatientsThisMonth,
            newDoctorsThisMonth,
            appointmentStatusStats: appointmentStatusStats.reduce((acc, stat) => {
                acc[stat.status] = parseInt(stat.get('count'));
                return acc;
            }, {}),
            departmentStats: departmentStats.map(dept => ({
                id: dept.id,
                name: dept.name,
                doctorCount: parseInt(dept.get('doctorCount'))
            }))
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({
            message: 'Lỗi server khi lấy thống kê dashboard',
            error: error.message
        });
    }
};

const getRecentActivities = async (req, res) => {
    try {
        // Lấy các cuộc hẹn gần đây
        const recentAppointments = await Appointment.findAll({
            include: [
                {
                    model: Patient,
                    attributes: ['id', 'fullName', 'phoneNumber']
                },
                {
                    model: Doctor,
                    attributes: ['id', 'fullName', 'specialization'],
                    include: [{
                        model: Department,
                        attributes: ['name']
                    }]
                }
            ],
            order: [['createdAt', 'DESC']],
            limit: 10
        });

        // Lấy bệnh nhân mới đăng ký
        const newPatients = await Patient.findAll({
            order: [['createdAt', 'DESC']],
            limit: 5,
            attributes: ['id', 'fullName', 'email', 'phoneNumber', 'createdAt']
        });

        // Lấy bác sĩ mới tham gia
        const newDoctors = await Doctor.findAll({
            order: [['createdAt', 'DESC']],
            limit: 5,
            attributes: ['id', 'fullName', 'specialization', 'email', 'createdAt'],
            include: [{
                model: Department,
                attributes: ['name']
            }]
        });

        // Format activities
        const activities = [];

        // Thêm appointments vào activities
        recentAppointments.forEach(appointment => {
            activities.push({
                id: appointment.id,
                type: 'appointment',
                title: `Cuộc hẹn mới với ${appointment.Patient.fullName}`,
                description: `Bác sĩ ${appointment.Doctor.fullName} - ${appointment.Doctor.Department.name}`,
                time: appointment.createdAt,
                status: appointment.status,
                patientName: appointment.Patient.fullName,
                doctorName: appointment.Doctor.fullName
            });
        });

        // Thêm patients vào activities
        newPatients.forEach(patient => {
            activities.push({
                id: patient.id,
                type: 'patient',
                title: `Bệnh nhân mới: ${patient.fullName}`,
                description: `SĐT: ${patient.phoneNumber}`,
                time: patient.createdAt,
                patientName: patient.fullName
            });
        });

        // Thêm doctors vào activities
        newDoctors.forEach(doctor => {
            activities.push({
                id: doctor.id,
                type: 'doctor',
                title: `Bác sĩ mới: ${doctor.fullName}`,
                description: `Chuyên khoa: ${doctor.specialization}`,
                time: doctor.createdAt,
                doctorName: doctor.fullName
            });
        });

        // Sắp xếp theo thời gian mới nhất
        activities.sort((a, b) => new Date(b.time) - new Date(a.time));

        // Giới hạn số lượng activities
        const recentActivities = activities.slice(0, 15);

        res.json(recentActivities);
    } catch (error) {
        console.error('Error fetching recent activities:', error);
        res.status(500).json({
            message: 'Lỗi server khi lấy hoạt động gần đây',
            error: error.message
        });
    }
};

// Thống kê theo khoảng thời gian
const getStatsByDateRange = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        let whereCondition = {};
        if (startDate && endDate) {
            whereCondition.createdAt = {
                [Op.between]: [new Date(startDate), new Date(endDate)]
            };
        }

        const stats = {
            patients: await Patient.count({ where: whereCondition }),
            doctors: await Doctor.count({ where: whereCondition }),
            appointments: await Appointment.count({ where: whereCondition }),
            revenue: await Appointment.count({ where: whereCondition }) * 0.5 // triệu VND
        };

        res.json(stats);
    } catch (error) {
        console.error('Error fetching stats by date range:', error);
        res.status(500).json({
            message: 'Lỗi server khi lấy thống kê theo khoảng thời gian',
            error: error.message
        });
    }
};

module.exports = {
    getStats,
    getRecentActivities,
    getStatsByDateRange
};