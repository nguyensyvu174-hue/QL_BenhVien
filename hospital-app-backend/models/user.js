const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    username: {
        type: DataTypes.STRING,
        allowNull: false,

    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,

        validate: {
            isEmail: true
        }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            len: [6, 100]
        }
    },
    avatar: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: 'URL hoặc path đến ảnh đại diện'
    },
    role: {
        type: DataTypes.ENUM('admin', 'doctor', 'nurse', 'receptionist', 'patient'),
        allowNull: true,
        defaultValue: 'patient'
    },
    profileId: {
        type: DataTypes.INTEGER,
        comment: 'ID của bác sĩ hoặc bệnh nhân tương ứng'
    },
    status: {
        type: DataTypes.ENUM('active', 'inactive'),
        defaultValue: 'active'
    },
    lastLogin: {
        type: DataTypes.DATE
    }
}, {
    tableName: 'users',
    timestamps: true,
    // ↓↓↓ XÓA HOẶC GIẢM BỚT indexes ↓↓↓

    hooks: {
        beforeSave: async (user) => {
            if (user.changed('password')) {
                user.password = await bcrypt.hash(user.password, 10);
            }
        }
    }
});

User.prototype.comparePassword = function (password) {
    return bcrypt.compare(password, this.password);
};

module.exports = User;