// models/SymptomDepartment.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SymptomDepartment = sequelize.define('SymptomDepartment', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    symptom: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: false // Cho phép cùng triệu chứng cho nhiều khoa
    },
    departmentId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'departments',
            key: 'id'
        }
    },
    priority: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
        validate: {
            min: 1,
            max: 5
        },
        comment: 'Độ ưu tiên (1-5), 5 là cao nhất'
    },
    synonyms: {
        type: DataTypes.TEXT,
        comment: 'Các từ đồng nghĩa, phân cách bằng dấu phẩy'
    }
}, {
    tableName: 'symptom_departments',
    timestamps: true
});

module.exports = SymptomDepartment;