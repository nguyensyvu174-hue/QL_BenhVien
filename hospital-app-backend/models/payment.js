const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Payment = sequelize.define('Payment', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    type: {
        type: DataTypes.STRING,
        defaultValue: 'appointment_booking'
    },
    patientId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    doctorId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    departmentId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    appointmentDate: {
        type: DataTypes.DATEONLY
    },
    appointmentTime: {
        type: DataTypes.STRING
    },
    reason: {
        type: DataTypes.TEXT
    },
    notes: {
        type: DataTypes.TEXT
    },
    cancelledAt: {
        type: DataTypes.DATE
    },

    appointmentId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'appointments',
            key: 'id'
        }
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    paymentMethod: {
        type: DataTypes.ENUM('momo', 'zalopay', 'vnpay', 'banking', 'cash'),
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded'),
        defaultValue: 'pending'
    },
    transactionId: {
        type: DataTypes.STRING,
        allowNull: true,

    },
    paidAt: {
        type: DataTypes.DATE,
        allowNull: true
    },
    refundedAt: {
        type: DataTypes.DATE,
        allowNull: true
    },
    refundReason: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    paymentDetails: {
        type: DataTypes.JSON,
        allowNull: true
    }
}, {
    tableName: 'payments',
    timestamps: true,
    indexes: [
        {
            fields: ['appointmentId']
        },
        {
            fields: ['transactionId']
        },
        {
            fields: ['status']
        },
        {
            fields: ['createdAt']
        }
    ]
});

module.exports = Payment;