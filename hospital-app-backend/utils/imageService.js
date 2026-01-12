const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Đảm bảo thư mục uploads tồn tại
const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Cấu hình storage cho multer
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Tạo tên file unique
        const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

// Filter file
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Chỉ chấp nhận file ảnh!'), false);
    }
};

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    },
    fileFilter: fileFilter
});

// Hàm upload ảnh - TRẢ VỀ ĐƯỜNG DẪN ĐÚNG
const uploadImage = async (file) => {
    try {
        // Trả về đường dẫn URL đầy đủ hoặc đường dẫn tuyệt đối
        const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
        const imageUrl = `${baseUrl}/uploads/${file.filename}`;

        return {
            url: imageUrl,
            path: `/uploads/${file.filename}`,
            filename: file.filename
        };
    } catch (error) {
        throw new Error(`Upload image failed: ${error.message}`);
    }
};

// Hàm xóa ảnh
const deleteImage = async (imageUrl) => {
    try {
        // Extract filename từ URL
        const filename = path.basename(imageUrl);
        const filePath = path.join(uploadDir, filename);

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            return true;
        }
        return false;
    } catch (error) {

        return false;
    }
};

module.exports = {
    upload,
    uploadImage,
    deleteImage
};