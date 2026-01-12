const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const VerificationCode = sequelize.define('VerificationCode', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            isEmail: true
        }
    },
    code: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    type: {
        type: DataTypes.ENUM('registration', 'password_reset'),
        allowNull: false,
        defaultValue: 'registration'
    },
    expiresAt: {
        type: DataTypes.DATE,
        allowNull: false
    },
    isUsed: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    tableName: 'verification_codes',
    timestamps: true,
    indexes: [
        {
            fields: ['email', 'type']
        },
        {
            fields: ['expiresAt']
        }
    ]
});

// Xóa các code hết hạn
VerificationCode.cleanExpiredCodes = async function () {
    return this.destroy({
        where: {
            expiresAt: {
                [sequelize.Sequelize.Op.lt]: new Date()
            }
        }
    });
};

module.exports = VerificationCode;