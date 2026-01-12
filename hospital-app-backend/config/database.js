const { Sequelize } = require('sequelize');
require('dotenv').config();

// Xử lý trường hợp không có mật khẩu
const dbPassword = process.env.DB_PASSWORD || '';

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    dbPassword,  // Có thể là chuỗi rỗng
    {
        host: process.env.DB_HOST,
        dialect: 'mysql',
        logging: false,
        pool: {
            max: 10,
            min: 0,
            acquire: 30000,
            idle: 10000
        },
        dialectOptions: {
            // Thêm options để xử lý kết nối không mật khẩu
            connectTimeout: 60000
        }
    }
);

const testConnection = async () => {
    try {
        await sequelize.authenticate();
        console.log('Kết nối database thành công.');
    } catch (error) {
        console.error('Không thể kết nối database:', error);

        // Gợi ý khắc phục lỗi
        if (error.original && error.original.code === 'ER_ACCESS_DENIED_ERROR') {
            console.log('\n=== GỢI Ý KHẮC PHỤC ===');
            console.log('1. Kiểm tra user MySQL có tồn tại không');
            console.log('2. Kiểm tra quyền của user');
            console.log('3. Thử tạo user mới:');
            console.log('   CREATE USER \'hospital_user\'@\'localhost\' IDENTIFIED BY \'password\';');
            console.log('   GRANT ALL PRIVILEGES ON hospital_db.* TO \'hospital_user\'@\'localhost\';');
            console.log('   FLUSH PRIVILEGES;');
        }
    }
};

module.exports = { sequelize, testConnection };