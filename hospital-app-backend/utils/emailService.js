const nodemailer = require('nodemailer');
require('dotenv').config();

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const sendVerificationCode = async (email, code, username) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Mã xác nhận đăng ký tài khoản - Bệnh viện',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2c5aa0;">Xác nhận đăng ký tài khoản</h2>
          <p>Xin chào <strong>${username}</strong>,</p>
          <p>Cảm ơn bạn đã đăng ký tài khoản tại hệ thống đặt lịch khám bệnh viện.</p>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; text-align: center; margin: 20px 0;">
            <h3 style="color: #2c5aa0; margin: 0;">Mã xác nhận của bạn</h3>
            <div style="font-size: 32px; font-weight: bold; color: #2c5aa0; letter-spacing: 5px; margin: 15px 0;">
              ${code}
            </div>
            <p style="color: #6c757d; margin: 0;">Mã có hiệu lực trong 15 phút</p>
          </div>
          
          <p>Nếu bạn không yêu cầu mã xác nhận này, vui lòng bỏ qua email này.</p>
          <p>Trân trọng,<br>Đội ngũ hỗ trợ Bệnh viện</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return true;
  } catch (error) {
    console.error('Error sending verification email:', error);
    return false;
  }
};

const sendAppointmentConfirmation = async (patientEmail, appointmentDetails) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: patientEmail,
      subject: 'Xác nhận lịch hẹn khám bệnh',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2c5aa0;">Xác nhận lịch hẹn khám bệnh</h2>
          <p>Kính gửi Quý khách,</p>
          <p>Lịch hẹn khám bệnh của bạn đã được đặt thành công với thông tin sau:</p>
          
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd; background-color: #f9f9f9; width: 30%;"><strong>Mã hẹn:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${appointmentDetails.id}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd; background-color: #f9f9f9;"><strong>Bác sĩ:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${appointmentDetails.doctorName}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd; background-color: #f9f9f9;"><strong>Khoa:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${appointmentDetails.department}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd; background-color: #f9f9f9;"><strong>Ngày hẹn:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${appointmentDetails.date}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd; background-color: #f9f9f9;"><strong>Giờ hẹn:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${appointmentDetails.time}</td>
            </tr>
              <tr>
              <td style="padding: 10px; border: 1px solid #ddd; background-color: #f9f9f9;"><strong>Địa Chỉ:</strong></td>
              <td style="padding: 10px; border: 1px solid #ddd;">Số 12,Đường Hoàng Diệu,Quận Hai Bà Trưng,Hà Nội </td>
            </tr>
          </table>
          
          <p>Vui lòng có mặt tại bệnh viện trước 15 phút để làm thủ tục.</p>
          <p>Trân trọng,<br>Phòng khám Đa khoa Chính Linh</p>
        </div>
      `,
    };
    await transporter.sendMail(mailOptions);

    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};


const sendMedicalRecordToPatient = async (patientEmail, medicalRecordData, patientName) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: patientEmail,
      subject: 'Thông tin hồ sơ bệnh án - Bệnh viện',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 700px; margin: 0 auto; background-color: #f9f9f9; padding: 20px;">
          <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h2 style="color: #2c5aa0; margin: 0;">THÔNG TIN HỒ SƠ BỆNH ÁN</h2>
              <p style="color: #666; margin: 5px 0;">Bệnh viện Đa khoa Chính Linh</p>
            </div>
            
            <div style="margin-bottom: 20px;">
              <h3 style="color: #2c5aa0; border-bottom: 2px solid #2c5aa0; padding-bottom: 10px;">Thông tin bệnh nhân</h3>
              <p><strong>Họ tên:</strong> ${patientName}</p>
              <p><strong>Mã hồ sơ:</strong> ${medicalRecordData.id}</p>
              <p><strong>Ngày tạo:</strong> ${new Date(medicalRecordData.createdAt).toLocaleDateString('vi-VN')}</p>
            </div>

            <div style="margin-bottom: 20px;">
              <h3 style="color: #2c5aa0; border-bottom: 2px solid #2c5aa0; padding-bottom: 10px;">Thông tin khám bệnh</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd; background-color: #f8f9fa; width: 30%;"><strong>Bác sĩ điều trị:</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${medicalRecordData.Doctor.fullName}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd; background-color: #f8f9fa;"><strong>Chuyên khoa:</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${medicalRecordData.Doctor.specialization}</td>
                </tr>
                ${medicalRecordData.Appointment ? `
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd; background-color: #f8f9fa;"><strong>Ngày khám:</strong></td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${medicalRecordData.Appointment.appointmentDate}</td>
                </tr>
                ` : ''}
              </table>
            </div>

            <div style="margin-bottom: 20px;">
              <h3 style="color: #2c5aa0; border-bottom: 2px solid #2c5aa0; padding-bottom: 10px;">Triệu chứng</h3>
              <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; border-left: 4px solid #2c5aa0;">
                ${medicalRecordData.symptoms ? medicalRecordData.symptoms.replace(/\n/g, '<br>') : 'Không có thông tin'}
              </div>
            </div>

            <div style="margin-bottom: 20px;">
              <h3 style="color: #2c5aa0; border-bottom: 2px solid #2c5aa0; padding-bottom: 10px;">Chẩn đoán</h3>
              <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; border-left: 4px solid #ffc107;">
                ${medicalRecordData.diagnosis ? medicalRecordData.diagnosis.replace(/\n/g, '<br>') : 'Không có thông tin'}
              </div>
            </div>

            ${medicalRecordData.prescription ? `
            <div style="margin-bottom: 20px;">
              <h3 style="color: #2c5aa0; border-bottom: 2px solid #2c5aa0; padding-bottom: 10px;">Đơn thuốc</h3>
              <div style="background-color: #d1ecf1; padding: 15px; border-radius: 5px; border-left: 4px solid #0c5460;">
                ${medicalRecordData.prescription.replace(/\n/g, '<br>')}
              </div>
            </div>
            ` : ''}

            ${medicalRecordData.tests || medicalRecordData.testResults ? `
            <div style="margin-bottom: 20px;">
              <h3 style="color: #2c5aa0; border-bottom: 2px solid #2c5aa0; padding-bottom: 10px;">Xét nghiệm & Kết quả</h3>
              ${medicalRecordData.tests ? `
              <p><strong>Xét nghiệm thực hiện:</strong></p>
              <div style="background-color: #e2e3e5; padding: 10px; border-radius: 5px; margin-bottom: 10px;">
                ${medicalRecordData.tests.replace(/\n/g, '<br>')}
              </div>
              ` : ''}
              ${medicalRecordData.testResults ? `
              <p><strong>Kết quả:</strong></p>
              <div style="background-color: #e2e3e5; padding: 10px; border-radius: 5px;">
                ${medicalRecordData.testResults.replace(/\n/g, '<br>')}
              </div>
              ` : ''}
            </div>
            ` : ''}

            ${medicalRecordData.followUpDate ? `
            <div style="margin-bottom: 20px;">
              <h3 style="color: #2c5aa0; border-bottom: 2px solid #2c5aa0; padding-bottom: 10px;">Lịch tái khám</h3>
              <div style="background-color: #d4edda; padding: 15px; border-radius: 5px; text-align: center; border-left: 4px solid #28a745;">
                <strong style="color: #155724; font-size: 16px;">
                  Ngày tái khám: ${new Date(medicalRecordData.followUpDate).toLocaleDateString('vi-VN')}
                </strong>
              </div>
            </div>
            ` : ''}

            ${medicalRecordData.notes ? `
            <div style="margin-bottom: 20px;">
              <h3 style="color: #2c5aa0; border-bottom: 2px solid #2c5aa0; padding-bottom: 10px;">Ghi chú của bác sĩ</h3>
              <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; font-style: italic;">
                ${medicalRecordData.notes.replace(/\n/g, '<br>')}
              </div>
            </div>
            ` : ''}

            <div style="margin-top: 30px; padding: 20px; background-color: #f8f9fa; border-radius: 5px; text-align: center;">
              <p style="margin: 0; color: #666; font-size: 14px;">
                <strong>Lưu ý:</strong> Đây là thông tin hồ sơ bệnh án điện tử.<br>
                Vui lòng mang theo thông tin này khi tái khám.<br>
                Mọi thắc mắc xin liên hệ: 0337582369
              </p>
            </div>

            <div style="margin-top: 20px; text-align: center; color: #999; font-size: 12px;">
              <p>© ${new Date().getFullYear()} Bệnh viện Đa khoa Chính Linh. All rights reserved.</p>
            </div>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return true;
  } catch (error) {
    console.error('Error sending medical record email:', error);
    return false;
  }
};
const sendPasswordReset = async (email, code) => {
  try {
    const transporter = createTransporter();



    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Đặt Lại Mật Khẩu - Phòng Khám Đa Khoa Chính Linh',
      html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #2c5aa0;">Đặt Lại Mật Khẩu</h2>
                    <p>Bạn đã yêu cầu đặt lại mật khẩu cho tài khoản của mình.</p>
                    <p>Vui lòng sử dụng mã code bên dưới trong ứng dụng để đặt lại mật khẩu:</p>
                    
                    <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; text-align: center; margin: 20px 0;">
                        <h3 style="color: #2c5aa0; margin: 0;">Mã Đặt Lại Mật Khẩu</h3>
                        <div style="font-size: 24px; font-weight: bold; color: #2c5aa0; letter-spacing: 3px; margin: 15px 0; padding: 10px; background-color: white; border-radius: 5px;">
                            ${code}
                        </div>
                        <p style="color: #6c757d; margin: 0;">Mã có hiệu lực trong 1 giờ</p>
                    </div>
                    
                   
                    <p>Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.</p>
                    <p>Trân trọng,<br>Đội ngũ hỗ trợ Phòng khám Đa Khoa Chính Linh</p>
                </div>
            `,
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Error sending password reset email:', error);
    return false;
  }
};

module.exports = {
  sendAppointmentConfirmation,
  sendPasswordReset,
  sendVerificationCode,
  sendMedicalRecordToPatient

};