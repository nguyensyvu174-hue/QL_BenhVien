const express = require('express');
const router = express.Router();
const {
    getAllPatients,
    getPatientById,
    createPatient,
    updatePatient,
    deletePatient,
    getPatientAppointments,
    getPatientMedicalRecords
} = require('../controllers/patientController');
const { authenticate, authorize } = require('../middleware/auth');
const { validatePatient } = require('../middleware/validation');

router.use(authenticate);

router.get('/', authorize('admin', 'doctor', 'nurse', 'receptionist'), getAllPatients);
router.get('/:id', authorize('admin', 'doctor', 'nurse', 'receptionist'), getPatientById);
router.post('/', authorize('admin', 'receptionist', 'patient'), validatePatient, createPatient);
router.put('/:id', authorize('admin', 'receptionist', 'patient'), validatePatient, updatePatient);
router.delete('/:id', authorize('admin'), deletePatient);
router.get('/:id/appointments', authorize('admin', 'doctor', 'nurse', 'receptionist'), getPatientAppointments);
router.get('/:id/medical-records', authorize('admin', 'doctor'), getPatientMedicalRecords);

module.exports = router;