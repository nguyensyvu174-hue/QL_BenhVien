const express = require('express');
const router = express.Router();
const {
    getAllMedicalRecords,
    getMedicalRecordById,
    createMedicalRecord,
    updateMedicalRecord,
    deleteMedicalRecord,
    getPatientMedicalHistory,
    getDoctorPatients
} = require('../controllers/medicalRecordController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', authorize('admin', 'doctor', 'patient'), getAllMedicalRecords);
router.get('/:id', authorize('admin', 'doctor', 'patient'), getMedicalRecordById);
router.post('/', authorize('admin', 'doctor'), createMedicalRecord);
router.put('/:id', authorize('admin', 'doctor'), updateMedicalRecord);
router.delete('/:id', authorize('admin'), deleteMedicalRecord);
router.get('/patient/:patientId/history', authorize('admin', 'doctor'), getPatientMedicalHistory);
router.get('/doctor/:doctorId/patients', authorize('admin', 'doctor'), getDoctorPatients);

module.exports = router;