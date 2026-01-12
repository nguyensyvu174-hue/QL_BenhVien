'use client';

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, Eye, MoreHorizontal } from 'lucide-react';
import { User } from '@/types';
import { formatDate } from '@/lib/utils';

interface UsersTableProps {
    users: User[];
    loading: boolean;
    onEdit: (user: User) => void;
    onDelete: (id: string) => void;
    onView?: (user: User) => void;
}

export default function UsersTable({
    users,
    loading,
    onEdit,
    onDelete,
    onView,
}: UsersTableProps) {
    if (loading) {
        return (
            <div className="animate-pulse space-y-4">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex space-x-4">
                        <div className="h-4 bg-gray-200 rounded flex-1"></div>
                        <div className="h-4 bg-gray-200 rounded flex-1"></div>
                        <div className="h-4 bg-gray-200 rounded flex-1"></div>
                        <div className="h-4 bg-gray-200 rounded flex-1"></div>
                    </div>
                ))}
            </div>
        );
    }

    if (users.length === 0) {
        return (
            <div className="text-center py-8">
                <p className="text-gray-500">Không có người dùng nào</p>
            </div>
        );
    }

    const getRoleBadge = (role: string) => {
        const baseClasses = 'px-2 py-1 rounded-full text-xs font-medium';

        switch (role) {
            case 'admin':
                return `${baseClasses} bg-red-100 text-red-800`;
            case 'doctor':
                return `${baseClasses} bg-blue-100 text-blue-800`;
            case 'patient':
                return `${baseClasses} bg-green-100 text-green-800`;
            default:
                return `${baseClasses} bg-gray-100 text-gray-800`;
        }
    };

    const getRoleLabel = (role: string) => {
        switch (role) {
            case 'admin':
                return 'Quản trị viên';
            case 'doctor':
                return 'Bác sĩ';
            case 'patient':
                return 'Bệnh nhân';
            default:
                return role;
        }
    };

    const getStatusBadge = (status: string) => {
        const baseClasses = 'px-2 py-1 rounded-full text-xs font-medium';

        switch (status) {
            case 'active':
                return `${baseClasses} bg-green-100 text-green-800`;
            case 'inactive':
                return `${baseClasses} bg-red-100 text-red-800`;
            default:
                return `${baseClasses} bg-gray-100 text-gray-800`;
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'active':
                return 'Hoạt động';
            case 'inactive':
                return 'Ngừng hoạt động';
            default:
                return status;
        }
    };

    const formatLastLogin = (lastLogin: string | null) => {
        if (!lastLogin) return 'Chưa đăng nhập';
        return formatDate(lastLogin);
    };

    return (
        <div className="overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Tên người dùng</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Vai trò</TableHead>
                        <TableHead>Trạng thái</TableHead>
                        <TableHead>Đăng nhập cuối</TableHead>
                        <TableHead>Ngày tạo</TableHead>
                        <TableHead className="text-right">Thao tác</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.map((user) => (
                        <TableRow key={user.id} className="hover:bg-gray-50">
                            <TableCell className="font-medium">
                                <div>
                                    <div className="font-semibold text-gray-900">
                                        {user.username}
                                    </div>
                                    {user.profileId && (
                                        <div className="text-sm text-gray-500">
                                            Profile ID: {user.profileId}
                                        </div>
                                    )}
                                </div>
                            </TableCell>

                            <TableCell>
                                <div className="text-gray-900">{user.email}</div>
                            </TableCell>

                            <TableCell>
                                <span className={getRoleBadge(user.role)}>
                                    {getRoleLabel(user.role)}
                                </span>
                            </TableCell>

                            <TableCell>
                                <span className={getStatusBadge(user.status)}>
                                    {getStatusLabel(user.status)}
                                </span>
                            </TableCell>



                            <TableCell>
                                <div className="text-sm text-gray-900">
                                    {formatDate(user.createdAt)}
                                </div>
                            </TableCell>

                            <TableCell className="text-right">
                                <div className="flex justify-end space-x-2">
                                    {onView && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => onView(user)}
                                            title="Xem chi tiết"
                                        >
                                            <Eye className="w-4 h-4" />
                                        </Button>
                                    )}

                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onEdit(user)}
                                        title="Chỉnh sửa"
                                    >
                                        <Edit className="w-4 h-4" />
                                    </Button>

                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onDelete(user.id)}
                                        title="Xóa"
                                        className="text-red-600 hover:text-red-900 hover:bg-red-50"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>

                                    <Button
                                        variant="outline"
                                        size="sm"
                                        title="Tùy chọn"
                                    >
                                        <MoreHorizontal className="w-4 h-4" />
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>

            {/* Pagination Info */}
            {users.length > 0 && (
                <div className="mt-4 flex items-center justify-between text-sm text-gray-700">
                    <div>
                        Hiển thị {users.length} người dùng
                    </div>
                    <div className="flex space-x-2">
                        <Button variant="outline" size="sm" disabled>
                            Trước
                        </Button>
                        <Button variant="outline" size="sm">
                            Sau
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}