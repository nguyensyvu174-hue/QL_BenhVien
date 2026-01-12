import * as Yup from 'yup';

export const loginValidationSchema = Yup.object({
    email: Yup.string()
        .email('Email không hợp lệ')
        .required('Vui lòng nhập email'),
    password: Yup.string()
        .min(6, 'Mật khẩu phải có ít nhất 6 ký tự')
        .required('Vui lòng nhập mật khẩu'),
});

export const registerValidationSchema = Yup.object({
    fullName: Yup.string()
        .min(2, 'Họ tên phải có ít nhất 2 ký tự')
        .max(50, 'Họ tên không được vượt quá 50 ký tự')
        .required('Vui lòng nhập họ và tên'),
    email: Yup.string()
        .email('Email không hợp lệ')
        .required('Vui lòng nhập email'),

    password: Yup.string()
        .min(6, 'Mật khẩu phải có ít nhất 6 ký tự')

        .required('Vui lòng nhập mật khẩu'),

});
// Schema cho cập nhật thông tin bệnh nhân (không có password)
export const updatePatientInfoValidationSchema = Yup.object({

    gender: Yup.string()
        .oneOf(['male', 'female', 'other'], 'Giới tính không hợp lệ')
        .required('Giới tính là bắt buộc'),
    dateOfBirth: Yup.string()
        .matches(/^\d{4}-\d{2}-\d{2}$/, 'Định dạng ngày sinh phải là YYYY-MM-DD')
        .test('is-valid-date', 'Ngày sinh không hợp lệ', (value) => {
            if (!value) return false;
            const date = new Date(value);
            return !isNaN(date.getTime());
        })
        .required('Ngày sinh là bắt buộc'),
    phoneNumber: Yup.string()
        .matches(/^[0-9]{10,15}$/, 'Số điện thoại phải có từ 10-15 chữ số')
        .required('Số điện thoại là bắt buộc'),
    address: Yup.string()
        .min(5, 'Địa chỉ phải có ít nhất 5 ký tự'),
    // .required('Địa chỉ là bắt buộc'),
    identificationNumber: Yup.string()
        .matches(/^[0-9]{9,12}$/, 'Số CMND/CCCD phải có từ 9-12 chữ số'),
    //  .required('Số CMND/CCCD là bắt buộc'),
    insuranceNumber: Yup.string()
        .matches(/^[A-Z0-9]{10,15}$/, 'Số thẻ BHYT không hợp lệ'),
    // .required('Số thẻ BHYT là bắt buộc'),
    bloodType: Yup.string()
        .oneOf(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], 'Nhóm máu không hợp lệ'),
    // .required('Nhóm máu là bắt buộc'),
    emergencyContact: Yup.string()
        .min(2, 'Tên người liên hệ phải có ít nhất 2 ký tự'),
    //.required('Tên người liên hệ khẩn cấp là bắt buộc'),
    emergencyPhone: Yup.string()
        .matches(/^[0-9]{10,15}$/, 'Số điện thoại khẩn cấp phải có từ 10-15 chữ số'),
    //.required('Số điện thoại khẩn cấp là bắt buộc'),
    allergies: Yup.string()
        .max(500, 'Thông tin dị ứng không được vượt quá 500 ký tự')
        .nullable(),
    medicalHistory: Yup.string()
        .max(1000, 'Tiền sử bệnh không được vượt quá 1000 ký tự')
        .nullable(),
});