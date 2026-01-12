export const genderOptions = [
    { label: 'Nam', value: 'male' },
    { label: 'Nữ', value: 'female' },
    { label: 'Khác', value: 'other' }
];

export const bloodTypeOptions = [
    { label: 'A+', value: 'A+' },
    { label: 'A-', value: 'A-' },
    { label: 'B+', value: 'B+' },
    { label: 'B-', value: 'B-' },
    { label: 'AB+', value: 'AB+' },
    { label: 'AB-', value: 'AB-' },
    { label: 'O+', value: 'O+' },
    { label: 'O-', value: 'O-' }
];

export const validatePatientForm = (formData: any): string | null => {
    if (!formData.fullName?.trim()) {
        return 'Vui lòng nhập họ tên';
    }
    if (!formData.phoneNumber?.trim()) {
        return 'Vui lòng nhập số điện thoại';
    }
    if (!formData.dateOfBirth) {
        return 'Vui lòng chọn ngày sinh';
    }
    if (!formData.gender) {
        return 'Vui lòng chọn giới tính';
    }
    return null;
};