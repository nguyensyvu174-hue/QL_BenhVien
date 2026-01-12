import { useState, useEffect } from 'react';
import { Alert, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import { useCurrentApp } from '@/context/app.context';
import { updatePatientAPI, updateUserAPI, uploadAvatarAPI } from '@/utils/api';
import { router } from 'expo-router';

export const usePatientUpdate = () => {
  const { appState, setAppState } = useCurrentApp();
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<any>(null);
  const [avatarChanged, setAvatarChanged] = useState(false);

  const [formData, setFormData] = useState<IPatientFormData>({
    username: '',
    fullName: '',
    email: '',
    phoneNumber: '',
    dateOfBirth: '',
    address: '',
    gender: '',
    identificationNumber: '',
    insuranceNumber: '',
    emergencyContact: '',
    emergencyPhone: '',
    bloodType: '',
    allergies: '',
    medicalHistory: '',
    avatar: ''
  });

  useEffect(() => {
    if (appState?.userData && appState?.patient) {
      const patient = appState.patient;
      const initialFormData: IPatientFormData = {
        username: appState.userData.username || '',
        fullName: patient.fullName || '',
        email: appState.userData.email || '',
        phoneNumber: patient.phoneNumber || '',
        dateOfBirth: patient.dateOfBirth || '',
        address: patient.address || '',
        gender: patient.gender || '',
        identificationNumber: patient.identificationNumber || '',
        insuranceNumber: patient.insuranceNumber || '',
        emergencyContact: patient.emergencyContact || '',
        emergencyPhone: patient.emergencyPhone || '',
        bloodType: patient.bloodType || '',
        allergies: patient.allergies || '',
        medicalHistory: patient.medicalHistory || '',
        avatar: appState.userData.avatar || ''
      };

      setFormData(initialFormData);
      setAvatar(appState.userData.avatar || null);
    }
  }, [appState]);

  const requestPermission = async (): Promise<boolean> => {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Cần quyền truy cập', 'Cần quyền truy cập thư viện ảnh để chọn ảnh đại diện');
        return false;
      }
    }
    return true;
  };

  const pickImage = async (): Promise<void> => {
    const hasPermission = await requestPermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: false,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const selectedImage = result.assets[0];
        setSelectedImage(selectedImage);
        setAvatar(selectedImage.uri);
        setAvatarChanged(true);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Lỗi', 'Không thể chọn ảnh');
    }
  };

  const takePhoto = async (): Promise<void> => {
    const hasPermission = await requestPermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: false,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const selectedImage = result.assets[0];
        setSelectedImage(selectedImage);
        setAvatar(selectedImage.uri);
        setAvatarChanged(true);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Lỗi', 'Không thể chụp ảnh');
    }
  };

  const showImagePickerOptions = (): void => {
    Alert.alert(
      'Chọn ảnh đại diện',
      'Bạn muốn chọn ảnh từ đâu?',
      [
        {
          text: 'Chụp ảnh mới',
          onPress: takePhoto
        },
        {
          text: 'Chọn từ thư viện',
          onPress: pickImage
        },
        {
          text: 'Hủy',
          style: 'cancel'
        }
      ]
    );
  };

  const uploadImage = async (image: any): Promise<string> => {
    try {
      const fileName = `avatar_${Date.now()}.jpg`;
      const formData = new FormData();

      formData.append('avatar', {
        uri: image.uri,
        type: 'image/jpeg',
        name: fileName,
      } as any);

      const response = await uploadAvatarAPI(formData);

      if (response.success) {
        return response.data.avatar;
      } else {
        throw new Error('Upload failed');
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      throw new Error(error.response?.data?.message || 'Không thể tải ảnh lên');
    }
  };

  const handleInputChange = (field: keyof IPatientFormData, value: string): void => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleDateChange = (event: any, selectedDate?: Date): void => {
    setShowDatePicker(false);
    if (selectedDate) {
      const formattedDate = selectedDate.toISOString().split('T')[0];
      handleInputChange('dateOfBirth', formattedDate);
    }
  };

  const validateForm = (): boolean => {
    if (!formData.fullName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập họ tên');
      return false;
    }
    if (!formData.phoneNumber.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập số điện thoại');
      return false;
    }
    if (!formData.dateOfBirth) {
      Alert.alert('Lỗi', 'Vui lòng chọn ngày sinh');
      return false;
    }
    if (!formData.gender) {
      Alert.alert('Lỗi', 'Vui lòng chọn giới tính');
      return false;
    }
    return true;
  };

  const handleUpdate = async (): Promise<void> => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const patientId = appState?.patient?.id;
      const userId = appState?.userData?.id;

      if (!patientId || !userId) {
        throw new Error('Không tìm thấy thông tin người dùng');
      }

      let newAvatarUrl = formData.avatar;

      if (avatarChanged && selectedImage) {
        newAvatarUrl = await uploadImage(selectedImage);
      }

      const patientUpdateData = {
        fullName: formData.fullName,
        phoneNumber: formData.phoneNumber,
        dateOfBirth: formData.dateOfBirth,
        address: formData.address,
        gender: formData.gender,
        identificationNumber: formData.identificationNumber,
        insuranceNumber: formData.insuranceNumber,
        emergencyContact: formData.emergencyContact,
        emergencyPhone: formData.emergencyPhone,
        bloodType: formData.bloodType,
        allergies: formData.allergies,
        medicalHistory: formData.medicalHistory
      };

      const userUpdateData = {
        username: formData.username,
        avatar: newAvatarUrl
      };

      const [patientResponse, userResponse] = await Promise.all([
        updatePatientAPI(patientId, patientUpdateData),
        updateUserAPI(userId, userUpdateData)
      ]);

      if (patientResponse.patient && userResponse.user) {
        if (setAppState) {
          setAppState({
            userData: {
              ...appState.userData,
              username: formData.username,
              email: formData.email,
              avatar: newAvatarUrl
            },
            patient: {
              ...appState.patient,
              ...patientUpdateData
            }
          });
        }

        setAvatarChanged(false);
        setSelectedImage(null);

        Alert.alert('Thành công', 'Cập nhật thông tin thành công', [
          {
            text: 'OK',
            onPress: () => router.back()
          }
        ]);
      }
    } catch (error: any) {
      console.error('Update error:', error);
      Alert.alert('Lỗi', error.message || 'Có lỗi xảy ra khi cập nhật thông tin');
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    showDatePicker,
    avatar,
    selectedImage,
    avatarChanged,
    formData,
    setShowDatePicker,
    handleInputChange,
    handleDateChange,
    handleUpdate,
    showImagePickerOptions,
    pickImage,
    takePhoto
  };
};