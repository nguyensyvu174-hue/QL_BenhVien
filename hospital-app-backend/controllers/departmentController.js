const { Department, Doctor, SymptomDepartment } = require('../models');
const { Op } = require('sequelize');

const searchDepartmentsBySymptom = async (req, res) => {
    try {
        const { search, page = 1, limit = 100 } = req.query;
        const offset = (page - 1) * limit;

        if (!search || search.trim() === '') {
            return res.status(400).json({
                message: 'Vui lòng nhập từ khóa tìm kiếm'
            });
        }

        const searchTerm = search.trim().toLowerCase();

        // Tìm kiếm theo triệu chứng chính và từ đồng nghĩa
        const symptomResults = await SymptomDepartment.findAll({
            where: {
                [Op.or]: [
                    {
                        symptom: {
                            [Op.like]: `%${searchTerm}%`
                        }
                    },
                    {
                        synonyms: {
                            [Op.like]: `%${searchTerm}%`
                        }
                    }
                ]
            },
            include: [{
                model: Department,
                as: 'department',
                where: { status: 'active' },
                required: true
            }],
            order: [
                ['priority', 'DESC'],
                ['symptom', 'ASC']
            ]
        });

        // Tìm kiếm theo tên và mô tả khoa
        const departmentResults = await Department.findAll({
            where: {
                status: 'active',
                [Op.or]: [
                    { name: { [Op.like]: `%${searchTerm}%` } },
                    { description: { [Op.like]: `%${searchTerm}%` } }
                ]
            },
            include: [{
                model: SymptomDepartment,
                as: 'symptoms',
                required: false
            }]
        });

        // Kết hợp và sắp xếp kết quả
        const allResults = [];
        const addedDepartmentIds = new Set();

        // Ưu tiên kết quả từ triệu chứng trước
        symptomResults.forEach(item => {
            if (item.department && !addedDepartmentIds.has(item.department.id)) {
                allResults.push({
                    ...item.department.toJSON(),
                    matchType: 'symptom',
                    matchedSymptom: item.symptom,
                    priority: item.priority,
                    relevanceScore: calculateRelevanceScore(searchTerm, item)
                });
                addedDepartmentIds.add(item.department.id);
            }
        });

        // Thêm kết quả từ tìm kiếm trực tiếp khoa
        departmentResults.forEach(dept => {
            if (!addedDepartmentIds.has(dept.id)) {
                allResults.push({
                    ...dept.toJSON(),
                    matchType: 'department',
                    relevanceScore: 1
                });
                addedDepartmentIds.add(dept.id);
            }
        });

        // Sắp xếp theo relevance score
        allResults.sort((a, b) => b.relevanceScore - a.relevanceScore);

        // Phân trang
        const startIndex = offset;
        const endIndex = startIndex + parseInt(limit);
        const paginatedResults = allResults.slice(startIndex, endIndex);

        res.json({
            success: true,
            data: paginatedResults,
            pagination: {
                totalPages: Math.ceil(allResults.length / limit),
                currentPage: parseInt(page),
                totalItems: allResults.length,
                itemsPerPage: parseInt(limit)
            },
            searchInfo: {
                query: searchTerm,
                totalMatches: allResults.length
            }
        });
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi tìm kiếm',
            error: error.message
        });
    }
};

// Hàm tính điểm relevance
function calculateRelevanceScore(searchTerm, symptomItem) {
    let score = symptomItem.priority || 1;

    // Tăng điểm nếu khớp chính xác với symptom
    if (symptomItem.symptom.toLowerCase().includes(searchTerm)) {
        score += 2;
    }

    // Tăng điểm nếu khớp với synonyms
    if (symptomItem.synonyms && symptomItem.synonyms.toLowerCase().includes(searchTerm)) {
        score += 1;
    }

    return score;
}
const getAllDepartments = async (req, res) => {
    try {
        const { page = 1, limit = 100, search } = req.query;
        const offset = (page - 1) * limit;

        let whereCondition = { status: 'active' };
        if (search) {
            whereCondition = {
                ...whereCondition,
                [Op.or]: [
                    { name: { [Op.like]: `%${search}%` } },
                    { description: { [Op.like]: `%${search}%` } }
                ]
            };
        }

        const departments = await Department.findAndCountAll({
            where: whereCondition,
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['name', 'ASC']]
        });

        res.json({
            data: departments.rows,


            totalPages: Math.ceil(departments.count / limit),
            currentPage: parseInt(page),
            totalDepartments: departments.count

        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const getDepartmentById = async (req, res) => {
    try {
        const { id } = req.params;
        const department = await Department.findByPk(id, {
            include: [{
                model: Doctor,
                as: 'Doctors',
                where: { status: 'active' },
                required: false
            }]
        });

        if (!department) {
            return res.status(404).json({ message: 'Không tìm thấy khoa' });
        }

        res.json(department);
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const createDepartment = async (req, res) => {
    try {
        const departmentData = req.body;

        // Kiểm tra tên khoa đã tồn tại chưa
        const existingDepartment = await Department.findOne({
            where: { name: departmentData.name }
        });

        if (existingDepartment) {
            return res.status(400).json({
                message: 'Tên khoa đã tồn tại'
            });
        }

        const department = await Department.create(departmentData);
        res.status(201).json({
            message: 'Tạo khoa thành công',
            department
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const updateDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const departmentData = req.body;

        const department = await Department.findByPk(id);
        if (!department) {
            return res.status(404).json({ message: 'Không tìm thấy khoa' });
        }

        // Kiểm tra nếu đổi tên thì tên mới có trùng không
        if (departmentData.name && departmentData.name !== department.name) {
            const existingDepartment = await Department.findOne({
                where: { name: departmentData.name }
            });

            if (existingDepartment) {
                return res.status(400).json({
                    message: 'Tên khoa đã tồn tại'
                });
            }
        }

        await department.update(departmentData);
        res.json({
            message: 'Cập nhật khoa thành công',
            department
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const deleteDepartment = async (req, res) => {
    try {
        const { id } = req.params;

        const department = await Department.findByPk(id);
        if (!department) {
            return res.status(404).json({ message: 'Không tìm thấy khoa' });
        }

        // Kiểm tra xem khoa có bác sĩ không
        const doctorsCount = await Doctor.count({
            where: { departmentId: id, status: 'active' }
        });

        if (doctorsCount > 0) {
            return res.status(400).json({
                message: 'Không thể xóa khoa vì vẫn còn bác sĩ'
            });
        }

        await department.update({ status: 'inactive' });
        res.json({ message: 'Đã vô hiệu hóa khoa thành công' });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const getDepartmentDoctors = async (req, res) => {
    try {
        const { id } = req.params;
        const { page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;

        const department = await Department.findByPk(id);
        if (!department) {
            return res.status(404).json({ message: 'Không tìm thấy khoa' });
        }

        const doctors = await Doctor.findAndCountAll({
            where: { departmentId: id, status: 'active' },
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['fullName', 'ASC']]
        });

        res.json({
            department: {
                id: department.id,
                name: department.name
            },
            doctors: doctors.rows,
            totalPages: Math.ceil(doctors.count / limit),
            currentPage: parseInt(page),
            totalDoctors: doctors.count
        });
    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};
// Các hàm quản lý triệu chứng
const addSymptomToDepartment = async (req, res) => {
    try {
        const { departmentId } = req.params;
        const { symptom, priority = 1, synonyms = '' } = req.body;

        const department = await Department.findByPk(departmentId);
        if (!department) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy khoa'
            });
        }

        const symptomDepartment = await SymptomDepartment.create({
            symptom: symptom.toLowerCase().trim(),
            departmentId,
            priority,
            synonyms: synonyms.toLowerCase().trim()
        });

        res.status(201).json({
            success: true,
            message: 'Thêm triệu chứng thành công',
            data: symptomDepartment
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const getDepartmentSymptoms = async (req, res) => {
    try {
        const { departmentId } = req.params;

        const department = await Department.findByPk(departmentId, {
            include: [{
                model: SymptomDepartment,
                as: 'symptoms',
                order: [['priority', 'DESC'], ['symptom', 'ASC']]
            }]
        });

        if (!department) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy khoa'
            });
        }

        res.json({
            success: true,
            data: {
                department: {
                    id: department.id,
                    name: department.name
                },
                symptoms: department.symptoms
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};

const removeSymptomFromDepartment = async (req, res) => {
    try {
        const { departmentId, symptomId } = req.params;

        const symptom = await SymptomDepartment.findOne({
            where: {
                id: symptomId,
                departmentId: departmentId
            }
        });

        if (!symptom) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy triệu chứng'
            });
        }

        await symptom.destroy();

        res.json({
            success: true,
            message: 'Đã xóa triệu chứng thành công'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};

module.exports = {
    getAllDepartments,
    getDepartmentById,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    getDepartmentDoctors,
    searchDepartmentsBySymptom,
    addSymptomToDepartment,
    getDepartmentSymptoms,
    removeSymptomFromDepartment
};