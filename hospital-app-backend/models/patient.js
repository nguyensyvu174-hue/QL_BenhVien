const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Patient = sequelize.define('Patient', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    fullName: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    gender: {
        type: DataTypes.ENUM('male', 'female', 'other'),
        allowNull: false
    },
    dateOfBirth: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    phoneNumber: {
        type: DataTypes.STRING(15),
        allowNull: false,
        validate: {
            is: /^[0-9]{10,15}$/i
        }
    },
    email: {
        type: DataTypes.STRING,
        validate: {
            isEmail: true
        }
    },
    address: {
        type: DataTypes.TEXT
    },
    identificationNumber: {
        type: DataTypes.STRING(20),

    },
    insuranceNumber: {
        type: DataTypes.STRING(20)
    },
    emergencyContact: {
        type: DataTypes.STRING
    },
    emergencyPhone: {
        type: DataTypes.STRING(15)
    },
    bloodType: {
        type: DataTypes.ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')
    },
    allergies: {
        type: DataTypes.TEXT
    },
    medicalHistory: {
        type: DataTypes.TEXT
    },
    status: {
        type: DataTypes.ENUM('active', 'inactive'),
        defaultValue: 'active'
    }
}, {
    tableName: 'patients',
    timestamps: true
});

module.exports = Patient;