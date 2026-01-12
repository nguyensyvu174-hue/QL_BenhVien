const express = require('express');
const router = express.Router();
const {
    getAllDoctors,
    getDoctorById,
    createDoctor,
    updateDoctor,
    deleteDoctor,
    getDoctorAppointments,
    getDoctorSchedule,
    uploadDoctorImage,
    getAvailableSlots
} = require('../controllers/doctorController');
const { authenticate, authorize } = require('../middleware/auth');
const { upload } = require('../utils/imageService');

router.use(authenticate);

router.get('/', authorize('admin', 'doctor', 'nurse', 'receptionist', 'patient'), getAllDoctors);
router.get('/:id', authorize('admin', 'doctor', 'nurse', 'receptionist', 'patient'), getDoctorById);
router.post('/', authorize('admin'), upload.fields([{ name: 'avatar' }, { name: 'image' }]), createDoctor); // ← THÊM UPLOAD
router.put('/:id', authorize('admin'), upload.fields([{ name: 'avatar' }, { name: 'image' }]), updateDoctor); // ← THÊM UPLOAD
router.delete('/:id', authorize('admin'), deleteDoctor);
router.get('/:id/appointments', authorize('admin', 'doctor'), getDoctorAppointments);
router.get('/:id/schedule', authorize('admin', 'doctor'), getDoctorSchedule);
router.get('/appointments/slots', getAvailableSlots);
router.post('/:id/upload-image', authorize('admin'), upload.single('image'), uploadDoctorImage);

module.exports = router;