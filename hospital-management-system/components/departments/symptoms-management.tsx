// components/departments/symptoms-management.tsx
'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/selectSym';
import { Plus, Trash2, Search, Stethoscope } from 'lucide-react';
import { toast } from 'react-toastify';

interface Symptom {
    id?: string;
    symptom: string;
    priority: number;
    synonyms?: string;
    departmentId: string;
}

interface SymptomsManagementProps {
    department: any;
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

// API functions for symptoms management
const symptomsAPI = {
    getDepartmentSymptoms: async (departmentId: string) => {
        const response = await fetch(`/api/departments/${departmentId}/symptoms`);
        if (!response.ok) throw new Error('Failed to fetch symptoms');
        return response.json();
    },

    addSymptom: async (departmentId: string, data: Omit<Symptom, 'id'>) => {
        const response = await fetch(`/api/departments/${departmentId}/symptoms`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error('Failed to add symptom');
        return response.json();
    },

    removeSymptom: async (departmentId: string, symptomId: string) => {
        const response = await fetch(`/api/departments/${departmentId}/symptoms/${symptomId}`, {
            method: 'DELETE',
        });
        if (!response.ok) throw new Error('Failed to remove symptom');
        return response.json();
    },
};

export default function SymptomsManagement({ department, isOpen, onClose, onSuccess }: SymptomsManagementProps) {
    const [newSymptom, setNewSymptom] = useState('');
    const [newPriority, setNewPriority] = useState(3);
    const [newSynonyms, setNewSynonyms] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const queryClient = useQueryClient();

    // Fetch symptoms for the department
    const { data: symptomsData, isLoading } = useQuery({
        queryKey: ['department-symptoms', department?.id],
        queryFn: () => symptomsAPI.getDepartmentSymptoms(department?.id),
        enabled: !!department?.id && isOpen,
    });

    const symptoms = symptomsData?.data?.symptoms || [];

    // Add symptom mutation
    const addMutation = useMutation({
        mutationFn: (data: Omit<Symptom, 'id'>) => symptomsAPI.addSymptom(department.id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['department-symptoms'] });
            setNewSymptom('');
            setNewSynonyms('');
            setNewPriority(3);
            toast.success('Thêm triệu chứng thành công');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Lỗi khi thêm triệu chứng');
        },
    });

    // Remove symptom mutation
    const removeMutation = useMutation({
        mutationFn: (symptomId: string) => symptomsAPI.removeSymptom(department.id, symptomId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['department-symptoms'] });
            toast.success('Xóa triệu chứng thành công');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Lỗi khi xóa triệu chứng');
        },
    });

    const handleAddSymptom = () => {
        if (!newSymptom.trim()) {
            toast.error('Vui lòng nhập triệu chứng');
            return;
        }

        addMutation.mutate({
            symptom: newSymptom.trim().toLowerCase(),
            priority: newPriority,
            synonyms: newSynonyms.trim().toLowerCase(),
            departmentId: department.id,
        });
    };

    const handleRemoveSymptom = (symptomId: string) => {
        if (confirm('Bạn có chắc muốn xóa triệu chứng này?')) {
            removeMutation.mutate(symptomId);
        }
    };

    const filteredSymptoms = symptoms.filter((symptom: Symptom) =>
        symptom.symptom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        symptom.synonyms?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getPriorityColor = (priority: number) => {
        switch (priority) {
            case 1: return 'bg-gray-100 text-gray-800';
            case 2: return 'bg-blue-100 text-blue-800';
            case 3: return 'bg-green-100 text-green-800';
            case 4: return 'bg-orange-100 text-orange-800';
            case 5: return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getPriorityText = (priority: number) => {
        switch (priority) {
            case 1: return 'Rất thấp';
            case 2: return 'Thấp';
            case 3: return 'Trung bình';
            case 4: return 'Cao';
            case 5: return 'Rất cao';
            default: return 'Trung bình';
        }
    };

    if (!department) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Stethoscope className="w-5 h-5" />
                        Quản lý Triệu chứng - {department.name}
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-6">
                    {/* Add New Symptom Form */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <h3 className="font-semibold mb-3">Thêm triệu chứng mới</h3>
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                            <div className="md:col-span-4">
                                <Label htmlFor="symptom">Triệu chứng *</Label>
                                <Input
                                    id="symptom"
                                    placeholder="Ví dụ: đau bụng"
                                    value={newSymptom}
                                    onChange={(e) => setNewSymptom(e.target.value)}
                                />
                            </div>
                            <div className="md:col-span-3">
                                <Label htmlFor="priority">Độ ưu tiên</Label>
                                <Select value={newPriority.toString()} onValueChange={(value: any) => setNewPriority(parseInt(value))}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1">Rất thấp (1)</SelectItem>
                                        <SelectItem value="2">Thấp (2)</SelectItem>
                                        <SelectItem value="3">Trung bình (3)</SelectItem>
                                        <SelectItem value="4">Cao (4)</SelectItem>
                                        <SelectItem value="5">Rất cao (5)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="md:col-span-4">
                                <Label htmlFor="synonyms">Từ đồng nghĩa</Label>
                                <Input
                                    id="synonyms"
                                    placeholder="Phân cách bằng dấu phẩy"
                                    value={newSynonyms}
                                    onChange={(e) => setNewSynonyms(e.target.value)}
                                />
                            </div>
                            <div className="md:col-span-1 flex items-end">
                                <Button
                                    onClick={handleAddSymptom}
                                    disabled={addMutation.isPending}
                                    className="w-full"
                                >
                                    <Plus className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                        <p className="text-sm text-gray-600 mt-2">
                            * Độ ưu tiên ảnh hưởng đến thứ tự hiển thị khi tìm kiếm
                        </p>
                    </div>

                    {/* Symptoms List */}
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-semibold">
                                Danh sách triệu chứng ({filteredSymptoms.length})
                            </h3>
                            <div className="relative w-64">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    placeholder="Tìm kiếm triệu chứng..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>

                        {isLoading ? (
                            <div className="space-y-2">
                                {[...Array(5)].map((_, i) => (
                                    <div key={i} className="animate-pulse bg-gray-200 h-12 rounded"></div>
                                ))}
                            </div>
                        ) : filteredSymptoms.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                {searchTerm ? 'Không tìm thấy triệu chứng phù hợp' : 'Chưa có triệu chứng nào'}
                            </div>
                        ) : (
                            <div className="space-y-2 max-h-96 overflow-y-auto">
                                {filteredSymptoms.map((symptom: Symptom) => (
                                    <div
                                        key={symptom.id}
                                        className="flex items-center justify-between p-3 bg-white border rounded-lg hover:bg-gray-50"
                                    >
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3">
                                                <span className="font-medium">{symptom.symptom}</span>
                                                <span className={`px-2 py-1 rounded-full text-xs ${getPriorityColor(symptom.priority)}`}>
                                                    {getPriorityText(symptom.priority)}
                                                </span>
                                            </div>
                                            {symptom.synonyms && (
                                                <p className="text-sm text-gray-600 mt-1">
                                                    Từ đồng nghĩa: {symptom.synonyms}
                                                </p>
                                            )}
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleRemoveSymptom(symptom.id!)}
                                            disabled={removeMutation.isPending}
                                            className="text-red-600 hover:text-red-900 hover:bg-red-50"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Đóng
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}