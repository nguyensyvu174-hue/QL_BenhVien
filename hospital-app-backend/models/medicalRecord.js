const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const MedicalRecord = sequelize.define('MedicalRecord', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    patientId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    doctorId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    appointmentId: {
        type: DataTypes.INTEGER
    },
    diagnosis: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    symptoms: {
        type: DataTypes.TEXT
    },
    prescription: {
        type: DataTypes.TEXT
    },
    tests: {
        type: DataTypes.TEXT
    },
    testResults: {
        type: DataTypes.TEXT
    },
    notes: {
        type: DataTypes.TEXT
    },
    followUpDate: {
        type: DataTypes.DATEONLY
    },
    height: {
        type: DataTypes.DECIMAL(5, 2)
    },
    weight: {
        type: DataTypes.DECIMAL(5, 2)
    },
    bloodPressure: {
        type: DataTypes.STRING
    },
    temperature: {
        type: DataTypes.DECIMAL(4, 2)
    }
}, {
    tableName: 'medical_records',
    timestamps: true
});

module.exports = MedicalRecord;