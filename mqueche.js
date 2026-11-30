/* =========================================================================
 * mqueche.js — MODULE TÍNH QUẺ CHẾ (BẢN ĐẦY ĐỦ & TỰ ĐỘNG TƯƠNG THÍCH DOM)
 * ========================================================================= */
(function () {
    "use strict";

    // Bảng Ngũ hành & Quan hệ Địa Chi chuẩn hóa đồng bộ m01-m08
    const CHI_HANH = {
        "Tý": "Thủy", "Sửu": "Thổ", "Dần": "Mộc", "Mão": "Mộc",
        "Thìn": "Thổ", "Tỵ": "Hỏa", "Ngọ": "Hỏa", "Mùi": "Thổ",
        "Thân": "Kim", "Dậu": "Kim", "Tuất": "Thổ", "Hợi": "Thủy"
    };
    const SINH_MAP = { "Kim": "Thủy", "Thủy": "Mộc", "Mộc": "Hỏa", "Hỏa": "Thổ", "Thổ": "Kim" };
    const KHAC_MAP = { "Kim": "Mộc", "Mộc": "Thổ", "Thổ": "Thủy", "Thủy": "Hỏa", "Hỏa": "Kim" };

    const XUNG_MAP = {
        "Tý": "Ngọ", "Ngọ": "Tý", "Sửu": "Mùi", "Mùi": "Sửu",
        "Dần": "Thân", "Thân": "Dần", "Mão": "Dậu", "Dậu": "Mão",
        "Thìn": "Tuất", "Tuất": "Thìn", "Tỵ": "Hợi", "Hợi": "Tỵ"
    };
    const HOP_MAP = {
        "Tý": "Sửu", "Sửu": "Tý", "Dần": "Hợi", "Hợi": "Dần",
        "Mão": "Tuất", "Tuất": "Mão", "Thìn": "Dậu", "Dậu": "Thìn",
        "Tỵ": "Thân", "Thân": "Tỵ", "Ngọ": "Mùi", "Mùi": "Ngọ"
    };
    const HAI_MAP = {
        "Tý": "Mùi", "Mùi": "Tý", "Sửu": "Ngọ", "Ngọ": "Sửu",
        "Dần": "Tỵ", "Tỵ": "Dần", "Mão": "Thìn", "Thìn": "Mão",
        "Thân": "Hợi", "Hợi": "Thân", "Dậu": "Tuất", "Tuất": "Dậu"
    };
    const PHA_MAP = {
        "Tý": "Dậu", "Dậu": "Tý", "Sửu": "Thìn", "Thìn": "Sửu",
        "Dần": "Hợi", "Hợi": "Dần", "Mão": "Ngọ", "Ngọ": "Mão",
        "Tỵ": "Thân", "Thân": "Tỵ", "Mùi": "Tuất", "Tuất": "Mùi"
    };
    const MO_MAP = {
        "Dần": "Mùi", "Mão": "Mùi",
        "Tỵ": "Tuất", "Ngọ": "Tuất",
        "Tý": "Thìn", "Hợi": "Thìn",
        "Thân": "Sửu", "Dậu": "Sửu"
    };
    const THOAI_MAP = {
        "Tý": "Hợi", "Sửu": "Tuất", "Thìn": "Sửu", "Mùi": "Thìn",
        "Tuất": "Mùi", "Mão": "Dần", "Ngọ": "Tỵ", "Dậu": "Thân"
    };
    const HINH_CHAINS = [
        ["Tý", "Mão"], ["Mão", "Tý"],
        ["Dần", "Tỵ"], ["Tỵ", "Thân"], ["Thân", "Dần"],
        ["Sửu", "Tuất"], ["Tuất", "Mùi"], ["Mùi", "Sửu"]
    ];
    const TAM_HINH_SETS = [
        ["Dần", "Tỵ", "Thân"],
        ["Sửu", "Tuất", "Mùi"]
    ];

    const LUC_THAN_LIST = ["Phụ Mẫu", "Huynh Đệ", "Tử Tôn", "Thê Tài", "Quan Quỷ"];

    // Chuẩn hóa tiếng Việt không dấu để làm Auto-correct / Autofill
    function boDau(str) {
        return String(str || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d").replace(/Đ/g, "D")
            .toLowerCase()
            .replace(/\s+/g, " ")
            .trim();
    }

    function tachLucThan(napStr) {
        return napStr.replace(/\(Thế\)|\(Ứng\)/g, "").trim().split(/\s+/).slice(0, -2).join(" ");
    }

    // Lập danh mục 64 quẻ từ dataDich của code nền
    function layDanhMuc64Que() {
        const list = [];
        if (typeof dataDich === "undefined") return list;
        for (const cungKey in dataDich) {
            const cung = dataDich[cungKey];
            if (!cung || !cung.quẻ) continue;
            for (const qName in cung.quẻ) {
                list.push({
                    cungKey: cungKey,
                    cungName: cung.name,
                    cungHanh: cung.hanh,
                    qName: qName,
                    normName: boDau(qName),
                    data: cung.quẻ[qName]
                });
            }
        }
        return list;
    }

    // Tính bậc Vượng Suy (5: Vượng, 4: Tướng, 3: Hưu, 2: Tù, 1: Tử) từ VUONG_SUY_TABLE nền
    function getRank(chi, chiTru) {
        if (!chi || !chiTru || typeof VUONG_SUY_TABLE === "undefined") return 3;
        if (!VUONG_SUY_TABLE[chi] || !VUONG_SUY_TABLE[chi][chiTru]) return 3;
        const raw = VUONG_SUY_TABLE[chi][chiTru];
        const first = raw.split(/[,+]/)[0].trim();
        if (first.indexOf("Vượng") === 0) return 5;
        if (first.indexOf("Tướng") === 0) return 4;
        if (first.indexOf("Hưu") === 0) return 3;
        if (first.indexOf("Tù") === 0) return 2;
        if (first.indexOf("Tử") === 0) return 1;
        return 3;
    }

    function getRankLabel(r) {
        return { 5: "Vượng", 4: "Tướng", 3: "Hưu", 2: "Tù", 1: "Tử" }[r] || "Hưu";
    }

    function laSinh(chiA, chiB) { return SINH_MAP[CHI_HANH[chiA]] === CHI_HANH[chiB]; }
    function laKhac(chiA, chiB) { return KHAC_MAP[CHI_HANH[chiA]] === CHI_HANH[chiB]; }
    function laXung(chiA, chiB) { return XUNG_MAP[chiA] === chiB; }
    function laHop(chiA, chiB) { return HOP_MAP[chiA] === chiB; }
    function laHai(chiA, chiB) { return HAI_MAP[chiA] === chiB; }
    function laPha(chiA, chiB) { return PHA_MAP[chiA] === chiB; }
    function laHinh(chiA, chiB) { return HINH_CHAINS.some(p => p[0] === chiA && p[1] === chiB); }

    // Lấy Tứ Trị & Tuần Không đang hiện hành trên trang
    function layBoiCanhThoiGian() {
        const g = (id) => { const e = document.getElementById(id); return e ? e.value.trim() : ""; };
        const parseChi = (s) => { const p = s.split(/\s+/).filter(Boolean); return p.length ? p[p.length - 1] : ""; };

        const nhatFull = g("mNhat");
        const nguyetFull = g("mNguyet");
        const tueFull = g("mThaiTue");
        const thoiFull = g("mThoi");

        const nhatChi = parseChi(nhatFull);
        const nguyetChi = parseChi(nguyetFull);
        const tueChi = parseChi(tueFull);
        const thoiChi = parseChi(thoiFull);

        let tkChi = [g("m01_tkChi1"), g("m01_tkChi2")].filter(Boolean);
        if (!tkChi.length && window.LH_BRIDGE) {
            try {
                const b = window.LH_BRIDGE.collect();
                tkChi = (b && b.tuanKhong && b.tuanKhong.chi) ? b.tuanKhong.chi : [];
            } catch (e) {}
        }

        return { nhatFull, nguyetFull, tueFull, thoiFull, nhatChi, nguyetChi, tueChi, thoiChi, tkChi };
    }

    // Dựng cấu trúc 6 hào của Quẻ Chủ & Quẻ Biến ứng với một tổ hợp hào động `dongArr`
    function dungCauTrucQue(queItem, dongArr) {
        const data = queItem.data;
        const haoList = [];
        for (let h = 1; h <= 6; h++) {
            const i = h - 1;
            const nap = data.n[i];
            const chiHanh = (typeof getChiHanh === "function") ? getChiHanh(nap) : nap.replace(/\(Thế\)|\(Ứng\)/g, "").trim().split(/\s+/).slice(-2).join(" ");
            const chi = chiHanh.split(" ")[0];
            const hanh = (typeof getHanh === "function") ? getHanh(chiHanh) : (chiHanh.split(" ")[1] || CHI_HANH[chi] || "");
            const theUng = nap.includes("(Thế)") ? "Thế" : (nap.includes("(Ứng)") ? "Ứng" : "");
            haoList.push({
                hao: h,
                nap: nap,
                lucThan: tachLucThan(nap),
                chi: chi,
                hanh: hanh,
                theUng: theUng,
                isDong: dongArr.includes(h)
            });
        }

        let bienQue = null;
        if (dongArr.length > 0 && typeof findQueByCode === "function") {
            const bits = data.c.split("");
            dongArr.forEach(h => {
                const idx = 6 - h;
                bits[idx] = bits[idx] === "1" ? "0" : "1";
            });
            const found = findQueByCode(bits.join(""));
            if (found && found.data) {
                const bienHaoList = [];
                for (let h = 1; h <= 6; h++) {
                    const i = h - 1;
                    const napB = found.data.n[i];
                    const chB = (typeof getChiHanh === "function") ? getChiHanh(napB) : napB.replace(/\(Thế\)|\(Ứng\)/g, "").trim().split(/\s+/).slice(-2).join(" ");
                    const chiB = chB.split(" ")[0];
                    const hanhB = (typeof getHanh === "function") ? getHanh(chB) : (chB.split(" ")[1] || CHI_HANH[chiB] || "");
                    const ltB = (typeof tinhLucThan === "function") ? tinhLucThan(hanhB, queItem.cungHanh) : tachLucThan(napB);
                    bienHaoList.push({
                        hao: h,
                        nap: napB,
                        chi: chiB,
                        hanh: hanhB,
                        lucThan: ltB
                    });
                }
                bienQue = { name: found.name, cungName: found.cung.name, haoList: bienHaoList };
            }
        }
        return { haoList, bienQue };
    }

    /* =====================================================================
     * BỘ LỌC & CHẤM ĐIỂM TỔ HỢP HÀO ĐỘNG CHO QUẺ CHẾ (KẾT HỢP M01 - M08 & MCL)
     * ===================================================================== */
    function danhGiaToHopQueChe(queItem, dongArr, dungThanChon, ctx) {
        const { haoList, bienQue } = dungCauTrucQue(queItem, dongArr);
        const haoThe = haoList.find(h => h.theUng === "Thế");
        const haoUng = haoList.find(h => h.theUng === "Ứng");
        const dsHaoDung = haoList.filter(h => h.lucThan === dungThanChon);

        let dungBienList = [];
        if (dsHaoDung.length === 0 && bienQue) {
            dongArr.forEach(h => {
                const hb = bienQue.haoList[h - 1];
                if (hb && hb.lucThan === dungThanChon) {
                    dungBienList.push({ ...hb, tuHaoDong: h });
                }
            });
        }

        if (!haoThe || !haoUng) {
            return { hopLe: false, lyDoLoai: ["Thiếu dữ liệu Thế hoặc Ứng trong quẻ."] };
        }
        if (dsHaoDung.length === 0 && dungBienList.length === 0) {
            return { hopLe: false, lyDoLoai: [`Dụng Thần "${dungThanChon}" không hiện diện trong Quẻ Chính lẫn Hào Biến (ẩn Phục Thần, không phù hợp lập Quẻ Chế chủ động).`] };
        }

        const batOn = [];
        const diemCong = [];
        const trungTinh = [];
        let score = 50;

        const nhat = ctx.nhatChi;
        const nguyet = ctx.nguyetChi;
        const tue = ctx.tueChi;
        const tkChi = ctx.tkChi || [];

        const allActiveChis = [nhat, nguyet, tue, haoThe.chi, haoUng.chi, ...dsHaoDung.map(d => d.chi)];
        dongArr.forEach(h => {
            allActiveChis.push(haoList[h - 1].chi);
            if (bienQue) allActiveChis.push(bienQue.haoList[h - 1].chi);
        });

        // 1. Kiểm tra nội tại của từng hào trọng điểm (Thế / Ứng / Dụng Thần)
        function kiemTraHaoTrongDiem(hObj, vaiTro) {
            const chi = hObj.chi;
            const rankNguyet = getRank(chi, nguyet);
            const rankNhat = getRank(chi, nhat);
            const isDong = hObj.isDong;
            const hb = (isDong && bienQue) ? bienQue.haoList[hObj.hao - 1] : null;

            // a) Tuần Không
            if (tkChi.includes(chi)) {
                if (rankNguyet <= 2 && rankNhat <= 2 && !isDong) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) rơi vào CHÂN KHÔNG (Tuần Không + Hưu/Tù/Tử).`);
                } else {
                    score -= 8;
                    trungTinh.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) lâm Tuần Không (chờ xuất Không).`);
                }
            }

            // b) Nhật/Nguyệt Xung - Phá
            if (nguyet && laXung(nguyet, chi)) {
                const coNeoNhat = nhat && (nhat === chi || laHop(nhat, chi));
                const coNeoBien = hb && laHop(hb.chi, chi);
                if (!coNeoNhat && !coNeoBien) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) bị NGUYỆT PHÁ (Nguyệt ${nguyet} xung, không có dây neo Hợp/Trực).`);
                } else {
                    score -= 5;
                    trungTinh.push(`${vaiTro} bị Nguyệt xung nhưng có dây neo giữ.`);
                }
            }
            if (nhat && laXung(nhat, chi)) {
                if (rankNguyet <= 2 && !isDong) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) bị NHẬT PHÁ (Nhật ${nhat} xung khi đang Tù/Tử).`);
                } else if (!isDong && rankNguyet >= 4) {
                    score += 5;
                    diemCong.push(`${vaiTro} được Nhật ${nhat} xung thành ÁM ĐỘNG có lực.`);
                }
            }

            // c) Nhập Mộ 3 tầng
            const moChi = MO_MAP[chi];
            if (moChi) {
                if (nhat === moChi || nguyet === moChi) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) bị NHẬP MỘ tại ${nhat === moChi ? "Nhật" : "Nguyệt"} (${moChi}) → bị nhốt mất lực.`);
                }
                if (!isDong) {
                    dongArr.forEach(hd => {
                        const chiD = haoList[hd - 1].chi;
                        if (chiD === moChi && !(nhat && laKhac(nhat, chiD)) && !(nguyet && laKhac(nguyet, chiD))) {
                            batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) bị Hào Động ${hd} (${chiD}) thu vào MỘ.`);
                        }
                    });
                }
                if (isDong && hb && hb.chi === moChi) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) ĐỘNG HÓA MỘ (${hb.chi}) → tự chui vào rọ, trói buộc.`);
                }
            }

            // d) Hình / Hại / Phá từ Nhật - Nguyệt
            if (nguyet) {
                if (laKhac(nguyet, chi) && (!nhat || (!laSinh(nhat, chi) && nhat !== chi))) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) bị Nguyệt Lệnh (${nguyet}) khắc thương mà không có Nhật cứu.`);
                }
                if (laHinh(nguyet, chi)) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) bị Nguyệt (${nguyet}) HÌNH.`);
                }
                if (laHai(nguyet, chi)) {
                    score -= 10;
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) bị Nguyệt (${nguyet}) LỤC HẠI.`);
                }
                if (laPha(nguyet, chi) && !laXung(nguyet, chi)) {
                    score -= 6;
                    trungTinh.push(`${vaiTro} vướng Lục Phá với Nguyệt (${nguyet}).`);
                }
            }
            if (nhat) {
                if (laHinh(nhat, chi)) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) bị Nhật (${nhat}) HÌNH.`);
                }
                if (laHai(nhat, chi)) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) bị Nhật (${nhat}) LỤC HẠI.`);
                }
            }

            // e) Xét Hào Biến của chính hào trọng điểm nếu nó Động
            if (isDong && hb) {
                if (laKhac(hb.chi, chi)) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) động hóa HỒI ĐẦU KHẮC (${hb.chi}) → tự chuốc họa.`);
                }
                if (laXung(hb.chi, chi)) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) động hóa PHẢN NGÂM / XUNG (${hb.chi}) → bất ổn, đảo lộn.`);
                }
                if (THOAI_MAP[chi] === hb.chi) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) động hóa THOÁI THẦN (${hb.chi}) → suy yếu, lùi bước.`);
                }
                if (laHinh(hb.chi, chi) || laHai(hb.chi, chi)) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) động hóa Hình/Hại ngược (${hb.chi}).`);
                }
                if (laSinh(hb.chi, chi)) {
                    score += 18;
                    diemCong.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) động được Hào Biến (${hb.chi}) HỒI ĐẦU SINH (đại cát).`);
                }
                if (laHop(hb.chi, chi)) {
                    score += 12;
                    diemCong.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) động hóa HỢP (${hb.chi}) → bền chặt, neo giữ tốt.`);
                }
            }

            // f) Đánh giá nền Vượng Suy
            if (rankNguyet >= 4 || rankNhat >= 4) {
                score += 10;
                diemCong.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) đắc lực (${getRankLabel(rankNguyet)} tại Nguyệt, ${getRankLabel(rankNhat)} tại Nhật).`);
            } else if (rankNguyet <= 2 && rankNhat <= 2 && !isDong) {
                batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) quá suy nhược (Nguyệt ${getRankLabel(rankNguyet)}, Nhật ${getRankLabel(rankNhat)}).`);
            }
        }

        kiemTraHaoTrongDiem(haoThe, "THẾ");
        if (haoUng.hao !== haoThe.hao) kiemTraHaoTrongDiem(haoUng, "ỨNG");
        dsHaoDung.forEach(hd => {
            if (hd.hao !== haoThe.hao && hd.hao !== haoUng.hao) {
                kiemTraHaoTrongDiem(hd, `DỤNG THẦN (${dungThanChon})`);
            }
        });

        // Kiểm tra Tam Hình hội đủ 3 chi
        TAM_HINH_SETS.forEach(set => {
            if (set.every(c => allActiveChis.includes(c))) {
                batOn.push(`Hội đủ TAM HÌNH (${set.join(" - ")}) giữa Tứ Trị và các hào trọng điểm.`);
            }
        });

        // 2. Kiểm tra tương tác của HÀO ĐỘNG và HÀO BIẾN lên Thế - Ứng - Dụng Thần
        const mucTieuList = [
            { obj: haoThe, ten: "THẾ" },
            { obj: haoUng, ten: "ỨNG" },
            ...dsHaoDung.map(d => ({ obj: d, ten: `DỤNG THẦN (${dungThanChon})` }))
        ];

        dongArr.forEach(hDongNum => {
            const hDong = haoList[hDongNum - 1];
            const hBien = bienQue ? bienQue.haoList[hDongNum - 1] : null;

            if (hBien && laKhac(hBien.chi, hDong.chi) && hDong.hao !== haoThe.hao && !dsHaoDung.some(d => d.hao === hDong.hao)) {
                if (laSinh(hDong.chi, haoThe.chi) || dsHaoDung.some(d => laSinh(hDong.chi, d.chi))) {
                    score -= 8;
                    trungTinh.push(`Hào Động ${hDongNum} (${hDong.chi}) sinh trợ nhưng bị Biến (${hBien.chi}) hồi đầu khắc nên lực giảm.`);
                }
            }

            mucTieuList.forEach(mt => {
                if (mt.obj.hao === hDong.hao) return;

                // Tác động từ Hào Động -> Mục tiêu
                if (laKhac(hDong.chi, mt.obj.chi)) {
                    batOn.push(`Hào Động ${hDongNum} (${hDong.lucThan} ${hDong.chi}) KHẮC trực tiếp ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                }
                if (laXung(hDong.chi, mt.obj.chi)) {
                    batOn.push(`Hào Động ${hDongNum} (${hDong.lucThan} ${hDong.chi}) XUNG vào ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                }
                if (laHinh(hDong.chi, mt.obj.chi)) {
                    batOn.push(`Hào Động ${hDongNum} (${hDong.lucThan} ${hDong.chi}) HÌNH ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                }
                if (laHai(hDong.chi, mt.obj.chi)) {
                    batOn.push(`Hào Động ${hDongNum} (${hDong.lucThan} ${hDong.chi}) LỤC HẠI ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                }

                if (laSinh(hDong.chi, mt.obj.chi)) {
                    score += 15;
                    diemCong.push(`Hào Động ${hDongNum} (${hDong.lucThan} ${hDong.chi}) SINH cho ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                }
                if (laHop(hDong.chi, mt.obj.chi)) {
                    score += 10;
                    diemCong.push(`Hào Động ${hDongNum} (${hDong.lucThan} ${hDong.chi}) LỤC HỢP với ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                }

                // Tác động từ Hào Biến -> Mục tiêu
                if (hBien) {
                    if (laKhac(hBien.chi, mt.obj.chi)) {
                        batOn.push(`Hào Biến vị trí ${hDongNum} (${hBien.lucThan} ${hBien.chi}) KHẮC ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                    }
                    if (laXung(hBien.chi, mt.obj.chi)) {
                        batOn.push(`Hào Biến vị trí ${hDongNum} (${hBien.lucThan} ${hBien.chi}) XUNG ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                    }
                    if (laHinh(hBien.chi, mt.obj.chi) || laHai(hBien.chi, mt.obj.chi)) {
                        batOn.push(`Hào Biến vị trí ${hDongNum} (${hBien.lucThan} ${hBien.chi}) HÌNH/HẠI ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                    }
                    if (laSinh(hBien.chi, mt.obj.chi)) {
                        score += 12;
                        diemCong.push(`Hào Biến vị trí ${hDongNum} (${hBien.lucThan} ${hBien.chi}) SINH cho ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                    }
                    if (laHop(hBien.chi, mt.obj.chi)) {
                        score += 8;
                        diemCong.push(`Hào Biến vị trí ${hDongNum} (${hBien.lucThan} ${hBien.chi}) LỤC HỢP với ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                    }
                }
            });
        });

        // 3. Đối chiếu chéo với MCL_CORE (Module Chiến Lược) nếu động 1 hào
        let mclVerdict = "";
        if (dongArr.length === 1 && window.MCL_CORE && typeof window.MCL_CORE.phanTich === "function") {
            try {
                const kqCL = window.MCL_CORE.phanTich({
                    que: { name: queItem.qName, cung: dataDich[queItem.cungKey], data: queItem.data },
                    hao: dongArr[0],
                    dt: dungThanChon
                });
                if (kqCL && kqCL.ok && kqCL.verdict) {
                    mclVerdict = kqCL.verdict;
                    if (/🚨|❌/.test(mclVerdict)) {
                        batOn.push(`Module Chiến Lược cảnh báo bất ổn: ${mclVerdict}`);
                    } else if (/✅|🟢/.test(mclVerdict)) {
                        score += 15;
                        diemCong.push(`Module Chiến Lược xác nhận thuận: ${mclVerdict}`);
                    }
                }
            } catch (e) {}
        }

        // 4. Phân loại kết quả cuối cùng
        const khongHai = batOn.length === 0;
        let xepHang = "LOAI";
        let nhanXepHang = "❌ LOẠI (Có yếu tố gây hại / bất ổn)";

        if (khongHai) {
            if (diemCong.length >= 2 && score >= 75) {
                xepHang = "S";
                nhanXepHang = "🌟 HẠNG S — TRÒN ĐẸP MỸ MÃN (Thế - Ứng - Dụng được trợ lực & an toàn tuyệt đối)";
            } else {
                xepHang = "A";
                nhanXepHang = "✅ HẠNG A — AN TOÀN / KHÔNG HẠI (Thế - Ứng - Dụng ổn định, không bị hại)";
            }
        }

        return {
            hopLe: khongHai,
            xepHang,
            nhanXepHang,
            score,
            dongArr,
            bienQueName: bienQue ? bienQue.name : "(Quẻ Tĩnh)",
            haoThe,
            haoUng,
            dsHaoDung,
            dungBienList,
            batOn,
            diemCong,
            trungTinh,
            mclVerdict
        };
    }

    /* =====================================================================
     * GIAO DIỆN UI & KHỞI TẠO AN TOÀN CHO PHICUNGTUTRUV3.HTML
     * ===================================================================== */
    const lucThanOpts = LUC_THAN_LIST.map(lt => `<option value="${lt}">${lt}</option>`).join("");

    const boxHtml = `
        <div class="header" style="border-bottom: 1px solid var(--gold, #d4af37); padding: 5px 0 10px 0; margin-bottom: 15px; display:flex; justify-content:space-between; align-items:center;">
            <h1 style="font-size: 1.1rem; color: var(--gold, #d4af37); margin: 0; text-transform: uppercase;">MODULE TÍNH QUẺ CHẾ (TỔNG HỢP M01–M08)</h1>
            <button type="button" id="mqc_toggleBtn" class="btn-secondary" style="width:auto; margin:0; padding:4px 10px; font-size:0.7rem; background:transparent; border:1px solid var(--gold, #d4af37); color:var(--gold, #d4af37); border-radius:6px; cursor:pointer;">&#9650; Thu gọn</button>
        </div>

        <div id="mqc_body">
            <p style="font-size:0.74rem; color:#aaa; margin:0 0 12px; line-height:1.45;">
                Nhập tên Quẻ muốn chế (gõ tắt không dấu như <b>"thien thuy"</b>, <b>"hoa thien"</b> để tự điền), chọn <b>Dụng Thần</b> cần cầu. Hệ thống sẽ quét toàn bộ phương án Hào Động dựa trên Tứ Trị &amp; logic <b>m01–m08 + Chiến Lược</b> để tìm hào động giúp <b>Thế - Ứng - Dụng Thần</b> an toàn tuyệt đối (không Mộ, Xung, Phá, Hình, Hại) hoặc tròn đẹp mỹ mãn.
            </p>

            <div class="m-grid" style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
                <div class="input-suggest-box" style="position:relative;">
                    <label style="display:block; font-size:0.75rem; margin-bottom:4px;">Tên Quẻ Chế (Tự động sửa &amp; điền)</label>
                    <input type="text" id="mqc_tenQue" placeholder="Vd: thien thuy, hoa thien..." autocomplete="off" style="width:100%; padding:10px; border-radius:8px; border:1px solid #444; background:#252525; color:#fff; box-sizing:border-box;">
                    <div id="mqc_sugQue" class="suggestions-list" style="display:none; position:absolute; left:0; right:0; top:100%; z-index:999; background:#1e1e1e; border:1px solid var(--gold, #d4af37); border-radius:6px; max-height:180px; overflow-y:auto;"></div>
                </div>
                <div class="input-suggest-box">
                    <label style="display:block; font-size:0.75rem; margin-bottom:4px;">Dụng Thần Trọng Điểm Cần Ổn</label>
                    <select id="mqc_dungThan" style="width:100%; padding:10px; border-radius:8px; border:1px solid #444; background:#252525; color:#fff; box-sizing:border-box;">
                        ${lucThanOpts}
                    </select>
                </div>
            </div>

            <div class="m-grid" style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:8px;">
                <div class="input-suggest-box">
                    <label style="display:block; font-size:0.75rem; margin-bottom:4px;">Phạm Vi Quét Hào Động</label>
                    <select id="mqc_cheDoQuet" style="width:100%; padding:10px; border-radius:8px; border:1px solid #444; background:#252525; color:#fff; box-sizing:border-box;">
                        <option value="1">1 Hào Động (Chuẩn Chiến Lược — Khuyên dùng)</option>
                        <option value="1_2">1 Hào Động + 2 Hào Động (Mở rộng)</option>
                        <option value="0_1">Bao gồm cả Quẻ Tĩnh (0 hào) &amp; 1 Hào Động</option>
                    </select>
                </div>
                <div class="input-suggest-box" style="display:flex; align-items:flex-end;">
                    <label style="font-size:0.72rem; cursor:pointer; padding-bottom:8px;">
                        <input type="checkbox" id="mqc_dongBoNen" checked> Tự đồng bộ Quẻ &amp; Hào Động tốt nhất lên Form Nền
                    </label>
                </div>
            </div>

            <div id="mqc_queMatchedInfo" style="font-size:0.75rem; color:var(--gold, #d4af37); margin:6px 0 10px; min-height:18px;"></div>

            <button type="button" class="m-btn-process" id="mqc_tinhBtn" style="width:100%; padding:12px; border-radius:8px; background:var(--gold, #d4af37); color:#000; font-weight:bold; border:none; cursor:pointer; margin-top:4px;">⚡ TÌM HÀO ĐỘNG CHO QUẺ CHẾ</button>
            <textarea id="mqc_output" class="m-output-box" readonly style="display:none; width:100%; min-height:220px; margin-top:12px; padding:10px; border-radius:8px; background:#141414; color:#eaeaea; border:1px solid #444; font-family:monospace; font-size:0.78rem; box-sizing:border-box;"></textarea>
            <button type="button" class="btn-copy" id="mqc_copyBtn" style="display:none; width:100%; padding:10px; margin-top:10px; border-radius:8px; border:1px solid var(--gold, #d4af37); background:transparent; color:var(--gold, #d4af37); font-weight:bold; cursor:pointer;">📋 SAO CHÉP KẾT QUẢ QUẺ CHẾ</button>
            <div class="fallback-box" id="mqc_fallbackBox" style="display:none; margin-top:8px;">
                <textarea id="mqc_fallbackText" readonly style="width:100%; height:100px; background:#111; color:#fff; border:1px solid #555; border-radius:6px; padding:6px;"></textarea>
                <div class="fallback-hint" style="font-size:0.7rem; color:#999;">Trình duyệt chặn copy tự động — bấm vào ô trên để chọn hết rồi copy thủ công</div>
            </div>
        </div>
    `;

    function mqc_mountUI() {
        if (document.getElementById("mqc_tenQue")) return;

        let box = null;
        if (typeof moduleSlot === "function") {
            try {
                box = moduleSlot(boxHtml);
            } catch (e) {
                console.warn("moduleSlot lỗi, chuyển sang chế độ chèn dự phòng:", e);
            }
        }

        if (!box) {
            box = document.createElement("div");
            box.className = "box module-container";
            box.style.marginTop = "16px";
            box.style.padding = "15px";
            box.style.background = "#1b1b1b";
            box.style.border = "1px solid #333";
            box.style.borderRadius = "10px";
            box.innerHTML = boxHtml;

            const targetContainer =
                document.getElementById("module-slots") ||
                document.getElementById("modulesWrapper") ||
                document.getElementById("result") ||
                document.body;
            targetContainer.appendChild(box);
        }

        const $ = (id) => box.querySelector("#" + id);
        if (!$("mqc_tenQue")) return;

        let danhMuc64 = [];
        let selectedQueItem = null;

        function initDanhMuc() {
            if (danhMuc64.length === 0) danhMuc64 = layDanhMuc64Que();
        }

        $("mqc_toggleBtn").addEventListener("click", function () {
            const body = $("mqc_body");
            const hidden = body.style.display === "none";
            body.style.display = hidden ? "block" : "none";
            this.innerHTML = hidden ? "&#9650; Thu gọn" : "&#9660; Mở rộng";
        });

        $("mqc_output").addEventListener("click", function () { this.select(); });
        $("mqc_fallbackText").addEventListener("click", function () { this.select(); });

        function timQueKhop(rawInput) {
            initDanhMuc();
            const q = boDau(rawInput);
            if (!q) return [];
            const tokens = q.split(" ").filter(Boolean);

            const exact = danhMuc64.filter(item => item.normName === q);
            if (exact.length) return exact;

            const starts = danhMuc64.filter(item => item.normName.startsWith(q));
            const containsAll = danhMuc64.filter(item =>
                !item.normName.startsWith(q) && tokens.every(tk => item.normName.includes(tk))
            );
            return [...starts, ...containsAll];
        }

        function chonQueItem(item, updateInputText) {
            selectedQueItem = item;
            if (updateInputText) $("mqc_tenQue").value = item.qName;
            $("mqc_sugQue").style.display = "none";
            $("mqc_queMatchedInfo").innerHTML = `✔ Đã nhận diện: <b>${item.qName}</b> — Họ <b>${item.cungName}</b> (${item.cungHanh})`;
        }

        $("mqc_tenQue").addEventListener("input", function () {
            const raw = this.value;
            const sugBox = $("mqc_sugQue");
            sugBox.innerHTML = "";
            selectedQueItem = null;

            if (typeof dataDich === "undefined") {
                $("mqc_queMatchedInfo").innerHTML = `<span style="color:#e07;">⚠ Chưa nạp được dữ liệu 64 quẻ (dataDich) từ luchao_core.js!</span>`;
                return;
            }

            const matches = timQueKhop(raw);
            if (!raw.trim() || matches.length === 0) {
                sugBox.style.display = "none";
                $("mqc_queMatchedInfo").innerHTML = raw.trim()
                    ? `<span style="color:#e07;">⚠ Không tìm thấy quẻ khớp với "${raw}"</span>`
                    : "";
                return;
            }

            if (matches.length === 1) {
                selectedQueItem = matches[0];
                $("mqc_queMatchedInfo").innerHTML = `✔ Khớp duy nhất: <b>${matches[0].qName}</b> (Họ ${matches[0].cungName} - ${matches[0].cungHanh}) — nhấn Enter hoặc bấm Tính để tự điền.`;
            } else {
                $("mqc_queMatchedInfo").innerHTML = `Gợi ý ${matches.length} quẻ (chọn hoặc gõ thêm): <b>${matches[0].qName}</b>...`;
            }

            matches.slice(0, 10).forEach(item => {
                const div = document.createElement("div");
                div.className = "suggestion-item";
                div.style.padding = "8px 10px";
                div.style.cursor = "pointer";
                div.style.borderBottom = "1px solid #333";
                div.style.fontSize = "0.8rem";
                div.innerText = `${item.qName} (Họ ${item.cungName})`;
                div.addEventListener("click", function () {
                    chonQueItem(item, true);
                });
                sugBox.appendChild(div);
            });
            sugBox.style.display = "block";
        });

        $("mqc_tenQue").addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
                e.preventDefault();
                const matches = timQueKhop(this.value);
                if (matches.length > 0) chonQueItem(matches[0], true);
                $("mqc_tinhBtn").click();
            }
        });

        $("mqc_tenQue").addEventListener("blur", function () {
            setTimeout(() => {
                $("mqc_sugQue").style.display = "none";
                if (!selectedQueItem && this.value.trim()) {
                    const matches = timQueKhop(this.value);
                    if (matches.length > 0) chonQueItem(matches[0], true);
                }
            }, 180);
        });

        function dongBoLenFormNen(queItem, dongArr) {
            const selCung = document.getElementById("selectCung");
            const selQue = document.getElementById("selectQue");
            if (!selCung || !selQue) return;

            selCung.value = queItem.cungKey;
            selCung.dispatchEvent(new Event("change"));

            setTimeout(() => {
                selQue.value = queItem.qName;
                selQue.dispatchEvent(new Event("change"));

                if (typeof selectedDong !== "undefined" && Array.isArray(selectedDong)) {
                    selectedDong.length = 0;
                    dongArr.forEach(h => selectedDong.push(h));
                    if (typeof renderQue === "function") renderQue();
                }
            }, 30);
        }

        $("mqc_tinhBtn").addEventListener("click", function () {
            const rawQue = $("mqc_tenQue").value.trim();
            if (!selectedQueItem && rawQue) {
                const matches = timQueKhop(rawQue);
                if (matches.length > 0) chonQueItem(matches[0], true);
            }
            if (!selectedQueItem) {
                alert("Vui lòng nhập tên Quẻ muốn chế (ví dụ: thiên thủy, hỏa thiên...).");
                return;
            }

            const ctx = layBoiCanhThoiGian();
            if (!ctx.nhatChi || !ctx.nguyetChi) {
                alert("Vui lòng nhập đầy đủ Nhật Thần và Nguyệt Lệnh ở phần Tứ Trị phía trên để hệ thống kiểm tra Mộ, Xung, Phá, Vượng Suy!");
                return;
            }

            const dungThan = $("mqc_dungThan").value;
            const cheDoQuet = $("mqc_cheDoQuet").value;

            const toHopList = [];
            if (cheDoQuet === "0_1") toHopList.push([]);
            for (let h = 1; h <= 6; h++) toHopList.push([h]);
            if (cheDoQuet === "1_2") {
                for (let h1 = 1; h1 <= 5; h1++) {
                    for (let h2 = h1 + 1; h2 <= 6; h2++) {
                        toHopList.push([h1, h2]);
                    }
                }
            }

            const ketQuaTatCa = toHopList.map(dongArr =>
                danhGiaToHopQueChe(selectedQueItem, dongArr, dungThan, ctx)
            );

            const hopLeList = ketQuaTatCa
                .filter(k => k.hopLe)
                .sort((a, b) => b.score - a.score);

            const biLoaiList = ketQuaTatCa.filter(k => !k.hopLe);

            if ($("mqc_dongBoNen").checked) {
                const bestDong = hopLeList.length > 0 ? hopLeList[0].dongArr : [];
                dongBoLenFormNen(selectedQueItem, bestDong);
            }

            let out = `=== KẾT QUẢ TÍNH QUẺ CHẾ (TỔNG HỢP LOGIC M01–M08 & CHIẾN LƯỢC) ===\n`;
            out += `• Quẻ Chủ Chế   : ${selectedQueItem.qName} (Họ ${selectedQueItem.cungName} - ${selectedQueItem.cungHanh})\n`;
            out += `• Dụng Thần Cầu : ${dungThan}\n`;
            out += `• Tứ Trị Áp Dụng: Nhật ${ctx.nhatFull || ctx.nhatChi} | Nguyệt ${ctx.nguyetFull || ctx.nguyetChi}` +
                   (ctx.tueFull ? ` | Tuế ${ctx.tueFull}` : ``) +
                   (ctx.thoiFull ? ` | Thời ${ctx.thoiFull}` : ``) + `\n`;
            out += `• Tuần Không    : ${ctx.tkChi.length ? ctx.tkChi.join(", ") : "Không có"}\n\n`;

            if (hopLeList.length > 0) {
                out += `✅ TÌM THẤY ${hopLeList.length} PHƯƠNG ÁN HÀO ĐỘNG AN TOÀN / ĐẸP CHO QUẺ CHẾ:\n`;
                out += `========================================================================\n`;
                hopLeList.forEach((item, idx) => {
                    const dongLabel = item.dongArr.length === 0
                        ? "QUẺ TĨNH (Không hào động)"
                        : `ĐỘNG HÀO ${item.dongArr.join(", ")} -> Biến Quẻ: ${item.bienQueName}`;
                    out += `\n[#${idx + 1}] ${dongLabel}\n`;
                    out += `    Xếp loại : ${item.nhanXepHang} (Điểm tổng hợp: ${item.score})\n`;
                    out += `    Trục chính: Thế (Hào ${item.haoThe.hao} ${item.haoThe.lucThan} ${item.haoThe.chi}) | Ứng (Hào ${item.haoUng.hao} ${item.haoUng.lucThan} ${item.haoUng.chi}) | Dụng: ${item.dsHaoDung.map(d => `Hào ${d.hao} (${d.chi})`).join(", ")}\n`;

                    if (item.diemCong.length > 0) {
                        out += `    + Điểm Cát / Trợ Lực:\n`;
                        item.diemCong.forEach(c => { out += `      • ${c}\n`; });
                    } else {
                        out += `    + Điểm Cát / Trợ Lực: Không có lực sinh trợ đặc biệt (trạng thái bình hòa tự nhiên).\n`;
                    }

                    if (item.trungTinh.length > 0) {
                        out += `    ~ Lưu ý nhẹ (không gây hại):\n`;
                        item.trungTinh.forEach(t => { out += `      • ${t}\n`; });
                    }
                    out += `    ✔ Cam kết an toàn: Tuyệt đối KHÔNG xung, phá, khắc, hình, hại hay nhập Mộ lên Thế - Ứng - ${dungThan}.\n`;
                });
            } else {
                out += `⚠️ CẢNH BÁO: KHÔNG CÓ PHƯƠNG ÁN HÀO ĐỘNG NÀO TRONG QUẺ "${selectedQueItem.qName}" ĐẠT CHUẨN AN TOÀN TUYỆT ĐỐI VỚI TỨ TRỊ HIỆN TẠI!\n`;
                out += `Lý do: Tại thời điểm Nhật ${ctx.nhatChi} / Nguyệt ${ctx.nguyetChi}, bản thân trục Thế - Ứng - ${dungThan} của quẻ này đã vướng Mộ/Phá/Khắc từ Tứ Trị hoặc mọi hào động đều gây bất lợi.\n`;
                out += `=> Khuyến nghị: Đổi sang tên Quẻ Chế khác hoặc đổi sang khung giờ/ngày Tứ Trị khác.\n`;
            }

            if (biLoaiList.length > 0) {
                out += `\n--- CHI TIẾT CÁC PHƯƠNG ÁN ĐÃ BỊ LOẠI DO GÂY HẠI / BẤT ỔN (${biLoaiList.length} phương án) ---\n`;
                biLoaiList.forEach(item => {
                    const dongLabel = item.dongArr.length === 0 ? "Quẻ Tĩnh" : `Động Hào ${item.dongArr.join(", ")} (Biến ${item.bienQueName})`;
                    out += `• ${dongLabel}:\n`;
                    (item.batOn || item.lyDoLoai || []).forEach(err => { out += `   - [BẤT ỔN] ${err}\n`; });
                });
            }

            out += `\n=== HẾT KẾT QUẢ TÍNH QUẺ CHẾ ===`;

            window.M_QUECHE_DATA = {
                que: selectedQueItem,
                dungThan: dungThan,
                tuTri: ctx,
                hopLe: hopLeList,
                biLoai: biLoaiList
            };

            const outEl = $("mqc_output");
            outEl.value = out;
            outEl.style.display = "block";
            $("mqc_copyBtn").style.display = "block";
            $("mqc_fallbackBox").style.display = "none";
        });

        $("mqc_copyBtn").addEventListener("click", function () {
            const text = $("mqc_output").value;
            if (!text) return;
            const btn = $("mqc_copyBtn");
            function showSuccess() {
                $("mqc_fallbackBox").style.display = "none";
                btn.innerText = "✅ ĐÃ SAO CHÉP KẾT QUẢ QUẺ CHẾ!";
                setTimeout(() => { btn.innerText = "📋 SAO CHÉP KẾT QUẢ QUẺ CHẾ"; }, 2000);
            }
            function showFallback() {
                const fb = $("mqc_fallbackBox");
                const ta = $("mqc_fallbackText");
                ta.value = text;
                fb.style.display = "block";
                ta.focus();
                ta.select();
            }
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(showSuccess).catch(showFallback);
            } else {
                showFallback();
            }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", mqc_mountUI);
    } else {
        mqc_mountUI();
    }
})();
