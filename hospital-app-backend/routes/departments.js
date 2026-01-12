const express = require('express');
const router = express.Router();
const {
    getAllDepartments,
    getDepartmentById,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    getDepartmentDoctors,
    searchDepartmentsBySymptom,
    addSymptomToDepartment,
    getDepartmentSymptoms,
    removeSymptomFromDepartment
} = require('../controllers/departmentController');
const { authenticate, authorize } = require('../middleware/auth');
router.get('/search/symptoms', searchDepartmentsBySymptom);
router.post('/:departmentId/symptoms', addSymptomToDepartment);
router.get('/:departmentId/symptoms', getDepartmentSymptoms);
router.delete('/:departmentId/symptoms/:symptomId', removeSymptomFromDepartment);
router.use(authenticate);

router.get('/', authorize('admin', 'doctor', 'nurse', 'receptionist', 'patient'), getAllDepartments);
router.get('/:id', authorize('admin', 'doctor', 'nurse', 'receptionist', 'patient'), getDepartmentById);
router.post('/', authorize('admin'), createDepartment);
router.put('/:id', authorize('admin'), updateDepartment);
router.delete('/:id', authorize('admin'), deleteDepartment);
router.get('/:id/doctors', authorize('admin', 'doctor', 'nurse', 'receptionist', 'patient'), getDepartmentDoctors);

module.exports = router;