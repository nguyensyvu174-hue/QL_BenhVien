const express = require('express');
const router = express.Router();
const { register, login, getProfile, getAllUsers,
    updateUser,
    deleteUser, getAccount, changePassword,
    sendPasswordResetCode,
    verifyPasswordResetCode,
    resetPasswordWithToken,
    resendPasswordResetCode,
    updateAvatar, uploadAvatar, uploadAvatarPublic
} = require('../controllers/authController');

const { validateUser } = require('../middleware/validation');
const { authenticate, authorize } = require('../middleware/auth');
const { upload } = require('../utils/imageService');
router.post('/register', validateUser, register);
router.post('/login', login);
router.post('/forgot-password', sendPasswordResetCode);
router.post('/verify-reset-code', verifyPasswordResetCode);
router.post('/reset-password', resetPasswordWithToken);
router.post('/resend-reset-code', resendPasswordResetCode);
router.put('/avatar/upload', authenticate, upload.single('avatar'), uploadAvatar);
// Trong file routes
router.post('/upload-avatar-public', upload.single('avatar'), uploadAvatarPublic);
router.put('/avatar', authenticate, updateAvatar);
router.get('/account', authenticate, getAccount);
router.get('/profile', authenticate, getProfile);
router.put('/change-password', authenticate, changePassword);
router.put('/users/:id', authenticate, updateUser);
// Admin routes (chỉ admin mới có quyền truy cập)
router.use(authenticate);
router.get('/users', authorize('admin'), getAllUsers);


router.delete('/users/:id', authorize('admin'), deleteUser);

module.exports = router;