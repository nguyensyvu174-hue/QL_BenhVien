const express = require('express');
const router = express.Router();
const {
    getStats,
    getRecentActivities,
    getStatsByDateRange
} = require('../controllers/dashboardController');
const { authenticate, authorize } = require('../middleware/auth');


router.use(authenticate);
router.get('/stats', authorize('admin', 'doctor', 'nurse', 'receptionist'), getStats);
router.get('/activities', authorize('admin', 'doctor', 'nurse', 'receptionist'), getRecentActivities);
router.get('/stats/range', authorize('admin', 'doctor', 'nurse', 'receptionist'), getStatsByDateRange);


module.exports = router;