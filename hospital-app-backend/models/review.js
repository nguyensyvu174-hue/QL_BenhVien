const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Review = sequelize.define('Review', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    doctorId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'doctors',
            key: 'id'
        }
    },
    patientId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'patients',
            key: 'id'
        }
    },
    appointmentId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'appointments',
            key: 'id'
        }
    },
    rating: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1,
            max: 5
        },
        defaultValue: 4 // Giá trị mặc định 4 sao
    },
    comment: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    isAnonymous: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    status: {
        type: DataTypes.ENUM('pending', 'approved', 'rejected'),
        defaultValue: 'approved'
    }
}, {
    tableName: 'reviews',
    timestamps: true,
    indexes: [
        {
            fields: ['doctorId']
        },
        {
            fields: ['patientId']
        },
        {
            fields: ['doctorId', 'patientId']
        }
    ]
});

module.exports = Review;