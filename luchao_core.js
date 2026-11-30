/**
 * MODULE LÕI KINH DỊCH LỤC HÀO (NẠP GIÁP - PHỤC THẦN - QUẺ THÂN - DU HỒN / QUY HỒN)
 * Tách từ nguồn HTML gốc & tích hợp đầy đủ thuật toán Lục Hào.
 */

// ================= 1. DỮ LIỆU CHUẨN 64 QUẺ THEO BÁT CUNG =================
const dataDich = {
    "Can": { hanh: "Kim", name: "Kiền", quẻ: {
        "Càn Vi Thiên": { c: "111111", n: ["Tử Tôn Tý Thủy","Thê Tài Dần Mộc","Phụ Mẫu Thìn Thổ (Ứng)","Quan Quỷ Ngọ Hỏa","Huynh Đệ Thân Kim","Phụ Mẫu Tuất Thổ (Thế)"] },
        "Thiên Phong Cấu": { c: "111110", n: ["Phụ Mẫu Sửu Thổ (Thế)","Tử Tôn Hợi Thủy","Huynh Đệ Dậu Kim","Quan Quỷ Ngọ Hỏa (Ứng)","Huynh Đệ Thân Kim","Phụ Mẫu Tuất Thổ"] },
        "Thiên Sơn Độn": { c: "111100", n: ["Phụ Mẫu Thìn Thổ","Quan Quỷ Ngọ Hỏa (Thế)","Huynh Đệ Thân Kim","Quan Quỷ Ngọ Hỏa","Huynh Đệ Thân Kim (Ứng)","Phụ Mẫu Tuất Thổ"] },
        "Thiên Địa Bĩ": { c: "111000", n: ["Phụ Mẫu Mùi Thổ","Quan Quỷ Tỵ Hỏa","Thê Tài Mão Mộc (Thế)","Quan Quỷ Ngọ Hỏa","Huynh Đệ Thân Kim","Phụ Mẫu Tuất Thổ (Ứng)"] },
        "Phong Địa Quan": { c: "110000", n: ["Phụ Mẫu Mùi Thổ (Ứng)","Quan Quỷ Tỵ Hỏa","Thê Tài Mão Mộc","Phụ Mẫu Mùi Thổ (Thế)","Quan Quỷ Tỵ Hỏa","Thê Tài Mão Mộc"] },
        "Sơn Địa Bác": { c: "100000", n: ["Phụ Mẫu Mùi Thổ","Quan Quỷ Tỵ Hỏa (Ứng)","Thê Tài Mão Mộc","Phụ Mẫu Tuất Thổ","Tử Tôn Tý Thủy (Thế)","Thê Tài Dần Mộc"] },
        "Hỏa Địa Tấn": { c: "101000", n: ["Phụ Mẫu Mùi Thổ (Ứng)","Quan Quỷ Tỵ Hỏa","Thê Tài Mão Mộc","Huynh Đệ Dậu Kim (Thế)","Phụ Mẫu Mùi Thổ","Quan Quỷ Tỵ Hỏa"] },
        "Hỏa Thiên Đại Hữu": { c: "101111", n: ["Tử Tôn Tý Thủy","Thê Tài Dần Mộc","Phụ Mẫu Thìn Thổ (Thế)","Huynh Đệ Dậu Kim","Phụ Mẫu Mùi Thổ","Quan Quỷ Tỵ Hỏa (Ứng)"] }
    }},
    "Doai": { hanh: "Kim", name: "Đoài", quẻ: {
        "Đoài Vi Trạch": { c: "011011", n: ["Quan Quỷ Tỵ Hỏa","Thê Tài Mão Mộc","Phụ Mẫu Sửu Thổ (Ứng)","Tử Tôn Hợi Thủy","Huynh Đệ Dậu Kim","Phụ Mẫu Mùi Thổ (Thế)"] },
        "Trạch Thủy Khốn": { c: "011010", n: ["Thê Tài Dần Mộc (Thế)","Phụ Mẫu Thìn Thổ","Quan Quỷ Ngọ Hỏa","Tử Tôn Hợi Thủy (Ứng)","Huynh Đệ Dậu Kim","Phụ Mẫu Mùi Thổ"] },
        "Trạch Địa Tuỵ": { c: "011000", n: ["Phụ Mẫu Mùi Thổ","Quan Quỷ Tỵ Hỏa (Thế)","Thê Tài Mão Mộc","Tử Tôn Hợi Thủy","Huynh Đệ Dậu Kim (Ứng)","Phụ Mẫu Mùi Thổ"] },
        "Trạch Sơn Hàm": { c: "011100", n: ["Phụ Mẫu Thìn Thổ","Quan Quỷ Ngọ Hỏa","Huynh Đệ Thân Kim (Thế)","Tử Tôn Hợi Thủy","Huynh Đệ Dậu Kim","Phụ Mẫu Mùi Thổ (Ứng)"] },
        "Thủy Sơn Kiển": { c: "010100", n: ["Phụ Mẫu Thìn Thổ (Ứng)","Quan Quỷ Ngọ Hỏa","Huynh Đệ Thân Kim","Huynh Đệ Thân Kim (Thế)","Phụ Mẫu Tuất Thổ","Tử Tôn Tý Thủy"] },
        "Địa Sơn Khiêm": { c: "000100", n: ["Phụ Mẫu Thìn Thổ","Quan Quỷ Ngọ Hỏa (Ứng)","Huynh Đệ Thân Kim","Phụ Mẫu Sửu Thổ","Tử Tôn Hợi Thủy (Thế)","Huynh Đệ Dậu Kim"] },
        "Lôi Sơn Tiểu Quá": { c: "001100", n: ["Phụ Mẫu Thìn Thổ (Ứng)","Quan Quỷ Ngọ Hỏa","Huynh Đệ Thân Kim","Quan Quỷ Ngọ Hỏa (Thế)","Huynh Đệ Thân Kim","Phụ Mẫu Tuất Thổ"] },
        "Lôi Trạch Quy Muội": { c: "001011", n: ["Quan Quỷ Tỵ Hỏa","Thê Tài Mão Mộc","Phụ Mẫu Sửu Thổ (Thế)","Quan Quỷ Ngọ Hỏa","Huynh Đệ Thân Kim","Phụ Mẫu Tuất Thổ (Ứng)"] }
    }},
    "Ly": { hanh: "Hỏa", name: "Ly", quẻ: {
        "Ly Vi Hỏa": { c: "101101", n: ["Phụ Mẫu Mão Mộc","Tử Tôn Sửu Thổ","Quan Quỷ Hợi Thủy (Ứng)","Thê Tài Dậu Kim","Tử Tôn Mùi Thổ","Huynh Đệ Tỵ Hỏa (Thế)"] },
        "Hỏa Sơn Lữ": { c: "101100", n: ["Tử Tôn Thìn Thổ (Thế)","Huynh Đệ Ngọ Hỏa","Thê Tài Thân Kim","Thê Tài Dậu Kim (Ứng)","Tử Tôn Mùi Thổ","Huynh Đệ Tỵ Hỏa"] },
        "Hỏa Phong Đỉnh": { c: "101110", n: ["Tử Tôn Sửu Thổ","Quan Quỷ Hợi Thủy (Thế)","Thê Tài Dậu Kim","Thê Tài Dậu Kim","Tử Tôn Mùi Thổ (Ứng)","Huynh Đệ Tỵ Hỏa"] },
        "Hỏa Thủy Vị Tế": { c: "101010", n: ["Phụ Mẫu Dần Mộc","Tử Tôn Thìn Thổ","Huynh Đệ Ngọ Hỏa (Thế)","Thê Tài Dậu Kim","Tử Tôn Mùi Thổ","Huynh Đệ Tỵ Hỏa (Ứng)"] },
        "Sơn Thủy Mông": { c: "100010", n: ["Phụ Mẫu Dần Mộc (Ứng)","Tử Tôn Thìn Thổ","Huynh Đệ Ngọ Hỏa","Tử Tôn Tuất Thổ (Thế)","Quan Quỷ Tý Thủy","Phụ Mẫu Dần Mộc"] },
        "Phong Thủy Hoán": { c: "110010", n: ["Phụ Mẫu Dần Mộc","Tử Tôn Thìn Thổ (Ứng)","Huynh Đệ Ngọ Hỏa","Tử Tôn Mùi Thổ","Huynh Đệ Tỵ Hỏa (Thế)","Phụ Mẫu Mão Mộc"] },
        "Thiên Thủy Tụng": { c: "111010", n: ["Phụ Mẫu Dần Mộc (Ứng)","Tử Tôn Thìn Thổ","Huynh Đệ Ngọ Hỏa","Huynh Đệ Ngọ Hỏa (Thế)","Thê Tài Thân Kim","Tử Tôn Tuất Thổ"] },
        "Thiên Hỏa Đồng Nhân": { c: "111101", n: ["Phụ Mẫu Mão Mộc","Tử Tôn Sửu Thổ","Quan Quỷ Hợi Thủy (Thế)","Huynh Đệ Ngọ Hỏa","Thê Tài Thân Kim","Tử Tôn Tuất Thổ (Ứng)"] }
    }},
    "Chan": { hanh: "Mộc", name: "Chấn", quẻ: {
        "Chấn Vi Lôi": { c: "001001", n: ["Phụ Mẫu Tý Thủy","Huynh Đệ Dần Mộc","Thê Tài Thìn Thổ (Ứng)","Tử Tôn Ngọ Hỏa","Quan Quỷ Thân Kim","Thê Tài Tuất Thổ (Thế)"] },
        "Lôi Địa Dự": { c: "001000", n: ["Thê Tài Mùi Thổ (Thế)","Tử Tôn Tỵ Hỏa","Huynh Đệ Mão Mộc","Tử Tôn Ngọ Hỏa (Ứng)","Quan Quỷ Thân Kim","Thê Tài Tuất Thổ"] },
        "Lôi Thủy Giải": { c: "001010", n: ["Huynh Đệ Dần Mộc","Thê Tài Thìn Thổ (Thế)","Tử Tôn Ngọ Hỏa","Tử Tôn Ngọ Hỏa","Quan Quỷ Thân Kim (Ứng)","Thê Tài Tuất Thổ"] },
        "Lôi Phong Hằng": { c: "001110", n: ["Thê Tài Sửu Thổ","Phụ Mẫu Hợi Thủy","Quan Quỷ Dậu Kim (Thế)","Tử Tôn Ngọ Hỏa","Quan Quỷ Thân Kim","Thê Tài Tuất Thổ (Ứng)"] },
        "Địa Phong Thăng": { c: "000110", n: ["Thê Tài Sửu Thổ (Ứng)","Phụ Mẫu Hợi Thủy","Quan Quỷ Dậu Kim","Thê Tài Sửu Thổ (Thế)","Phụ Mẫu Hợi Thủy","Quan Quỷ Dậu Kim"] },
        "Thủy Phong Tỉnh": { c: "010110", n: ["Thê Tài Sửu Thổ","Phụ Mẫu Hợi Thủy (Ứng)","Quan Quỷ Dậu Kim","Quan Quỷ Thân Kim","Thê Tài Tuất Thổ (Thế)","Phụ Mẫu Tý Thủy"] },
        "Trạch Phong Đại Quá": { c: "011110", n: ["Thê Tài Sửu Thổ (Ứng)","Phụ Mẫu Hợi Thủy","Quan Quỷ Dậu Kim","Phụ Mẫu Hợi Thủy (Thế)","Quan Quỷ Dậu Kim","Thê Tài Mùi Thổ"] },
        "Trạch Lôi Tùy": { c: "011001", n: ["Phụ Mẫu Tý Thủy","Huynh Đệ Dần Mộc","Thê Tài Thìn Thổ (Thế)","Phụ Mẫu Hợi Thủy","Quan Quỷ Dậu Kim","Thê Tài Mùi Thổ (Ứng)"] }
    }},
    "Ton": { hanh: "Mộc", name: "Tốn", quẻ: {
        "Tốn Vi Phong": { c: "110110", n: ["Thê Tài Sửu Thổ","Phụ Mẫu Hợi Thủy","Quan Quỷ Dậu Kim (Ứng)","Thê Tài Mùi Thổ","Tử Tôn Tỵ Hỏa","Huynh Đệ Mão Mộc (Thế)"] },
        "Phong Thiên Tiểu Súc": { c: "110111", n: ["Phụ Mẫu Tý Thủy (Thế)","Huynh Đệ Dần Mộc","Thê Tài Thìn Thổ","Thê Tài Mùi Thổ (Ứng)","Tử Tôn Tỵ Hỏa","Huynh Đệ Mão Mộc"] },
        "Phong Hỏa Gia Nhân": { c: "110101", n: ["Huynh Đệ Mão Mộc","Thê Tài Sửu Thổ (Thế)","Phụ Mẫu Hợi Thủy","Thê Tài Mùi Thổ","Tử Tôn Tỵ Hỏa (Ứng)","Huynh Đệ Mão Mộc"] },
        "Phong Lôi Ích": { c: "110001", n: ["Phụ Mẫu Tý Thủy","Huynh Đệ Dần Mộc","Thê Tài Thìn Thổ (Thế)","Thê Tài Mùi Thổ","Tử Tôn Tỵ Hỏa","Huynh Đệ Mão Mộc (Ứng)"] },
        "Thiên Lôi Vô Vọng": { c: "111001", n: ["Phụ Mẫu Tý Thủy (Ứng)","Huynh Đệ Dần Mộc","Thê Tài Thìn Thổ","Tử Tôn Ngọ Hỏa (Thế)","Quan Quỷ Thân Kim","Thê Tài Tuất Thổ"] },
        "Hỏa Lôi Phệ Hạp": { c: "101001", n: ["Phụ Mẫu Tý Thủy","Huynh Đệ Dần Mộc (Ứng)","Thê Tài Thìn Thổ","Quan Quỷ Dậu Kim","Thê Tài Mùi Thổ (Thế)","Tử Tôn Tỵ Hỏa"] },
        "Sơn Lôi Di": { c: "100001", n: ["Phụ Mẫu Tý Thủy (Ứng)","Huynh Đệ Dần Mộc","Thê Tài Thìn Thổ","Thê Tài Tuất Thổ (Thế)","Phụ Mẫu Tý Thủy","Huynh Đệ Dần Mộc"] },
        "Sơn Phong Cổ": { c: "100110", n: ["Thê Tài Sửu Thổ","Phụ Mẫu Hợi Thủy","Quan Quỷ Dậu Kim (Thế)","Thê Tài Tuất Thổ","Phụ Mẫu Tý Thủy","Huynh Đệ Dần Mộc (Ứng)"] }
    }},
    "Kham": { hanh: "Thủy", name: "Khảm", quẻ: {
        "Khảm Vi Thủy": { c: "010010", n: ["Tử Tôn Dần Mộc","Quan Quỷ Thìn Thổ","Thê Tài Ngọ Hỏa (Ứng)","Phụ Mẫu Thân Kim","Quan Quỷ Tuất Thổ","Huynh Đệ Tý Thủy (Thế)"] },
        "Thủy Trạch Tiết": { c: "010011", n: ["Thê Tài Tỵ Hỏa (Thế)","Tử Tôn Mão Mộc","Quan Quỷ Sửu Thổ","Phụ Mẫu Thân Kim (Ứng)","Quan Quỷ Tuất Thổ","Huynh Đệ Tý Thủy"] },
        "Thủy Lôi Truân": { c: "010001", n: ["Huynh Đệ Tý Thủy","Tử Tôn Dần Mộc (Thế)","Quan Quỷ Thìn Thổ","Phụ Mẫu Thân Kim","Quan Quỷ Tuất Thổ (Ứng)","Huynh Đệ Tý Thủy"] },
        "Thủy Hỏa Ký Tế": { c: "010101", n: ["Tử Tôn Mão Mộc","Quan Quỷ Sửu Thổ","Huynh Đệ Hợi Thủy (Thế)","Phụ Mẫu Thân Kim","Quan Quỷ Tuất Thổ","Huynh Đệ Tý Thủy (Ứng)"] },
        "Trạch Hỏa Cách": { c: "011101", n: ["Tử Tôn Mão Mộc (Ứng)","Quan Quỷ Sửu Thổ","Huynh Đệ Hợi Thủy","Huynh Đệ Hợi Thủy (Thế)","Phụ Mẫu Dậu Kim","Quan Quỷ Mùi Thổ"] },
        "Lôi Hỏa Phong": { c: "001101", n: ["Tử Tôn Mão Mộc","Quan Quỷ Sửu Thổ (Ứng)","Huynh Đệ Hợi Thủy","Thê Tài Ngọ Hỏa","Phụ Mẫu Thân Kim (Thế)","Quan Quỷ Tuất Thổ"] },
        "Địa Hỏa Minh Di": { c: "000101", n: ["Tử Tôn Mão Mộc (Ứng)","Quan Quỷ Sửu Thổ","Huynh Đệ Hợi Thủy","Quan Quỷ Sửu Thổ (Thế)","Huynh Đệ Hợi Thủy","Phụ Mẫu Dậu Kim"] },
        "Địa Thủy Sư": { c: "000010", n: ["Tử Tôn Thân Kim","Quan Quỷ Thìn Thổ","Thê Tài Ngọ Hỏa (Thế)","Quan Quỷ Sửu Thổ","Huynh Đệ Hợi Thủy","Phụ Mẫu Dậu Kim (Ứng)"] }
    }},
    "Can2": { hanh: "Thổ", name: "Cấn", quẻ: {
        "Cấn Vi Sơn": { c: "100100", n: ["Huynh Đệ Thìn Thổ","Phụ Mẫu Ngọ Hỏa","Tử Tôn Thân Kim (Ứng)","Huynh Đệ Tuất Thổ","Thê Tài Tý Thủy","Quan Quỷ Dần Mộc (Thế)"] },
        "Sơn Hỏa Bí": { c: "100101", n: ["Quan Quỷ Mão Mộc (Thế)","Huynh Đệ Sửu Thổ","Thê Tài Hợi Thủy","Huynh Đệ Tuất Thổ (Ứng)","Thê Tài Tý Thủy","Quan Quỷ Dần Mộc"] },
        "Sơn Thiên Đại Súc": { c: "100111", n: ["Thê Tài Tý Thủy","Quan Quỷ Dần Mộc (Thế)","Huynh Đệ Thìn Thổ","Huynh Đệ Tuất Thổ","Thê Tài Tý Thủy (Ứng)","Quan Quỷ Dần Mộc"] },
        "Sơn Trạch Tổn": { c: "100011", n: ["Phụ Mẫu Tỵ Hỏa","Quan Quỷ Mão Mộc","Huynh Đệ Sửu Thổ (Thế)","Huynh Đệ Tuất Thổ","Thê Tài Tý Thủy","Quan Quỷ Dần Mộc (Ứng)"] },
        "Hỏa Trạch Khuê": { c: "101011", n: ["Phụ Mẫu Tỵ Hỏa (Ứng)","Quan Quỷ Mão Mộc","Huynh Đệ Sửu Thổ","Tử Tôn Dậu Kim (Thế)","Huynh Đệ Mùi Thổ","Phụ Mẫu Tỵ Hỏa"] },
        "Thiên Trạch Lý": { c: "111011", n: ["Phụ Mẫu Tỵ Hỏa","Quan Quỷ Mão Mộc (Ứng)","Huynh Đệ Sửu Thổ","Phụ Mẫu Ngọ Hỏa","Tử Tôn Thân Kim (Thế)","Huynh Đệ Tuất Thổ"] },
        "Phong Trạch Trung Phu": { c: "110011", n: ["Phụ Mẫu Tỵ Hỏa (Ứng)","Quan Quỷ Mão Mộc","Huynh Đệ Sửu Thổ","Huynh Đệ Mùi Thổ (Thế)","Phụ Mẫu Tỵ Hỏa","Quan Quỷ Mão Mộc"] },
        "Phong Sơn Tiệm": { c: "110100", n: ["Huynh Đệ Thìn Thổ","Phụ Mẫu Ngọ Hỏa","Tử Tôn Thân Kim (Thế)","Huynh Đệ Mùi Thổ","Phụ Mẫu Tỵ Hỏa","Quan Quỷ Mão Mộc (Ứng)"] }
    }},
    "Khon": { hanh: "Thổ", name: "Khôn", quẻ: {
        "Khôn Vi Địa": { c: "000000", n: ["Huynh Đệ Mùi Thổ","Phụ Mẫu Tỵ Hỏa","Quan Quỷ Mão Mộc (Ứng)","Huynh Đệ Sửu Thổ","Thê Tài Hợi Thủy","Tử Tôn Dậu Kim (Thế)"] },
        "Địa Lôi Phục": { c: "000001", n: ["Thê Tài Tý Thủy (Thế)","Quan Quỷ Dần Mộc","Huynh Đệ Thìn Thổ","Huynh Đệ Sửu Thổ (Ứng)","Thê Tài Hợi Thủy","Tử Tôn Dậu Kim"] },
        "Địa Trạch Lâm": { c: "000011", n: ["Phụ mẫu Tỵ Hỏa","Quan Quỷ Mão Mộc (Thế)","Huynh Đệ Sửu Thổ","Huynh Đệ Sửu Thổ","Thê Tài Hợi Thủy (Ứng)","Tử Tôn Dậu Kim"] },
        "Địa Thiên Thái": { c: "000111", n: ["Thê Tài Tý Thủy","Quan Quỷ Dần Mộc","Huynh Đệ Thìn Thổ (Thế)","Huynh Đệ Sửu Thổ","Thê Tài Hợi Thủy","Tử Tôn Dậu Kim (Ứng)"] },
        "Lôi Thiên Đại Tráng": { c: "001111", n: ["Thê Tài Tý Thủy (Ứng)","Quan Quỷ Dần Mộc","Huynh Đệ Thìn Thổ","Phụ Mẫu Ngọ Hỏa (Thế)","Tử Tôn Thân Kim","Huynh Đệ Tuất Thổ"] },
        "Trạch Thiên Quải": { c: "011111", n: ["Thê Tài Tý Thủy","Quan Quỷ Dần Mộc (Ứng)","Huynh Đệ Thìn Thổ","Thê Tài Hợi Thủy","Tử Tôn Dậu Kim (Thế)","Huynh Đệ Mùi Thổ"] },
        "Thủy Thiên Nhu": { c: "010111", n: ["Thê Tài Tý Thủy (Ứng)","Quan Quỷ Dần Mộc","Huynh Đệ Thìn Thổ","Tử Tôn Thân Kim (Thế)","Huynh Đệ Tuất Thổ","Thê Tài Tý Thủy"] },
        "Thủy Địa Tỷ": { c: "010000", n: ["Huynh Đệ Mùi Thổ","Phụ Mẫu Tỵ Hỏa","Quan Quỷ Mão Mộc (Thế)","Tử Tôn Thân Kim","Huynh Đệ Tuất Thổ","Thê Tài Tý Thủy (Ứng)"] }
    }}
};

const LUC_THAN_FULL = ["Phụ Mẫu", "Huynh Đệ", "Tử Tôn", "Thê Tài", "Quan Quỷ"];

const CHI_NGU_HANH = {
    "Tý": "Thủy", "Hợi": "Thủy",
    "Dần": "Mộc", "Mão": "Mộc",
    "Tỵ": "Hỏa", "Ngọ": "Hỏa",
    "Thân": "Kim", "Dậu": "Kim",
    "Thìn": "Thổ", "Tuất": "Thổ", "Sửu": "Thổ", "Mùi": "Thổ"
};

// ================= 2. HÀM TIỆN ÍCH CƠ BẢN =================

function getChiHanh(fullString) {
    let clean = fullString.replace(/\(Thế\)|\(Ứng\)/g, "").trim();
    let words = clean.split(/\s+/);
    if (words.length >= 2) {
        return words[words.length - 2] + " " + words[words.length - 1];
    }
    return "";
}

function getHanh(napName) {
    const hanhs = [
        { std: "Kim",  alts: ["Kim"] },
        { std: "Mộc",  alts: ["Mộc"] },
        { std: "Thủy", alts: ["Thủy", "Thuỷ"] },
        { std: "Hỏa",  alts: ["Hỏa", "Hoả"] },
        { std: "Thổ",  alts: ["Thổ"] }
    ];
    for (let h of hanhs) {
        for (let alt of h.alts) {
            if (napName.includes(alt)) return h.std;
        }
    }
    return "";
}

function getLucThanName(napString) {
    for (let lt of LUC_THAN_FULL) {
        if (napString.toLowerCase().startsWith(lt.toLowerCase())) return lt;
    }
    return "";
}

function getTheUngLabel(napString) {
    if (napString.includes("(Thế)")) return " (Thế)";
    if (napString.includes("(Ứng)")) return " (Ứng)";
    return "";
}

function tinhLucThan(haoHanh, hoChuHanh) {
    const sinh = { "Kim": "Thủy", "Thủy": "Mộc", "Mộc": "Hỏa", "Hỏa": "Thổ", "Thổ": "Kim" };
    const khac = { "Kim": "Mộc", "Mộc": "Thổ", "Thổ": "Thủy", "Thủy": "Hỏa", "Hỏa": "Kim" };
    if (haoHanh === hoChuHanh) return "Huynh Đệ";
    if (sinh[haoHanh] === hoChuHanh) return "Phụ Mẫu";
    if (sinh[hoChuHanh] === haoHanh) return "Tử Tôn";
    if (khac[haoHanh] === hoChuHanh) return "Quan Quỷ";
    if (khac[hoChuHanh] === haoHanh) return "Thê Tài";
    return "";
}

function findQueByCode(code) {
    for (let cungKey in dataDich) {
        const queKeys = Object.keys(dataDich[cungKey].quẻ);
        for (let idx = 0; idx < queKeys.length; idx++) {
            const qName = queKeys[idx];
            if (dataDich[cungKey].quẻ[qName].c === code) {
                return {
                    name: qName,
                    data: dataDich[cungKey].quẻ[qName],
                    cungKey: cungKey,
                    cung: dataDich[cungKey],
                    viTriTrongCung: idx // 0: Bát thuần, 6: Du hồn, 7: Quy hồn
                };
            }
        }
    }
    return null;
}

function findQueByName(qName) {
    for (let cungKey in dataDich) {
        const queKeys = Object.keys(dataDich[cungKey].quẻ);
        const idx = queKeys.indexOf(qName);
        if (idx !== -1) {
            return {
                name: qName,
                data: dataDich[cungKey].quẻ[qName],
                cungKey: cungKey,
                cung: dataDich[cungKey],
                viTriTrongCung: idx
            };
        }
    }
    return null;
}

// ================= 3. THUẬT TOÁN DU HỒN - QUY HỒN - PHỤC THẦN - QUẺ THÂN =================

/**
 * Xác định trạng thái quẻ trong Bát Cung (Bát Thuần, Nhất Thế..Ngũ Thế, Du Hồn, Quy Hồn)
 */
function getTrangThaiQue(viTriTrongCung) {
    const mapTen = [
        "Bát Thuần (Bản Cung)",
        "Nhất Thế",
        "Nhị Thế",
        "Tam Thế",
        "Tứ Thế",
        "Ngũ Thế",
        "Du Hồn",
        "Quy Hồn"
    ];
    return {
        ten: mapTen[viTriTrongCung] || "",
        isDuHon: viTriTrongCung === 6,
        isQuyHon: viTriTrongCung === 7
    };
}

/**
 * Tìm Phục Thần (nếu quẻ chủ thiếu Lục Thân, mượn từ Quẻ Bát Thuần của Bản Cung)
 */
function timPhucThan(cungKey, chuData) {
    const presentLucThan = new Set();
    chuData.n.forEach(line => {
        const lt = getLucThanName(line);
        if (lt) presentLucThan.add(lt);
    });

    const missingLucThan = LUC_THAN_FULL.filter(lt => !presentLucThan.has(lt));
    if (missingLucThan.length === 0) return [];

    // Lấy quẻ Bát Thuần (quẻ đầu tiên của họ quẻ)
    const batThuanName = Object.keys(dataDich[cungKey].quẻ)[0];
    const batThuanData = dataDich[cungKey].quẻ[batThuanName];

    const dsPhucThan = [];
    for (let i = 0; i < 6; i++) {
        const napBatThuan = batThuanData.n[i].replace(/\(Thế\)|\(Ứng\)/g, "").trim();
        const ltBatThuan = getLucThanName(napBatThuan);
        if (missingLucThan.includes(ltBatThuan)) {
            const phiThan = chuData.n[i].replace(/\(Thế\)|\(Ứng\)/g, "").trim();
            dsPhucThan.push({
                hao: i + 1,
                phucThan: napBatThuan,
                lucThan: ltBatThuan,
                chiHanh: getChiHanh(napBatThuan),
                phiThan: phiThan,
                batThuanQue: batThuanName
            });
        }
    }
    return dsPhucThan;
}

/**
 * Tính Quẻ Thân (An Quẻ Thân theo âm dương hào Thế và vị trí hào Thế)
 * Quy tắc:
 * - Thế là hào Dương: Hào 1 khởi Tý, Hào 2 Sửu, Hào 3 Dần, Hào 4 Mão, Hào 5 Thìn, Hào 6 Tỵ.
 * - Thế là hào Âm: Hào 1 khởi Ngọ, Hào 2 Mùi, Hào 3 Thân, Hào 4 Dậu, Hào 5 Tuất, Hào 6 Hợi.
 */
function tinhQueThan(chuData, hoChuHanh) {
    let haoThe = -1;
    for (let i = 0; i < 6; i++) {
        if (chuData.n[i].includes("(Thế)")) {
            haoThe = i + 1;
            break;
        }
    }
    if (haoThe === -1) return null;

    // Bit trong chuData.c lưu từ Hào 6 -> Hào 1 (index 0 là Hào 6, index 5 là Hào 1)
    const isTheYang = chuData.c[6 - haoThe] === "1";
    const chiDuong = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ"];
    const chiAm    = ["Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

    const chiQueThan = isTheYang ? chiDuong[haoThe - 1] : chiAm[haoThe - 1];
    const hanhQueThan = CHI_NGU_HANH[chiQueThan];
    const lucThanQueThan = tinhLucThan(hanhQueThan, hoChuHanh);

    // Kiểm tra xem Chi của Quẻ Thân có xuất hiện trong 6 hào quẻ chủ không
    const haoChuaQueThan = [];
    for (let i = 0; i < 6; i++) {
        const chiHao = getChiHanh(chuData.n[i]).split(" ")[0];
        if (chiHao === chiQueThan) {
            haoChuaQueThan.push(i + 1);
        }
    }

    return {
        haoThe: haoThe,
        amDuongThe: isTheYang ? "Dương" : "Âm",
        chi: chiQueThan,
        hanh: hanhQueThan,
        lucThan: lucThanQueThan,
        text: `${lucThanQueThan} ${chiQueThan} ${hanhQueThan}`,
        hienDienTaiHao: haoChuaQueThan // Mảng rỗng [] nghĩa là Quẻ Thân bất nhập quẻ
    };
}

// ================= 4. BẢNG TRƯỜNG SINH & VƯỢNG SUY (GIỮ NGUYÊN TỪ HTML NGUỒN) =================
const CHI_LIST = ["Tý","Sửu","Dần","Mão","Thìn","Tỵ","Ngọ","Mùi","Thân","Dậu","Tuất","Hợi"];

const TS_GROUPS = {
    "Dần": "Moc", "Mão": "Moc",
    "Tỵ": "Hoa", "Ngọ": "Hoa",
    "Thân": "Kim", "Dậu": "Kim",
    "Tý": "ThuyTho", "Hợi": "ThuyTho", "Sửu": "ThuyTho", "Thìn": "ThuyTho", "Mùi": "ThuyTho", "Tuất": "ThuyTho"
};

const TS_STAGE_BY_CHI = {
    Moc: { "Hợi":"Trường Sinh","Tý":"Mộc Dục","Sửu":"Quan Đới","Dần":"Lâm Quan","Mão":"Đế Vượng","Thìn":"Suy","Tỵ":"Bệnh","Ngọ":"Tử","Mùi":"Mộ","Thân":"Tuyệt","Dậu":"Thai","Tuất":"Dưỡng" },
    Hoa: { "Dần":"Trường Sinh","Mão":"Mộc Dục","Thìn":"Quan Đới","Tỵ":"Lâm Quan","Ngọ":"Đế Vượng","Mùi":"Suy","Thân":"Bệnh","Dậu":"Tử","Tuất":"Mộ","Hợi":"Tuyệt","Tý":"Thai","Sửu":"Dưỡng" },
    Kim: { "Tỵ":"Trường Sinh","Ngọ":"Mộc Dục","Mùi":"Quan Đới","Thân":"Lâm Quan","Dậu":"Đế Vượng","Tuất":"Suy","Hợi":"Bệnh","Tý":"Tử","Sửu":"Mộ","Dần":"Tuyệt","Mão":"Thai","Thìn":"Dưỡng" },
    ThuyTho: { "Thân":"Trường Sinh","Dậu":"Mộc Dục","Tuất":"Quan Đới","Hợi":"Lâm Quan","Tý":"Đế Vượng","Sửu":"Suy","Dần":"Bệnh","Mão":"Tử","Thìn":"Mộ","Tỵ":"Tuyệt","Ngọ":"Thai","Mùi":"Dưỡng" }
};

function getTruongSinh(haoChi, relChi) {
    const group = TS_GROUPS[haoChi];
    return TS_STAGE_BY_CHI[group] ? TS_STAGE_BY_CHI[group][relChi] : "";
}

const VUONG_SUY_TABLE = {
    "Tý": { "Tý":"Vượng, Trực Nhật/Trực Nguyệt", "Hợi":"Vượng, Lâm Nhật/Lâm Nguyệt", "Sửu":"Hợp, Vượng nhẹ, Vượng bó buộc", "Dần":"Hưu", "Mão":"Hưu + Hình", "Thìn":"Mộ + Suy", "Tỵ":"Tù", "Ngọ":"Tù + Xung Tán", "Mùi":"Tử + Hại", "Thân":"Tướng", "Dậu":"Tướng", "Tuất":"Tử" },
    "Sửu": { "Tý":"Vượng + Hợp", "Hợi":"Tù", "Sửu":"Trực Nhật/Trực Nguyệt, Vượng", "Dần":"Tử", "Mão":"Tử", "Thìn":"Vượng", "Tỵ":"Tướng", "Ngọ":"Tướng + Hại", "Mùi":"Vượng + Xung", "Thân":"Hưu", "Dậu":"Hưu", "Tuất":"Vượng" },
    "Dần": { "Tý":"Tướng", "Hợi":"Tướng + Hợp", "Sửu":"Tù", "Dần":"Vượng, Trực Nhật/Trực Nguyệt", "Mão":"Vượng, Lâm Nhật/Lâm Nguyệt", "Thìn":"Tù", "Tỵ":"Hưu + Hình", "Ngọ":"Hưu", "Mùi":"Tù + Mộ", "Thân":"Tử + Xung", "Dậu":"Tử", "Tuất":"Tù" },
    "Mão": { "Tý":"Tướng + Hình", "Hợi":"Tướng", "Sửu":"Tù", "Dần":"Vượng, Lâm Nhật/Lâm Nguyệt", "Mão":"Vượng, Trực Nhật/Trực Nguyệt", "Thìn":"Tù", "Tỵ":"Hưu", "Ngọ":"Hưu", "Mùi":"Tù + Mộ", "Thân":"Tử", "Dậu":"Tử + Xung", "Tuất":"Vượng + Hợp" },
    "Thìn": { "Tý":"Vượng", "Hợi":"Tù", "Sửu":"Vượng", "Dần":"Tử", "Mão":"Tử", "Thìn":"Vượng, Trực Nhật/Trực Nguyệt", "Tỵ":"Tướng", "Ngọ":"Tướng", "Mùi":"Vượng", "Thân":"Hưu", "Dậu":"Hưu", "Tuất":"Vượng + Xung" },
    "Tỵ": { "Tý":"Tử", "Hợi":"Tử + Xung", "Sửu":"Hưu", "Dần":"Vượng + Hình", "Mão":"Vượng", "Thìn":"Hưu", "Tỵ":"Vượng, Trực Nhật/Trực Nguyệt", "Ngọ":"Vượng, Lâm Nhật/Lâm Nguyệt", "Mùi":"Hưu", "Thân":"Tù + Hình", "Dậu":"Tù", "Tuất":"Hưu + Mộ" },
    "Ngọ": { "Tý":"Tử + Xung", "Hợi":"Tử", "Sửu":"Hưu + Hại", "Dần":"Tướng", "Mão":"Tướng", "Thìn":"Hưu", "Tỵ":"Vượng, Lâm Nhật/Lâm Nguyệt", "Ngọ":"Vượng, Trực Nhật/Trực Nguyệt", "Mùi":"Hưu + Hợp", "Thân":"Tù", "Dậu":"Tù", "Tuất":"Hưu + Mộ" },
    "Mùi": { "Tý":"Vượng + Hại", "Hợi":"Tù", "Sửu":"Vượng + Xung", "Dần":"Tử", "Mão":"Tử", "Thìn":"Vượng", "Tỵ":"Tướng", "Ngọ":"Tướng + Hợp", "Mùi":"Vượng, Trực Nhật/Trực Nguyệt", "Thân":"Hưu", "Dậu":"Hưu", "Tuất":"Vượng" },
    "Thân": { "Tý":"Hưu", "Hợi":"Hưu + Hại", "Sửu":"Vượng + Mộ", "Dần":"Tử + Xung", "Mão":"Tử", "Thìn":"Tướng", "Tỵ":"Tử + Hình", "Ngọ":"Tử", "Mùi":"Tướng", "Thân":"Vượng, Trực Nhật/Trực Nguyệt", "Dậu":"Vượng, Lâm Nhật/Lâm Nguyệt", "Tuất":"Tướng" },
    "Dậu": { "Tý":"Hưu + Phá", "Hợi":"Hưu", "Sửu":"Vượng + Mộ", "Dần":"Tù", "Mão":"Tù + Xung", "Thìn":"Vượng + Hợp", "Tỵ":"Tử", "Ngọ":"Tử", "Mùi":"Vượng", "Thân":"Vượng, Lâm Nhật/Lâm Nguyệt", "Dậu":"Vượng, Trực Nhật/Trực Nguyệt", "Tuất":"Tướng" },
    "Tuất": { "Tý":"Vượng", "Hợi":"Tù", "Sửu":"Tướng", "Dần":"Tử", "Mão":"Tử + Hợp", "Thìn":"Vượng + Xung", "Tỵ":"Tướng", "Ngọ":"Tướng", "Mùi":"Vượng", "Thân":"Hưu", "Dậu":"Hưu", "Tuất":"Vượng, Trực Nhật/Trực Nguyệt" },
    "Hợi": { "Tý":"Vượng, Lâm Nhật/Lâm Nguyệt", "Hợi":"Vượng, Trực Nhật/Trực Nguyệt", "Sửu":"Tử", "Dần":"Hưu + Hợp", "Mão":"Hưu", "Thìn":"Tử + Mộ", "Tỵ":"Tù + Xung", "Ngọ":"Tù", "Mùi":"Tử", "Thân":"Tướng + Hại", "Dậu":"Tướng", "Tuất":"Tử" }
};

function resolveVuongSuy(raw, ctx) {
    let s = raw;
    const variantOf = (label) => (ctx === "Nhật" ? label + " Nhật" : label + " Nguyệt");
    if (s.includes("Trực Nhật/Trực Nguyệt")) {
        const variant = variantOf("Trực");
        let rest = s.replace("Trực Nhật/Trực Nguyệt", "").trim().replace(/^,|,$/g, "").trim();
        s = rest ? `${rest} + ${variant}` : variant;
    } else if (s.includes("Lâm Nhật/Lâm Nguyệt")) {
        const variant = variantOf("Lâm");
        let rest = s.replace("Lâm Nhật/Lâm Nguyệt", "").trim().replace(/^,|,$/g, "").trim();
        s = rest ? `${rest} + ${variant}` : variant;
    }
    return s;
}

// ================= 5. HÀM LẬP QUẺ LỤC HÀO TỔNG HỢP (KẾT HỢP TOÀN BỘ THÔNG SỐ) =================

/**
 * Lập đầy đủ thông tin Lục Hào cho một quẻ bất kỳ
 * @param {string} tenQueChu - Tên quẻ chuẩn trong dataDich (vd: "Trạch Phong Đại Quá")
 * @param {number[]} haoDongArr - Mảng các hào động từ 1..6 (vd: [1, 4], hoặc [] nếu tĩnh)
 * @returns {object|null} Đối tượng chứa toàn bộ thông tin Lục Hào + chuỗi text hiển thị
 */
function lapQueLucHao(tenQueChu, haoDongArr = []) {
    const infoChu = findQueByName(tenQueChu);
    if (!infoChu) return null;

    const { data: chuData, cungKey, cung, viTriTrongCung } = infoChu;
    const dongSorted = [...new Set(haoDongArr)].filter(h => h >= 1 && h <= 6).sort((a, b) => a - b);

    // 1. Trạng thái Quẻ (Du hồn / Quy hồn / Bát thuần / Thế thứ mấy)
    const trangThai = getTrangThaiQue(viTriTrongCung);

    // 2. Phục Thần (nếu có)
    const dsPhucThan = timPhucThan(cungKey, chuData);

    // 3. Quẻ Thân
    const queThan = tinhQueThan(chuData, cung.hanh);

    // 4. Tính Quẻ Biến & Hào Biến (nếu có hào động)
    let infoBien = null;
    if (dongSorted.length > 0) {
        let chuCodeArr = chuData.c.split("");
        dongSorted.forEach(haoThu => {
            let bitIndex = 6 - haoThu;
            chuCodeArr[bitIndex] = chuCodeArr[bitIndex] === "1" ? "0" : "1";
        });
        infoBien = findQueByCode(chuCodeArr.join(""));
    }

    // 5. Chi tiết từng hào (từ Hào 1 -> Hào 6)
    const danhSachHao = [];
    const danhSachHaoDong = [];
    let haoThe = -1;
    let haoUng = -1;

    for (let i = 0; i < 6; i++) {
        const haoThu = i + 1;
        const napChu = chuData.n[i];
        const isThe = napChu.includes("(Thế)");
        const isUng = napChu.includes("(Ứng)");
        const isDong = dongSorted.includes(haoThu);

        if (isThe) haoThe = haoThu;
        if (isUng) haoUng = haoThu;

        const phucTaiHao = dsPhucThan.find(p => p.hao === haoThu) || null;

        let thongTinBien = null;
        if (infoBien) {
            const napGocBien = infoBien.data.n[i];
            const chiHanhBien = getChiHanh(napGocBien);
            const lucThanBien = tinhLucThan(getHanh(chiHanhBien), cung.hanh);
            thongTinBien = {
                lucThan: lucThanBien,
                chiHanh: chiHanhBien,
                fullText: `${lucThanBien} ${chiHanhBien}`
            };
        }

        const itemHao = {
            hao: haoThu,
            amDuong: chuData.c[5 - i] === "1" ? "Dương" : "Âm",
            napGiap: napChu.replace(/\(Thế\)|\(Ứng\)/g, "").trim(),
            lucThan: getLucThanName(napChu),
            chiHanh: getChiHanh(napChu),
            isThe: isThe,
            isUng: isUng,
            isDong: isDong,
            phucThan: phucTaiHao,
            haoBien: isDong ? thongTinBien : null
        };

        danhSachHao.push(itemHao);
        if (isDong) {
            danhSachHaoDong.push(itemHao);
        }
    }

    // 6. Xuất chuỗi text thuần sạch sẽ để hiển thị / copy
    let textOut = `QUẺ CHỦ: ${tenQueChu} — ${trangThai.ten}\n`;
    textOut += `Họ Quẻ: Họ ${cung.name} (Hành ${cung.hanh})\n`;
    textOut += `Thế: Hào ${haoThe} | Ứng: Hào ${haoUng}\n`;
    if (queThan) {
        const viTriQT = queThan.hienDienTaiHao.length > 0 
            ? `(hiện ở Hào ${queThan.hienDienTaiHao.join(", ")})` 
            : `(bất nhập quẻ)`;
        textOut += `Quẻ Thân: ${queThan.text} ${viTriQT}\n`;
    }

    if (dsPhucThan.length > 0) {
        const ptStr = dsPhucThan.map(p => `${p.phucThan} (phục dưới Hào ${p.hao}: ${p.phiThan})`).join("; ");
        textOut += `Phục Thần: ${ptStr}\n`;
    } else {
        textOut += `Phục Thần: Không có (đủ 5 Lục Thân)\n`;
    }

    textOut += `\n--- CHI TIẾT 6 HÀO ---\n`;
    for (let i = 5; i >= 0; i--) {
        const h = danhSachHao[i];
        let line = `Hào ${h.hao}: ${h.napGiap}`;
        if (h.isThe) line += " [Thế]";
        if (h.isUng) line += " [Ứng]";
        if (h.phucThan) line += ` {Phục: ${h.phucThan.phucThan}}`;
        if (h.isDong && h.haoBien) {
            line += `  ==Động==>  Biến: ${h.haoBien.fullText}`;
        }
        textOut += line + "\n";
    }

    if (infoBien) {
        const trangThaiBien = getTrangThaiQue(infoBien.viTriTrongCung);
        textOut += `\nQUẺ BIẾN: ${infoBien.name} — ${trangThaiBien.ten} (Họ ${infoBien.cung.name})\n`;
    } else {
        textOut += `\nTRẠNG THÁI: Quẻ Tĩnh (Không có hào động)\n`;
    }

    return {
        tenQueChu: tenQueChu,
        hoQue: `Họ ${cung.name}`,
        hanhHoQue: cung.hanh,
        trangThaiQue: trangThai, // { ten, isDuHon, isQuyHon }
        haoThe: haoThe,
        haoUng: haoUng,
        queThan: queThan,
        phucThan: dsPhucThan,
        danhSachHao: danhSachHao,
        danhSachHaoDong: danhSachHaoDong,
        tenQueBien: infoBien ? infoBien.name : null,
        trangThaiQueBien: infoBien ? getTrangThaiQue(infoBien.viTriTrongCung) : null,
        text: textOut
    };
}
