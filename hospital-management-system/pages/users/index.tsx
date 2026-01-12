'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authAPI, verificationAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Download, Filter, Key, Copy, Check } from 'lucide-react';
import { toast } from 'react-toastify';
import UsersTable from '@/components/users/users-table';
import UserForm from '@/components/users/user-form';

export default function UsersPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<any>(null);
    const [filters, setFilters] = useState({
        role: '',
        status: '',
    });
    const [copiedCodes, setCopiedCodes] = useState<{ [key: string]: boolean }>({});
    const [userCodes, setUserCodes] = useState<{ [key: string]: any[] }>({});
    const [loadingCodes, setLoadingCodes] = useState<{ [key: string]: boolean }>({});

    const queryClient = useQueryClient();

    const { data: usersData, isLoading } = useQuery({
        queryKey: ['users', searchTerm, filters],
        queryFn: () => authAPI.getAll({
            search: searchTerm,
            status: filters.status,
        }),
    });

    const createMutation = useMutation({
        mutationFn: authAPI.register,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            toast.success('Thêm người dùng thành công');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Lỗi khi thêm người dùng');
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: any }) =>
            authAPI.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            toast.success('Cập nhật người dùng thành công');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Lỗi khi cập nhật người dùng');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => authAPI.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            toast.success('Xóa người dùng thành công');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Lỗi khi xóa người dùng');
        },
    });

    // CHỈ SỬ DỤNG API getCodesByUserId - XÓA CÁC API KHÁC
    const fetchUserCodes = async (userId: string) => {
        setLoadingCodes(prev => ({ ...prev, [userId]: true }));
        try {
            const response = await verificationAPI.getCodesByUserId(userId);
            setUserCodes(prev => ({
                ...prev,
                [userId]: response.codes || []
            }));
        } catch (error) {
            console.error('Error fetching codes:', error);
            toast.error('Không thể tải mã xác thực');
        } finally {
            setLoadingCodes(prev => ({ ...prev, [userId]: false }));
        }
    };

    // Hàm copy code
    const copyCode = (code: string, userId: string) => {
        navigator.clipboard.writeText(code);
        setCopiedCodes(prev => ({ ...prev, [userId]: true }));
        setTimeout(() => {
            setCopiedCodes(prev => ({ ...prev, [userId]: false }));
        }, 2000);
        toast.success('Đã sao chép mã');
    };

    // XÓA HÀM sendNewCode VÌ KHÔNG DÙNG API sendCode

    const handleCreate = () => {
        setEditingUser(null);
        setIsFormOpen(true);
    };

    const handleEdit = (user: any) => {
        setEditingUser(user);
        setIsFormOpen(true);
    };

    const handleView = (user: any) => {
        console.log('View user:', user);
    };

    const handleDelete = async (id: string) => {
        if (confirm('Bạn có chắc muốn xóa người dùng này?')) {
            try {
                await deleteMutation.mutateAsync(id);
            } catch (error) {
                // Error handling is done in mutation
            }
        }
    };

    const handleFormSubmit = async (data: any) => {
        try {
            if (editingUser) {
                await updateMutation.mutateAsync({ id: editingUser.id, data });
            } else {
                await createMutation.mutateAsync(data);
            }
            setIsFormOpen(false);
            setEditingUser(null);
        } catch (error) {
            // Error handling is done in mutation
        }
    };

    const handleFilterChange = (key: string, value: string) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const clearFilters = () => {
        setFilters({ role: '', status: '' });
        setSearchTerm('');
    };

    const users = usersData?.users || usersData?.rows || [];
    const totalCount = usersData?.totalUsers || usersData?.count || 0;

    // Hàm lấy mã mới nhất chưa sử dụng
    const getLatestValidCode = (codes: any[]) => {
        if (!codes || codes.length === 0) return null;

        const validCodes = codes.filter(code =>
            !code.isUsed && new Date(code.expiresAt) > new Date()
        );

        if (validCodes.length === 0) return null;

        // Sắp xếp theo thời gian tạo mới nhất
        return validCodes.sort((a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )[0];
    };

    // Hàm kiểm tra xem user có cần hiển thị mã xác thực không
    const shouldShowVerificationCode = (user: any) => {
        return user.status === 'inactive'; // Chỉ hiển thị khi tài khoản chưa active
    };

    // Hàm render nội dung cột mã xác thực
    const renderVerificationCodeColumn = (user: any) => {
        if (!shouldShowVerificationCode(user)) {
            return (
                <span className="text-sm text-gray-400 italic">
                    Đã kích hoạt
                </span>
            );
        }

        const userCodeList = userCodes[user.id] || [];
        const latestCode = getLatestValidCode(userCodeList);
        const isCodeLoading = loadingCodes[user.id];

        return (
            <div className="flex items-center space-x-2">
                {isCodeLoading ? (
                    <span className="text-sm text-gray-500">Đang tải...</span>
                ) : latestCode ? (
                    <div className="flex items-center space-x-2">
                        <code className="font-mono text-sm bg-yellow-100 text-yellow-800 px-2 py-1 rounded border">
                            {latestCode.code}
                        </code>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => copyCode(latestCode.code, user.id)}
                            title="Copy mã"
                        >
                            {copiedCodes[user.id] ? (
                                <Check className="w-3 h-3 text-green-600" />
                            ) : (
                                <Copy className="w-3 h-3" />
                            )}
                        </Button>
                    </div>
                ) : (
                    <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">Chưa tải mã</span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => fetchUserCodes(user.id)}
                            title="Tải mã xác thực"
                        >
                            <Key className="w-3 h-3" />
                        </Button>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Quản lý Người dùng</h1>
                    <p className="text-gray-600 mt-1">
                        Tổng cộng {totalCount} người dùng
                    </p>
                </div>
                <div className="flex space-x-3">
                    <Button variant="outline">
                        <Download className="w-4 h-4 mr-2" />
                        Xuất Excel
                    </Button>
                    <Button onClick={handleCreate}>
                        <Plus className="w-4 h-4 mr-2" />
                        Thêm Người dùng
                    </Button>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow">
                <div className="p-6 border-b">
                    <div className="flex flex-col lg:flex-row gap-4">
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    placeholder="Tìm kiếm theo tên, email..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>

                        <div className="flex space-x-3">
                            <select
                                value={filters.role}
                                onChange={(e) => handleFilterChange('role', e.target.value)}
                                className="border rounded-md px-3 py-2 text-sm"
                            >
                                <option value="">Tất cả vai trò</option>
                                <option value="patient">Bệnh nhân</option>
                                <option value="doctor">Bác sĩ</option>
                                <option value="admin">Quản trị viên</option>
                            </select>

                            <select
                                value={filters.status}
                                onChange={(e) => handleFilterChange('status', e.target.value)}
                                className="border rounded-md px-3 py-2 text-sm"
                            >
                                <option value="">Tất cả trạng thái</option>
                                <option value="active">Hoạt động</option>
                                <option value="inactive">Ngừng hoạt động</option>
                            </select>

                            <Button
                                variant="outline"
                                onClick={clearFilters}
                                className="flex items-center"
                            >
                                <Filter className="w-4 h-4 mr-2" />
                                Xóa bộ lọc
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="p-6">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Tên người dùng
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Email
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Vai trò
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Mã xác thực
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Trạng thái
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-4 text-center">
                                            Đang tải...
                                        </td>
                                    </tr>
                                ) : users.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-4 text-center">
                                            Không có người dùng nào
                                        </td>
                                    </tr>
                                ) : (
                                    users.map((user: any) => (
                                        <tr key={user.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {user.username}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-500">
                                                    {user.email}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex px-2 text-xs font-semibold rounded-full ${user.role === 'admin'
                                                        ? 'bg-red-100 text-red-800'
                                                        : user.role === 'doctor'
                                                            ? 'bg-blue-100 text-blue-800'
                                                            : 'bg-green-100 text-green-800'
                                                    }`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {renderVerificationCodeColumn(user)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex px-2 text-xs font-semibold rounded-full ${user.status === 'active'
                                                        ? 'bg-green-100 text-green-800'
                                                        : user.status === 'inactive'
                                                            ? 'bg-yellow-100 text-yellow-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {user.status === 'active' ? 'Đã kích hoạt' :
                                                        user.status === 'inactive' ? 'Chưa kích hoạt' :
                                                            user.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleEdit(user)}
                                                >
                                                    Sửa
                                                </Button>
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={() => handleDelete(user.id)}
                                                >
                                                    Xóa
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {isFormOpen && (
                <UserForm
                    user={editingUser}
                    isOpen={isFormOpen}
                    onClose={() => {
                        setIsFormOpen(false);
                        setEditingUser(null);
                    }}
                    onSubmit={handleFormSubmit}
                />
            )}
        </div>
    );
}