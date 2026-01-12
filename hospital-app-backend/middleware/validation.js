const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: 'Validation failed',
            errors: errors.array()
        });
    }
    next();
};

const validatePatient = [
    body('fullName').notEmpty().withMessage('Họ và tên là bắt buộc'),
    body('gender').isIn(['male', 'female', 'other']).withMessage('Giới tính không hợp lệ'),
    body('dateOfBirth').isDate().withMessage('Ngày sinh không hợp lệ'),
    body('phoneNumber').matches(/^[0-9]{10,15}$/).withMessage('Số điện thoại không hợp lệ'),
    body('email').optional().isEmail().withMessage('Email không hợp lệ'),
    handleValidationErrors
];

const validateAppointment = [
    body('patientId').isInt().withMessage('ID bệnh nhân không hợp lệ'),
    body('doctorId').isInt().withMessage('ID bác sĩ không hợp lệ'),
    body('departmentId').isInt().withMessage('ID khoa không hợp lệ'),
    body('appointmentDate').isDate().withMessage('Ngày hẹn không hợp lệ'),
    body('appointmentTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Giờ hẹn không hợp lệ'),
    handleValidationErrors
];

const validateUser = [
    body('username').isLength({ min: 3 }).withMessage('Tên đăng nhập phải có ít nhất 3 ký tự'),
    body('email').isEmail().withMessage('Email không hợp lệ'),
    body('password').isLength({ min: 6 }).withMessage('Mật khẩu phải có ít nhất 6 ký tự'),
    //body('role').isIn(['admin', 'doctor', 'nurse', 'receptionist', 'patient']).withMessage('Vai trò không hợp lệ'),
    handleValidationErrors
];

module.exports = {
    validatePatient,
    validateAppointment,
    validateUser,
    handleValidationErrors
};