const jwt = require('jsonwebtoken');
const { User, Patient, Doctor, VerificationCode, Department } = require('../models');
const { Op } = require('sequelize');
const crypto = require('crypto');
const { sendPasswordReset } = require('../utils/emailService');
const { sendVerificationEmail } = require('./verificationController');
const { uploadImage, deleteImage } = require('../utils/imageService')
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};
const generateVerificationCode = () => {
    return crypto.randomInt(100000, 999999).toString(); // 6-digit code
};
const register = async (req, res) => {
    try {
        const { username, email, password, role, profileId, avatar } = req.body;

        // Kiểm tra xem user đã tồn tại chưa
        const existingUser = await User.findOne({
            where: {
                [Op.or]: [{ email }]
            }
        });

        if (existingUser) {
            return res.status(400).json({
                message: 'Người dùng đã tồn tại với email  này'
            });
        }
        if (existingUser) {
            return res.status(400).json({
                message: 'Người dùng đã tồn tại với email này'
            });
        }

        // Nếu role là doctor, kiểm tra profileId có tồn tại trong bảng Doctor không
        if (role === 'doctor' && profileId) {
            const doctor = await Doctor.findByPk(profileId);
            if (!doctor) {
                return res.status(400).json({
                    message: 'Không tìm thấy bác sĩ với ID đã cung cấp'
                });
            }

            // Kiểm tra xem doctor đã có user chưa
            const existingDoctorUser = await User.findOne({
                where: {
                    role: 'doctor',
                    profileId: profileId
                }
            });

            if (existingDoctorUser) {
                return res.status(400).json({
                    message: 'Bác sĩ này đã có tài khoản người dùng'
                });
            }
        }
        //  Xử lý upload avatar nếu có file
        // let avatarUrl = null;
        // if (req.file) {
        //     const avatarResult = await uploadImage(req.file);
        //     avatarUrl = avatarResult.url || `/uploads/${req.file.filename}`;
        // }
        const user = await User.create({
            username,
            email,
            password,
            role,
            profileId,
            avatar,
            status: 'inactive'
        });
        // Gửi email xác nhận
        const emailSent = await sendVerificationEmail(email, username);
        const token = generateToken(user.id);

        if (!emailSent) {
            // Nếu gửi email thất bại, xóa user vừa tạo
            await user.destroy();


            return res.status(500).json({
                message: 'Không thể gửi email xác nhận'
            });
        }

        res.status(201).json({
            message: 'Đăng ký thành công. Vui lòng kiểm tra email để xác thực tài khoản.',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
                profileId: user.profileId,
                status: user.status,
                avatar: user.avatar
            }
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({
            where: { email },
            include: [{
                model: Patient,
                as: 'patient',
                required: false // LEFT JOIN để lấy patient nếu có
            },
            {
                model: Doctor,
                as: 'doctor',
                required: false,
                include: [{
                    model: Department,
                    as: 'Department'
                }]
            }
            ]
        });
        // Kiểm tra tài khoản đã kích hoạt chưa
        if (user.status !== 'active') {
            return res.status(401).json({
                message: 'Tài khoản chưa được kích hoạt. Vui lòng kiểm tra email.',
                statusCode: 400
            });
        }
        if (!user || user.status !== 'active') {
            return res.status(401).json({
                message: 'Email hoặc mật khẩu không đúng'
            });
        }

        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Email hoặc mật khẩu không đúng',

            });
        }

        // Cập nhật thời gian đăng nhập cuối
        user.lastLogin = new Date();
        await user.save();

        const token = generateToken(user.id);
        const userData = {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            profileId: user.profileId,
            status: user.status,
            avatar: user.avatar
        }
        // Thêm dữ liệu profile tương ứng với role
        let profileData = null;
        if (user.role === 'patient' && user.patient) {
            profileData = { patient: user.patient };
        } else if (user.role === 'doctor' && user.doctor) {
            profileData = { doctor: user.doctor };
        }
        res.json({
            message: 'Đăng nhập thành công',

            data: {
                userData,
                patient: profileData || null,
                token,

            },


        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};
const getAccount = async (req, res) => {
    try {
        // User đã được gắn vào req từ middleware
        const user = req.user;

        // Lấy thông tin user từ database (không bao gồm password)
        const userInfo = await User.findByPk(user.id, {
            attributes: {
                exclude: ['password']
            },
            include: [{
                model: Patient,
                as: 'patient',
                required: false // LEFT JOIN để lấy patient nếu có
            }]
        });

        if (!userInfo) {
            return res.status(404).json({
                success: false,
                message: 'Người dùng không tồn tại'
            });
        }

        res.json({
            success: true,
            message: 'Lấy thông tin tài khoản thành công',
            data: {
                userData: userInfo,
                patient: userInfo.patient || null
            }
        });

    } catch (error) {
        console.error('Get account error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server'
        });
    }
};
const getProfile = async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id, {
            attributes: { exclude: ['password'] },
            include: [
                {
                    model: Patient,
                    as: 'patient',
                    required: false
                },
                {
                    model: Doctor,
                    as: 'doctor',
                    required: false,
                    include: [{
                        model: Department,
                        as: 'Department'
                    }]
                }
            ]
        });

        res.json(user);
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};
// Lấy tất cả người dùng (có phân trang và tìm kiếm)
const getAllUsers = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '' } = req.query;
        const offset = (page - 1) * limit;

        const whereCondition = {};
        if (search) {
            whereCondition[Op.or] = [
                { username: { [Op.like]: `%${search}%` } },
                { email: { [Op.like]: `%${search}%` } }
            ];
        }

        const { count, rows: users } = await User.findAndCountAll({
            where: whereCondition,
            attributes: { exclude: ['password'] },
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['createdAt', 'DESC']]
        });

        res.json({
            users,
            totalPages: Math.ceil(count / limit),
            currentPage: parseInt(page),
            totalUsers: count
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server khi lấy danh sách người dùng',
            error: error.message
        });
    }
};

// Cập nhật thông tin user (không cho update email và password)
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { username, role, status, profileId, avatar } = req.body;

        // Tìm user theo id
        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({
                message: 'Không tìm thấy người dùng'
            });
        }

        // Kiểm tra nếu có email hoặc password trong body thì từ chối
        if (req.body.email || req.body.password) {
            return res.status(400).json({
                message: 'Không được phép cập nhật email hoặc mật khẩu thông qua API này'
            });
        }
        // Xử lý upload avatar nếu có file (giống như doctor)
        if (req.files && req.files.avatar) {
            // Xóa avatar cũ nếu có
            if (user.avatar) {
                await deleteImage(user.avatar);
            }
            const avatarResult = await uploadImage(req.files.avatar[0]);
            avatar = avatarResult.url || `/uploads/${req.files.avatar[0].filename}`;
        }
        // Cập nhật thông tin
        const updateData = {};
        if (username !== undefined) updateData.username = username;
        if (role !== undefined) updateData.role = role;
        if (status !== undefined) updateData.status = status;
        if (profileId !== undefined) updateData.profileId = profileId;
        if (avatar !== undefined) updateData.avatar = avatar;
        await user.update(updateData);

        // Lấy lại thông tin user đã cập nhật (không bao gồm password)
        const updatedUser = await User.findByPk(id, {
            attributes: { exclude: ['password'] }
        });

        res.json({
            message: 'Cập nhật thông tin người dùng thành công',
            user: updatedUser
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server khi cập nhật người dùng',
            error: error.message
        });
    }
};

// Xóa user
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        // Tìm user theo id
        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({
                message: 'Không tìm thấy người dùng'
            });
        }

        // Không cho phép xóa chính mình
        if (parseInt(id) === parseInt(req.user.id)) {
            return res.status(400).json({
                message: 'Không thể xóa tài khoản của chính bạn'
            });
        }

        await user.destroy();

        res.json({
            message: 'Xóa người dùng thành công'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server khi xóa người dùng',
            error: error.message
        });
    }
};
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;


        // Kiểm tra xem req.user có tồn tại không
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                success: false,
                message: 'Không xác thực được người dùng. Vui lòng đăng nhập lại.'
            });
        }
        const userId = req.user.id;

        // Tìm user
        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Người dùng không tồn tại'
            });
        }

        // Kiểm tra mật khẩu hiện tại
        const isCurrentPasswordValid = await user.comparePassword(currentPassword);
        if (!isCurrentPasswordValid) {
            return res.status(400).json({
                success: false,
                message: 'Mật khẩu hiện tại không đúng'
            });
        }

        // Kiểm tra mật khẩu mới không trùng với mật khẩu cũ
        const isSamePassword = await user.comparePassword(newPassword);
        if (isSamePassword) {
            return res.status(400).json({
                success: false,
                message: 'Mật khẩu mới không được trùng với mật khẩu cũ'
            });
        }

        // Cập nhật mật khẩu mới
        user.password = newPassword;
        await user.save();

        res.json({
            success: true,
            message: 'Đổi mật khẩu thành công'
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: 'Lỗi server khi đổi mật khẩu'
        });
    }
};
// Quên mật khẩu - Gửi mã xác nhận
const sendPasswordResetCode = async (req, res) => {
    try {
        const { email } = req.body;

        // Tìm user theo email
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy người dùng với email này'
            });
        }

        // Xóa các code cũ của email này cho password_reset
        await VerificationCode.destroy({
            where: {
                email,
                type: 'password_reset'
            }
        });

        // Tạo code mới
        const code = generateVerificationCode();
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 phút

        await VerificationCode.create({
            email,
            code,
            type: 'password_reset',
            expiresAt
        });

        // Gửi email
        const emailSent = await sendPasswordReset(email, code);

        if (!emailSent) {
            return res.status(500).json({
                success: false,
                message: 'Không thể gửi email xác nhận'
            });
        }

        res.json({
            success: true,
            message: 'Mã xác nhận đã được gửi đến email của bạn. Vui lòng kiểm tra hộp thư.',
            data: { email }
        });

    } catch (error) {
        console.error('Send password reset code error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi xử lý yêu cầu quên mật khẩu'
        });
    }
};

// Xác thực mã reset mật khẩu
const verifyPasswordResetCode = async (req, res) => {
    try {
        const { email, code } = req.body;

        // Tìm code hợp lệ
        const verificationCode = await VerificationCode.findOne({
            where: {
                email,
                code,
                type: 'password_reset',
                isUsed: false,
                expiresAt: { [Op.gt]: new Date() }
            }
        });

        if (!verificationCode) {
            return res.status(400).json({
                success: false,
                message: 'Mã xác nhận không hợp lệ hoặc đã hết hạn'
            });
        }

        // Đánh dấu code đã sử dụng
        await verificationCode.update({ isUsed: true });



        res.json({
            success: true,
            message: 'Mã xác nhận hợp lệ',
            data: {

                email
            }
        });

    } catch (error) {
        console.error('Verify password reset code error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi xác thực mã'
        });
    }
};

// Reset mật khẩu với token
const resetPasswordWithToken = async (req, res) => {
    try {
        const { email, newPassword } = req.body;



        // Tìm user theo email
        const user = await User.findOne({
            where: { email: email }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy người dùng'
            });
        }

        // Cập nhật mật khẩu
        user.password = newPassword;
        await user.save();



        // Xóa tất cả các code reset cũ của user
        await VerificationCode.destroy({
            where: {
                email: user.email,
                type: {
                    [Op.in]: ['password_reset']
                }
            }
        });

        res.json({
            success: true,
            message: 'Đặt lại mật khẩu thành công'
        });

    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi đặt lại mật khẩu'
        });
    }
};

// Gửi lại mã reset mật khẩu
const resendPasswordResetCode = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy người dùng với email này'
            });
        }

        // Gọi lại hàm sendPasswordResetCode
        return await sendPasswordResetCode(req, res);

    } catch (error) {
        console.error('Resend password reset code error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi gửi lại mã'
        });
    }
};
const updateAvatar = async (req, res) => {
    try {
        const userId = req.user.id;
        const { avatar } = req.body;

        if (!avatar) {
            return res.status(400).json({
                success: false,
                message: 'Avatar URL là bắt buộc'
            });
        }

        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Người dùng không tồn tại'
            });
        }

        // Xóa avatar cũ nếu có (giống như doctor)
        if (user.avatar && user.avatar.startsWith('/uploads/')) {
            await deleteImage(user.avatar);
        }

        await user.update({ avatar });

        res.json({
            success: true,
            message: 'Cập nhật avatar thành công',
            data: {
                avatar: user.avatar
            }
        });

    } catch (error) {
        console.error('Update avatar error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi cập nhật avatar'
        });
    }
};
const uploadAvatar = async (req, res) => {
    try {
        const userId = req.user.id;

        // Kiểm tra file gửi lên
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Không có file ảnh'
            });
        }

        // Tìm user
        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy người dùng'
            });
        }

        // Xóa ảnh cũ nếu có
        if (user.avatar) {
            await deleteImage(user.avatar);
        }

        // Upload ảnh mới
        const avatarResult = await uploadImage(req.file);

        // Cập nhật avatar trong database
        await user.update({ avatar: avatarResult.url });

        res.json({
            success: true,
            message: 'Upload avatar thành công',
            data: {
                avatar: avatarResult.url
            }
        });
    } catch (error) {
        console.error('Upload avatar error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi upload avatar',
            error: error.message
        });
    }
};
const uploadAvatarPublic = async (req, res) => {
    try {
        // Kiểm tra file gửi lên
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Không có file ảnh'
            });
        }

        // Upload ảnh mới (không cần user ID vì chưa đăng nhập)
        const avatarResult = await uploadImage(req.file);

        res.json({
            success: true,
            message: 'Upload avatar thành công',
            data: {
                avatar: avatarResult.url
            }
        });
    } catch (error) {
        console.error('Upload avatar public error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi upload avatar',
            error: error.message
        });
    }
};

module.exports = {
    register,
    login,
    getProfile,
    getAllUsers,
    updateUser,
    deleteUser,
    getAccount,
    changePassword,
    updateAvatar,
    uploadAvatar,
    sendPasswordResetCode,
    verifyPasswordResetCode,
    resetPasswordWithToken,
    resendPasswordResetCode,
    uploadAvatarPublic
};