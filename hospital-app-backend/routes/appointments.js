const express = require('express');
const router = express.Router();
const {
    getAllAppointments,
    getAppointmentById,
    createAppointment,
    updateAppointment,
    cancelAppointment,
    getAvailableSlots
} = require('../controllers/appointmentController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateAppointment } = require('../middleware/validation');

router.use(authenticate);

router.get('/', authorize('admin', 'doctor', 'nurse', 'receptionist', 'patient'), getAllAppointments);
router.get('/slots', authorize('admin', 'doctor', 'nurse', 'receptionist', 'patient'), getAvailableSlots);
router.get('/:id', authorize('admin', 'doctor', 'nurse', 'receptionist'), getAppointmentById);
router.post('/', authorize('admin', 'receptionist', 'patient'), validateAppointment, createAppointment);
router.put('/:id', authorize('admin', 'receptionist', 'patient', 'doctor'), validateAppointment, updateAppointment);
router.patch('/:id/cancel', authorize('admin', 'receptionist', 'patient'), cancelAppointment);

module.exports = router;