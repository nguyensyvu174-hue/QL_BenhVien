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
import { Patient } from '@/types';
import { formatDate } from '@/lib/utils';

interface PatientsTableProps {
    patients: Patient[];
    loading: boolean;
    onEdit: (patient: Patient) => void;
    onDelete: (id: string) => void;
    onView?: (patient: Patient) => void;
}

export default function PatientsTable({
    patients,
    loading,
    onEdit,
    onDelete,
    onView,
}: PatientsTableProps) {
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

    if (patients.length === 0) {
        return (
            <div className="text-center py-8">
                <p className="text-gray-500">Không có bệnh nhân nào</p>
            </div>
        );
    }

    const getGenderLabel = (gender: string) => {
        switch (gender) {
            case 'male':
                return 'Nam';
            case 'female':
                return 'Nữ';
            default:
                return 'Khác';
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

    return (
        <div className="overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Họ tên</TableHead>
                        <TableHead>Số điện thoại</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Giới tính</TableHead>
                        <TableHead>Ngày sinh</TableHead>
                        <TableHead>Trạng thái</TableHead>
                        <TableHead className="text-right">Thao tác</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {patients.map((patient) => (
                        <TableRow key={patient.id} className="hover:bg-gray-50">
                            <TableCell className="font-medium">
                                <div>
                                    <div className="font-semibold text-gray-900">
                                        {patient.fullName}
                                    </div>
                                    {patient.identificationNumber && (
                                        <div className="text-sm text-gray-500">
                                            ID: {patient.identificationNumber}
                                        </div>
                                    )}
                                </div>
                            </TableCell>

                            <TableCell>
                                <div className="text-gray-900">{patient.phoneNumber}</div>
                            </TableCell>

                            <TableCell>
                                <div className="text-gray-600">
                                    {patient.email || '-'}
                                </div>
                            </TableCell>

                            <TableCell>
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                    {getGenderLabel(patient.gender)}
                                </span>
                            </TableCell>

                            <TableCell>
                                <div className="text-sm text-gray-900">
                                    {formatDate(patient.dateOfBirth)}
                                </div>
                                <div className="text-xs text-gray-500">
                                    {Math.floor((new Date().getTime() - new Date(patient.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))} tuổi
                                </div>
                            </TableCell>

                            <TableCell>
                                <span className={getStatusBadge(patient.status)}>
                                    {getStatusLabel(patient.status)}
                                </span>
                            </TableCell>

                            <TableCell className="text-right">
                                <div className="flex justify-end space-x-2">
                                    {onView && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => onView(patient)}
                                            title="Xem chi tiết"
                                        >
                                            <Eye className="w-4 h-4" />
                                        </Button>
                                    )}

                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onEdit(patient)}
                                        title="Chỉnh sửa"
                                    >
                                        <Edit className="w-4 h-4" />
                                    </Button>

                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onDelete(patient.id)}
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
            {patients.length > 0 && (
                <div className="mt-4 flex items-center justify-between text-sm text-gray-700">
                    <div>
                        Hiển thị {patients.length} bệnh nhân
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