const express = require('express');
const router = express.Router();
const { verifyCode, resendVerificationCode, getAllVerificationCodes,
    getVerificationCodesByUserId, sendVerificationEmail } = require('../controllers/verificationController');

router.post('/verify', verifyCode);
router.post('/resend', resendVerificationCode);
// Admin routes
router.get('/codes', getAllVerificationCodes);
router.get('/codes/user/:userId', getVerificationCodesByUserId);
router.post('/send', sendVerificationEmail);
module.exports = router;