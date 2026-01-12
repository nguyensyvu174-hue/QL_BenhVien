const { VerificationCode, User } = require('../models');
const { Op } = require('sequelize');
const crypto = require('crypto');

const generateVerificationCode = () => {
    return crypto.randomInt(100000, 999999).toString(); // 6-digit code
};

const sendVerificationEmail = async (email, username) => {
    try {
        const { sendVerificationCode } = require('../utils/emailService');

        // Xóa các code cũ của email này
        await VerificationCode.destroy({
            where: { email, type: 'registration' }
        });

        // Tạo code mới
        const code = generateVerificationCode();
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 phút

        await VerificationCode.create({
            email,
            code,
            type: 'registration',
            expiresAt
        });

        // Gửi email
        return await sendVerificationCode(email, code, username);
    } catch (error) {
        console.error('Error in sendVerificationEmail:', error);
        return false;
    }
};

const verifyCode = async (req, res) => {
    try {
        const { email, code } = req.body;

        // Tìm code hợp lệ
        const verificationCode = await VerificationCode.findOne({
            where: {
                email,
                code,
                type: 'registration',
                isUsed: false,
                expiresAt: { [Op.gt]: new Date() }
            }
        });

        if (!verificationCode) {
            return res.status(400).json({
                message: 'Mã xác nhận không hợp lệ hoặc đã hết hạn'
            });
        }

        // Đánh dấu code đã sử dụng
        await verificationCode.update({ isUsed: true });

        // Kích hoạt tài khoản user
        await User.update(
            { status: 'active' },
            { where: { email } }
        );

        res.json({
            message: 'Xác thực email thành công. Tài khoản đã được kích hoạt.',
            data: email,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const resendVerificationCode = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).json({ message: 'Email không tồn tại' });
        }

        if (user.status === 'active') {
            return res.status(400).json({ message: 'Tài khoản đã được kích hoạt' });
        }

        const success = await sendVerificationEmail(email, user.username);

        if (success) {
            res.json({ message: 'Đã gửi lại mã xác nhận', data: email });
        } else {
            res.status(500).json({ message: 'Không thể gửi email' });
        }
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};
// Lấy danh sách verification codes (cho admin)
const getAllVerificationCodes = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '' } = req.query;
        const offset = (page - 1) * limit;

        const whereCondition = {};
        if (search) {
            whereCondition[Op.or] = [
                { email: { [Op.like]: `%${search}%` } },
                { code: { [Op.like]: `%${search}%` } }
            ];
        }

        const { count, rows: codes } = await VerificationCode.findAndCountAll({
            where: whereCondition,
            include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'username', 'status']
            }],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['createdAt', 'DESC']]
        });

        res.json({
            codes,
            totalPages: Math.ceil(count / limit),
            currentPage: parseInt(page),
            totalCodes: count
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server khi lấy danh sách mã xác thực',
            error: error.message
        });
    }
};

// Lấy verification codes theo user ID
const getVerificationCodesByUserId = async (req, res) => {
    try {
        const { userId } = req.params;

        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({ message: 'Không tìm thấy người dùng' });
        }

        const codes = await VerificationCode.findAll({
            where: { email: user.email },
            order: [['createdAt', 'DESC']]
        });

        res.json({
            codes,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                status: user.status
            }
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

module.exports = {
    sendVerificationEmail,
    verifyCode,
    resendVerificationCode,
    getAllVerificationCodes,
    getVerificationCodesByUserId
};