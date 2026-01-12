const { Doctor, Department, Appointment, sequelize } = require('../models');
const { Op } = require('sequelize');
// Thêm hàm upload ảnh
const { uploadImage, deleteImage } = require('../utils/imageService')
const getAllDoctors = async (req, res) => {
    try {
        const { page = 1, limit = 6, search, departmentId, specialization, minRating } = req.query;
        const offset = (page - 1) * limit;

        let whereCondition = {};
        if (search) {
            whereCondition = {
                [Op.or]: [
                    { fullName: { [Op.like]: `%${search}%` } },
                    { specialization: { [Op.like]: `%${search}%` } },
                    { qualification: { [Op.like]: `%${search}%` } }
                ]
            };
        }
        if (departmentId) {
            whereCondition.departmentId = departmentId;
        }
        if (specialization) {
            whereCondition.specialization = { [Op.like]: `%${specialization}%` };
        }
        if (minRating) {
            whereCondition.averageRating = { [Op.gte]: parseFloat(minRating) };
        }


        const doctors = await Doctor.findAndCountAll({
            where: whereCondition,
            include: [{
                model: Department,
                as: 'Department'
            }],
            attributes: {
                include: [
                    // Thêm trường ảnh vào response
                    'image',
                    'avatar',
                    'description',
                    'averageRating',
                    'totalReviews'
                ]
            },
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['averageRating', 'DESC'], ['fullName', 'ASC']]
        });

        res.json({
            doctors: doctors.rows,
            totalPages: Math.ceil(doctors.count / limit),
            currentPage: parseInt(page),
            totalDoctors: doctors.count
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const getDoctorById = async (req, res) => {
    try {
        const { id } = req.params;

        const doctor = await Doctor.findByPk(id, {
            include: [{
                model: Department,
                as: 'Department'
            }]
        });

        if (!doctor) {
            return res.status(404).json({ message: 'Không tìm thấy bác sĩ' });
        }

        res.json({
            data: doctor
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const createDoctor = async (req, res) => {
    try {
        const doctorData = req.body;

        // Xử lý upload ảnh nếu có
        if (req.files) {
            if (req.files.avatar) {
                const avatarResult = await uploadImage(req.files.avatar[0]);
                // ĐẢM BẢO trả về đường dẫn đúng format
                doctorData.avatar = avatarResult.url || `/uploads/${req.files.avatar[0].filename}`;
            }
            if (req.files.image) {
                const imageResult = await uploadImage(req.files.image[0]);
                doctorData.image = imageResult.url || `/uploads/${req.files.image[0].filename}`;
            }
        }

        // Kiểm tra department có tồn tại không
        if (doctorData.departmentId) {
            const department = await Department.findByPk(doctorData.departmentId);
            if (!department) {
                return res.status(404).json({ message: 'Không tìm thấy khoa' });
            }
        }

        // THÊM: Xử lý các trường optional
        if (!doctorData.departmentId || doctorData.departmentId === '') {
            delete doctorData.departmentId;
        }

        const doctor = await Doctor.create(doctorData);
        const newDoctor = await Doctor.findByPk(doctor.id, {
            include: [{
                model: Department,
                as: 'Department'
            }]
        });

        res.status(201).json({
            message: 'Tạo bác sĩ thành công',
            doctor: newDoctor
        });
    } catch (error) {
        console.error('Error creating doctor:', error);
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const updateDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        const doctorData = req.body;

        const doctor = await Doctor.findByPk(id);
        if (!doctor) {
            return res.status(404).json({ message: 'Không tìm thấy bác sĩ' });
        }

        // Kiểm tra department nếu có thay đổi
        if (doctorData.departmentId) {
            const department = await Department.findByPk(doctorData.departmentId);
            if (!department) {
                return res.status(404).json({ message: 'Không tìm thấy khoa' });
            }
        }

        // Xử lý upload ảnh nếu có
        if (req.files) {
            if (req.files.avatar) {
                // Xóa avatar cũ nếu có
                if (doctor.avatar) {
                    await deleteImage(doctor.avatar);
                }
                const avatarResult = await uploadImage(req.files.avatar[0]);
                doctorData.avatar = avatarResult.url || `/uploads/${req.files.avatar[0].filename}`;
            }
            if (req.files.image) {
                // Xóa image cũ nếu có
                if (doctor.image) {
                    await deleteImage(doctor.image);
                }
                const imageResult = await uploadImage(req.files.image[0]);
                doctorData.image = imageResult.url || `/uploads/${req.files.image[0].filename}`;
            }
        }

        // THÊM: Xử lý các trường optional
        if (doctorData.departmentId === '') {
            doctorData.departmentId = null;
        }

        await doctor.update(doctorData);
        const updatedDoctor = await Doctor.findByPk(id, {
            include: [{
                model: Department,
                as: 'Department'
            }]
        });

        res.json({
            message: 'Cập nhật thông tin bác sĩ thành công',
            doctor: updatedDoctor
        });
    } catch (error) {
        console.error('Error updating doctor:', error);
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const deleteDoctor = async (req, res) => {
    try {
        const { id } = req.params;

        const doctor = await Doctor.findByPk(id);
        if (!doctor) {
            return res.status(404).json({ message: 'Không tìm thấy bác sĩ' });
        }

        // Kiểm tra xem bác sĩ có lịch hẹn trong tương lai không
        const upcomingAppointments = await Appointment.count({
            where: {
                doctorId: id,
                appointmentDate: { [Op.gte]: new Date() },
                status: { [Op.in]: ['scheduled', 'confirmed'] }
            }
        });

        if (upcomingAppointments > 0) {
            return res.status(400).json({
                message: 'Không thể xóa bác sĩ vì có lịch hẹn trong tương lai'
            });
        }

        await doctor.update({ status: 'inactive' });
        res.json({ message: 'Đã vô hiệu hóa bác sĩ thành công' });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const getDoctorAppointments = async (req, res) => {
    try {
        const { id } = req.params;
        const { page = 1, limit = 10, date, status } = req.query;
        const offset = (page - 1) * limit;

        let whereCondition = { doctorId: id };
        if (date) {
            whereCondition.appointmentDate = date;
        }
        if (status) {
            whereCondition.status = status;
        }

        const appointments = await Appointment.findAndCountAll({
            where: whereCondition,
            include: ['Patient', 'Department'],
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

const getDoctorSchedule = async (req, res) => {
    try {
        const { id } = req.params;
        const { startDate, endDate } = req.query;

        const doctor = await Doctor.findByPk(id);
        if (!doctor) {
            return res.status(404).json({ message: 'Không tìm thấy bác sĩ' });
        }

        const whereCondition = {
            doctorId: id,
            appointmentDate: {
                [Op.between]: [startDate || new Date(), endDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)]
            }
        };

        const appointments = await Appointment.findAll({
            where: whereCondition,
            include: ['Patient'],
            order: [['appointmentDate', 'ASC'], ['appointmentTime', 'ASC']]
        });

        res.json({
            doctor: {
                id: doctor.id,
                fullName: doctor.fullName,
                workingHours: doctor.workingHours,
                availableDays: doctor.availableDays
            },
            appointments
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

// Thêm hàm upload ảnh
const uploadDoctorImage = async (req, res) => {
    try {
        const { id } = req.params;

        if (!req.files || !req.files.image) {
            return res.status(400).json({ message: 'Không có file ảnh' });
        }

        const doctor = await Doctor.findByPk(id);
        if (!doctor) {
            return res.status(404).json({ message: 'Không tìm thấy bác sĩ' });
        }

        // Xóa ảnh cũ nếu có
        if (doctor.image) {
            await deleteImage(doctor.image);
        }

        // Upload ảnh mới
        const imageResult = await uploadImage(req.files.image);

        await doctor.update({ image: imageResult.url });

        res.json({
            message: 'Upload ảnh thành công',
            image: imageResult.url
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
            return res.status(400).json({
                success: false,
                message: 'Thiếu thông tin bác sĩ hoặc ngày'
            });
        }

        const doctor = await Doctor.findByPk(doctorId);
        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy bác sĩ'
            });
        }



        // QUAN TRỌNG: Parse JSON string thành object
        let workingHours, availableDays;

        try {
            workingHours = typeof doctor.workingHours === 'string'
                ? JSON.parse(doctor.workingHours)
                : doctor.workingHours;

            availableDays = typeof doctor.availableDays === 'string'
                ? JSON.parse(doctor.availableDays)
                : doctor.availableDays;
        } catch (parseError) {

            return res.json({
                success: true,
                availableSlots: [],
                message: 'Lỗi định dạng dữ liệu lịch làm việc'
            });
        }



        const appointmentDate = require('moment')(date);
        const dayOfWeek = appointmentDate.format('dddd').toLowerCase();



        // Kiểm tra bác sĩ có làm việc ngày này không
        if (!availableDays || !availableDays.includes(dayOfWeek)) {

            return res.json({
                success: true,
                availableSlots: [],
                message: 'Bác sĩ không làm việc vào ngày này'
            });
        }

        // Lấy giờ làm việc
        const dayWorkingHours = workingHours && workingHours[dayOfWeek];
        if (!dayWorkingHours || !dayWorkingHours.start || !dayWorkingHours.end) {

            return res.json({
                success: true,
                availableSlots: [],
                message: 'Không có lịch làm việc cho ngày này'
            });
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


        // Tạo danh sách các khung giờ làm việc
        const availableSlots = [];
        const startTime = require('moment')(dayWorkingHours.start, 'HH:mm');
        const endTime = require('moment')(dayWorkingHours.end, 'HH:mm');
        const slotDuration = 30; // 30 phút



        let currentTime = startTime.clone();
        while (currentTime < endTime) {
            const timeStr = currentTime.format('HH:mm');
            if (!bookedSlots.includes(timeStr)) {
                availableSlots.push(timeStr);
            }
            currentTime.add(slotDuration, 'minutes');
        }



        res.json({
            success: true,
            availableSlots,
            bookedSlots
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};
module.exports = {
    getAllDoctors,
    getDoctorById,
    createDoctor,
    updateDoctor,
    deleteDoctor,
    getDoctorAppointments,
    getDoctorSchedule,
    uploadDoctorImage,
    getAvailableSlots
};