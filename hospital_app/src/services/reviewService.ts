import axios from "@/utils/axios.customize";

export const reviewAPI = {
    // Tạo review mới
    createReview: (data: ICreateReviewRequest) => {
        const url = `/api/review/reviews`;
        return axios.post<IBackendRes<IReview>>(url, data);
    },

    // Lấy danh sách review của bác sĩ
    getDoctorReviews: (doctorId: number, params?: {
        page?: number;
        limit?: number;
        rating?: number;
    }) => {
        const url = `/api/review/doctor/${doctorId}/reviews`;
        return axios.get<IBackendRes<{
            reviews: IReview[];
            pagination: {
                currentPage: number;
                totalPages: number;
                totalReviews: number;
                hasNext: boolean;
                hasPrev: boolean;
            };
        }>>(url, { params });
    },

    // Lấy thống kê rating của bác sĩ
    getDoctorRatingStats: (doctorId: number) => {
        const url = `/api/review/doctor/${doctorId}/rating-stats`;
        return axios.get<IBackendRes<IRatingStats>>(url);
    },

    // Lấy review của patient cho bác sĩ cụ thể
    getMyReviewForDoctor: (doctorId: number) => {
        const url = `/api/review/my-review/doctor/${doctorId}`;
        return axios.get<IBackendRes<IReview | null>>(url);
    },

    // Cập nhật review
    updateReview: (reviewId: number, data: IUpdateReviewRequest) => {
        const url = `/api/review/reviews/${reviewId}`;
        return axios.put<IBackendRes<IReview>>(url, data);
    },

    // Xóa review
    deleteReview: (reviewId: number) => {
        const url = `/api/review/reviews/${reviewId}`;
        return axios.delete<IBackendRes<void>>(url);
    }
};