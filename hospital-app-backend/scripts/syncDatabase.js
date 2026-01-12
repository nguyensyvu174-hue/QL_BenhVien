const syncDatabase = async () => {
    try {
        console.log('Đang đồng bộ database...');

        const options = {
            alter: true,       // Cập nhật bảng hiện có
            logging: console.log
        };

        await sequelize.sync(options);
        console.log('✅ Đồng bộ database thành công!');

        // Thêm dữ liệu mẫu
        await seedDatabase();
    } catch (error) {
        console.error('❌ Lỗi đồng bộ database:', error);
    }
};