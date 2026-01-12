const { sequelize } = require('../config/database');
const Patient = require('./patient');
const Doctor = require('./doctor');
const Department = require('./department');
const Appointment = require('./appointment');
const MedicalRecord = require('./medicalRecord');
const User = require('./user');
const VerificationCode = require('./verificationCode');
const Payment = require('./payment');
const Review = require('./review');
const SymptomDepartment = require('./symptomDepartment'); // Thêm model mới
// Thiết lập các mối quan hệ
Doctor.belongsTo(Department, { foreignKey: 'departmentId' });
Department.hasMany(Doctor, { foreignKey: 'departmentId' });

Appointment.belongsTo(Patient, { foreignKey: 'patientId' });
Patient.hasMany(Appointment, { foreignKey: 'patientId' });

Appointment.belongsTo(Doctor, { foreignKey: 'doctorId' });
Doctor.hasMany(Appointment, { foreignKey: 'doctorId' });

Appointment.belongsTo(Department, { foreignKey: 'departmentId' });
Department.hasMany(Appointment, { foreignKey: 'departmentId' });

MedicalRecord.belongsTo(Patient, { foreignKey: 'patientId' });
Patient.hasMany(MedicalRecord, { foreignKey: 'patientId' });

MedicalRecord.belongsTo(Doctor, { foreignKey: 'doctorId' });
Doctor.hasMany(MedicalRecord, { foreignKey: 'doctorId' });

MedicalRecord.belongsTo(Appointment, { foreignKey: 'appointmentId' });
Appointment.hasOne(MedicalRecord, { foreignKey: 'appointmentId' });
// Thêm các quan hệ cho Payment
Payment.belongsTo(Appointment, {
    foreignKey: 'appointmentId',

    onDelete: 'CASCADE'
});
Appointment.hasOne(Payment, {
    foreignKey: 'appointmentId',

    onDelete: 'CASCADE'
});

User.hasOne(Patient, {
    foreignKey: 'userId',
    as: 'patient'
});
Patient.belongsTo(User, {
    foreignKey: 'userId'
});
User.hasOne(Doctor, {
    foreignKey: 'id',
    sourceKey: 'profileId',
    as: 'doctor',
    constraints: false
});

Doctor.belongsTo(User, {
    foreignKey: 'id',
    targetKey: 'profileId',
    as: 'user',
    constraints: false
});
Review.belongsTo(Doctor, { foreignKey: 'doctorId' });
Doctor.hasMany(Review, { foreignKey: 'doctorId' });

Review.belongsTo(Patient, { foreignKey: 'patientId' });
Patient.hasMany(Review, { foreignKey: 'patientId' });

Review.belongsTo(Appointment, { foreignKey: 'appointmentId' });
Appointment.hasOne(Review, { foreignKey: 'appointmentId' });
Department.hasMany(SymptomDepartment, {
    foreignKey: 'departmentId',
    as: 'symptoms'
});
SymptomDepartment.belongsTo(Department, {
    foreignKey: 'departmentId',
    as: 'department'
});
module.exports = {
    sequelize,
    Patient,
    Doctor,
    Department,
    Appointment,
    MedicalRecord,
    User,
    VerificationCode,
    Payment,
    Review,
    SymptomDepartment, // Thêm Payment vào exports
    Op: require('sequelize').Op
};
