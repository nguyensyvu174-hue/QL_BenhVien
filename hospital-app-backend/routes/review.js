const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { authenticate, authorize } = require('../middleware/auth');

// Public routes
router.get('/doctor/:doctorId/reviews', reviewController.getDoctorReviews);
router.get('/doctor/:doctorId/rating-stats', reviewController.getDoctorRatingStats);

// Patient routes (cần đăng nhập)
router.post('/reviews', authenticate, reviewController.createReview);
router.get('/my-review/doctor/:doctorId', authenticate, reviewController.getPatientReviewForDoctor);
router.put('/reviews/:reviewId', authenticate, reviewController.updateReview);
router.delete('/reviews/:reviewId', authenticate, reviewController.deleteReview);

module.exports = router;