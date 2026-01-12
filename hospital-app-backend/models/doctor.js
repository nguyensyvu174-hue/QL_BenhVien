const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Doctor = sequelize.define('Doctor', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    fullName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    specialization: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.STRING,
        allowNull: false
    },
    // ↓↓↓ THÊM TRƯỜNG HÌNH ẢNH ↓↓↓
    image: {
        type: DataTypes.STRING,
        allowNull: true

    },
    avatar: {
        type: DataTypes.STRING,
        allowNull: true
    },
    // ↑↑↑ THÊM TRƯỜNG HÌNH ẢNH ↑↑↑
    qualification: {
        type: DataTypes.STRING
    },
    experience: {
        type: DataTypes.INTEGER
    },
    roomNumber: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: 'Số phòng làm việc của bác sĩ'
    },
    phoneNumber: {
        type: DataTypes.STRING(15)
    },
    email: {
        type: DataTypes.STRING,
        validate: {
            isEmail: true
        }
    },
    workingHours: {
        type: DataTypes.JSON,
        defaultValue: {
            monday: { start: "08:00", end: "17:00" },
            tuesday: { start: "08:00", end: "17:00" },
            wednesday: { start: "08:00", end: "17:00" },
            thursday: { start: "08:00", end: "17:00" },
            friday: { start: "08:00", end: "17:00" },
            saturday: { start: "08:00", end: "12:00" },
            sunday: null // Không làm việc
        }

    },
    availableDays: {
        type: DataTypes.JSON,
        defaultValue: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]
    },
    consultationFee: {
        type: DataTypes.DECIMAL(10, 2)
    },
    status: {
        type: DataTypes.ENUM('active', 'on_leave', 'inactive'),
        defaultValue: 'active'
    },
    averageRating: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 4.00,
        validate: {
            min: 1,
            max: 5
        }
    },
    totalReviews: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    ratingCount: {
        type: DataTypes.JSON,
        defaultValue: {
            1: 0,
            2: 0,
            3: 0,
            4: 0,
            5: 0
        }
    }
}, {
    tableName: 'doctors',
    timestamps: true
});

module.exports = Doctor;