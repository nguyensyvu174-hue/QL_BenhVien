const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { testConnection } = require('./config/database');
const { sequelize } = require('./models');

// Import routes
const authRoutes = require('./routes/auth');
const patientRoutes = require('./routes/patients');
const doctorRoutes = require('./routes/doctors');
const departmentRoutes = require('./routes/departments');
const appointmentRoutes = require('./routes/appointments');
const medicalRecordRoutes = require('./routes/medicalRecords');
const verificationRoutes = require('./routes/verification');
const dashboardRoutes = require('./routes/dashboard');
const paymentRoutes = require('./routes/payments'); // Thêm route thanh toán
const reviewRoutes = require('./routes/review');
const aiAssistant = require('./routes/aiAssistant')
// Thêm các routes khác khi cần

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
// CORS configuration
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Thêm middleware phục vụ file tĩnh
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// Routes
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/medical-records', medicalRecordRoutes);
app.use('/api/verification', verificationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/review', reviewRoutes);
app.use('/api/ai', aiAssistant);
// Sử dụng route thanh toán
// Thêm các routes khác khi cần
// API endpoint cho thanh toán

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ message: 'Server is running' });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});
// Xóa codes hết hạn mỗi giờ
setInterval(async () => {
    try {
        const { VerificationCode } = require('./models');
        await VerificationCode.cleanExpiredCodes();
        console.log(`Cleaned up  expired verification codes`);
    } catch (error) {
        console.error('Error cleaning verification codes:', error);
    }
}, 60 * 60 * 1000); // Mỗi giờ

// Khởi động server
const startServer = async () => {
    try {
        // Test database connection
        await testConnection();

        // Sync database
        await sequelize.sync({ alter: true });
        console.log('Database synced successfully');

        // Start server
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Unable to start server:', error);
        process.exit(1);
    }
};

startServer();