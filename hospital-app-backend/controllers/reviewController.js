const { Review, Doctor, Patient, User, Appointment } = require('../models');
const { Op } = require('sequelize');
const { sequelize } = require('../config/database');
// Tạo bình luận và đánh giá
const createReview = async (req, res) => {
    try {
        const { doctorId, appointmentId, rating = 4, comment, isAnonymous = false } = req.body;
        const patientId = req.user.profileId; // Lấy patientId từ user đăng nhập

        // Kiểm tra bác sĩ có tồn tại không
        const doctor = await Doctor.findByPk(doctorId);
        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy bác sĩ'
            });
        }

        // Kiểm tra patient có tồn tại không
        const patient = await Patient.findByPk(patientId);
        if (!patient) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy thông tin bệnh nhân'
            });
        }

        // Kiểm tra nếu có appointmentId thì verify appointment
        if (appointmentId) {
            const appointment = await Appointment.findOne({
                where: {
                    id: appointmentId,
                    patientId: patientId,
                    doctorId: doctorId,
                    status: 'completed'
                }
            });

            if (!appointment) {
                return res.status(400).json({
                    success: false,
                    message: 'Không tìm thấy lịch hẹn hợp lệ để đánh giá'
                });
            }

            // Kiểm tra xem appointment đã được đánh giá chưa
            const existingReview = await Review.findOne({
                where: { appointmentId }
            });

            if (existingReview) {
                return res.status(400).json({
                    success: false,
                    message: 'Lịch hẹn này đã được đánh giá'
                });
            }
        }



        // Tạo review
        const review = await Review.create({
            doctorId,
            patientId,
            appointmentId: appointmentId || null,
            rating,
            comment,
            isAnonymous,
            status: 'approved'
        });

        // Cập nhật thống kê đánh giá cho bác sĩ
        await updateDoctorRating(doctorId);

        // Lấy thông tin review vừa tạo với thông tin patient
        const newReview = await Review.findByPk(review.id, {
            include: [
                {
                    model: Patient,
                    attributes: ['id', 'fullName'],
                    include: [{
                        model: User,
                        attributes: ['avatar']
                    }]
                }
            ]
        });

        res.status(201).json({
            success: true,
            message: 'Đánh giá thành công',
            data: newReview
        });

    } catch (error) {
        console.error('Create review error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi tạo đánh giá',
            error: error.message
        });
    }
};

// Lấy danh sách review của bác sĩ
const getDoctorReviews = async (req, res) => {
    try {
        const { doctorId } = req.params;
        const { page = 1, limit = 10, rating } = req.query;
        const offset = (page - 1) * limit;

        let whereCondition = { doctorId, status: 'approved' };

        if (rating) {
            whereCondition.rating = rating;
        }

        const reviews = await Review.findAndCountAll({
            where: whereCondition,
            include: [
                {
                    model: Patient,
                    attributes: ['id', 'fullName'],
                    include: [{
                        model: User,
                        attributes: ['avatar']
                    }]
                }
            ],
            order: [['createdAt', 'DESC']],
            limit: parseInt(limit),
            offset: parseInt(offset)
        });

        res.json({
            success: true,
            data: {
                reviews: reviews.rows,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(reviews.count / limit),
                    totalReviews: reviews.count,
                    hasNext: page < Math.ceil(reviews.count / limit),
                    hasPrev: page > 1
                }
            }
        });

    } catch (error) {
        console.error('Get doctor reviews error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi lấy danh sách đánh giá',
            error: error.message
        });
    }
};

// Lấy thống kê rating của bác sĩ
// Lấy thống kê rating của bác sĩ
const getDoctorRatingStats = async (req, res) => {
    try {
        const { doctorId } = req.params;

        const doctor = await Doctor.findByPk(doctorId, {
            attributes: ['id', 'averageRating', 'totalReviews', 'ratingCount']
        });

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy bác sĩ'
            });
        }



        // Tính toán real-time để so sánh
        const realTimeStats = await Review.findAll({
            where: { doctorId, status: 'approved' },
            attributes: [
                [sequelize.fn('AVG', sequelize.col('rating')), 'averageRating'],
                [sequelize.fn('COUNT', sequelize.col('id')), 'totalReviews'],
            ],
            raw: true
        });



        // Lấy phân phối rating chi tiết từ database
        const ratingDistribution = await Review.findAll({
            where: { doctorId, status: 'approved' },
            attributes: [
                'rating',
                [sequelize.fn('COUNT', sequelize.col('id')), 'count']
            ],
            group: ['rating'],
            raw: true
        });

        const distribution = {
            1: 0, 2: 0, 3: 0, 4: 0, 5: 0
        };

        ratingDistribution.forEach(item => {
            distribution[item.rating] = parseInt(item.count);
        });

        res.json({
            success: true,
            data: {
                averageRating: doctor.averageRating,
                totalReviews: doctor.totalReviews,
                ratingDistribution: distribution,
                debug: {
                    storedAverageRating: doctor.averageRating,
                    realTimeAverageRating: realTimeStats[0]?.averageRating,
                    storedTotalReviews: doctor.totalReviews,
                    realTimeTotalReviews: realTimeStats[0]?.totalReviews
                }
            }
        });

    } catch (error) {
        console.error('Get doctor rating stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi lấy thống kê đánh giá',
            error: error.message
        });
    }
};

// Cập nhật review
const updateReview = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const { rating, comment, isAnonymous } = req.body;
        const patientId = req.user.profileId;

        const review = await Review.findOne({
            where: {
                id: reviewId,
                patientId
            }
        });

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đánh giá'
            });
        }

        await review.update({
            rating: rating || review.rating,
            comment: comment !== undefined ? comment : review.comment,
            isAnonymous: isAnonymous !== undefined ? isAnonymous : review.isAnonymous
        });

        // Cập nhật lại thống kê rating của bác sĩ
        await updateDoctorRating(review.doctorId);

        res.json({
            success: true,
            message: 'Cập nhật đánh giá thành công',
            data: review
        });

    } catch (error) {
        console.error('Update review error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi cập nhật đánh giá',
            error: error.message
        });
    }
};

// Xóa review
const deleteReview = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const patientId = req.user.profileId;

        const review = await Review.findOne({
            where: {
                id: reviewId,
                patientId
            }
        });

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đánh giá'
            });
        }

        const doctorId = review.doctorId;
        await review.destroy();

        // Cập nhật lại thống kê rating của bác sĩ
        await updateDoctorRating(doctorId);

        res.json({
            success: true,
            message: 'Xóa đánh giá thành công'
        });

    } catch (error) {
        console.error('Delete review error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi xóa đánh giá',
            error: error.message
        });
    }
};

// Hàm helper để cập nhật rating của bác sĩ
// Hàm helper để cập nhật rating của bác sĩ
const updateDoctorRating = async (doctorId) => {
    try {


        const stats = await Review.findAll({
            where: { doctorId, status: 'approved' },
            attributes: [
                [sequelize.fn('AVG', sequelize.col('rating')), 'averageRating'],
                [sequelize.fn('COUNT', sequelize.col('id')), 'totalReviews'],
            ],
            raw: true
        });



        const ratingDistribution = await Review.findAll({
            where: { doctorId, status: 'approved' },
            attributes: [
                'rating',
                [sequelize.fn('COUNT', sequelize.col('id')), 'count']
            ],
            group: ['rating'],
            raw: true
        });



        const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        ratingDistribution.forEach(item => {
            distribution[item.rating] = parseInt(item.count);
        });



        const updateData = {
            averageRating: parseFloat(stats[0]?.averageRating) || 4.00,
            totalReviews: parseInt(stats[0]?.totalReviews) || 0,
            ratingCount: distribution
        };



        const result = await Doctor.update(updateData, {
            where: { id: doctorId }
        });



    } catch (error) {
        console.error('Update doctor rating error:', error);
        console.error('Error details:', error.message);
    }
};
// Lấy review của patient cho bác sĩ cụ thể
const getPatientReviewForDoctor = async (req, res) => {
    try {
        const { doctorId } = req.params;
        const patientId = req.user.profileId;

        const review = await Review.findAll({
            where: {
                doctorId,
                patientId
            },
            include: [
                {
                    model: Patient,
                    attributes: ['id', 'fullName'],
                    include: [{
                        model: User,
                        attributes: ['avatar']
                    }]
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        res.json({
            success: true,
            data: review
        });

    } catch (error) {
        console.error('Get patient review error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi lấy đánh giá',
            error: error.message
        });
    }
};

module.exports = {
    createReview,
    getDoctorReviews,
    getDoctorRatingStats,
    updateReview,
    deleteReview,
    getPatientReviewForDoctor
};