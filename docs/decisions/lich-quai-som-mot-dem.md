# Quái ra sớm một đêm, bỏ Kẻ bò và Kẻ gào thét
- Theo ý Chip: bỏ hẳn Kẻ bò và Kẻ gào thét, đưa Cầu gai vào chiến dịch, rồi đẩy mọi loại khác lên sớm một đêm.
- Lịch mới, số là đêm ra lần đầu:

| Đêm | Quái mới | Đêm | Quái mới |
|---|---|---|---|
| 1 | Kẻ chết đuối | 11 | Trùng cát |
| 2 | Kẻ trương phình, Kẻ săn | 12 | Kẻ phá công sự |
| 3 | Bóng đêm | 13 | Quái ngư, Áo trắng |
| 4 | Chó biển | 14 | Nhện mẹ |
| 5 | Khổng lồ | 17 | Ốc mượn hồn |
| 6 | Bọ ngựa bay | 18 | Bạch tuộc |
| 7 | **Cầu gai** | 20 | **Lươn điện** |
| 8 | Kẻ xé xác | 21 | Sứa mây |
| 9 | Leviathan | 22 | Núi xác |
| 10 | Cá bay | 23 | đủ tất cả |

- Từ đêm 7 đêm nào cũng có Cầu gai: khoảng 10 con lúc đầu, tới 24 con ở đêm 19. Gai của nó nổ trúng cả đồng bọn, nên nó nguy hiểm mà không làm cả đêm khó hẳn lên.
- **Giữ độ khó theo từng đêm, không theo con quái.** Số lượng được tính lại để tổng máu của mỗi đêm gần bằng đêm cùng số trong lịch cũ, vì người chơi có chừng ấy vàng và chiến công. Con quái ra sớm thì ra ít hơn lúc trước.
- Đo bằng cách cho cùng một đội quân đánh đêm cùng số ở lịch cũ và lịch mới (người chơi máy giỏi trong `normandy/dem20/`, 1 đến 3 hạt giống mỗi đêm). Số lính mất mỗi trận, trận nào thua thì ghi rõ:

| Đêm | Lịch cũ | Lịch mới |
|---|---|---|
| 6 | 22, 13, 4 | 36, 16, 18 |
| 7 | 21, 18 | 17, 18 |
| 8 | 26, 0 | 25, 8 |
| 9 | 1, 0 | 149, 70 |
| 10 | 79, 46 | 7, 0 |
| 11 | 17, 23 | 33, 21 |
| 12 | 72, 63 | 62, 62 |
| 13 | 0, 0 | 13, 14 |
| 14 | 37 | 13 |
| 15 | 10, 19 | 18, 29 |
| 16 | 37, 28 | 92, 75 |
| 17 | 110, 104 | 92, 104 |
| 18 | 117, 91 | 163, 123 |
| 19 | thua | 109 |
| 20 | thua 3 trên 4 trận | thua cả 4 trận |

- Đêm 9 nặng hơn hẳn vì Leviathan tới khi đội quân non hơn một đêm. Có bản thử giảm đêm 6, 9, 13, 16, 18 và 20 cho bằng lịch cũ, nhưng Chip nói khó nặng là bình thường và không cần giảm, nên các đêm đó để nguyên mức nặng.
- Người chơi máy đơn giản (`tools/play.mjs`) chơi từ đầu, mỗi lịch hai ván: lịch cũ một ván còn đứng sau đêm 7 và một ván thua đêm 7, lịch mới thua ở đêm 6 và đêm 7. Từ đêm 21 trở đi chỉ tính tổng máu, chưa cho máy đánh thử.
- Đêm 19 trước đây là đêm của Bạch tuộc, giờ trống nên trộn mới: Cầu gai, Trùng cát, Kẻ phá công sự, chó biển và ba Bạch tuộc. Tên đêm là "Trước cơn bão".
- Đêm 20 giữ nguyên bộ khung đã chỉnh kỹ, thêm 9 Lươn điện và 12 Cầu gai vào chỗ của hai con đã bỏ. Đêm đó có bão nên sét nhảy xa hơn.
- Sau đêm 20, năm đêm lặp lại là: Sứa mây, Núi xác, đủ tất cả, đêm của Lươn điện, đêm của những con bay và lăn.
- Nhện mẹ trước đây đẻ ra Kẻ bò, giờ đẻ ra chó biển: 3 con mỗi 9 giây thay vì 5, vì chó biển nhanh và lì hơn.
- **Máy phát dự phòng** trước đây chống tiếng gào làm tắt đèn. Giờ nó chống sét của Lươn điện, nên chỉ mở bán từ buổi tối đêm 20 (`from` trong `TECH`). Ai đã mua thì vẫn giữ.
- Manh mối đổi theo: bụng Leviathan tìm thấy sau đêm 9, tấm thẻ ghi "Nr. 9" (đã chụp lại), mẩu báo năm 1939 sau đêm 8, bản danh sách của Berlin theo lịch mới. Hai câu có số đêm đã đọc lại bằng đúng giọng cũ ở cả hai thứ tiếng (`tools/voice/finds_line.py` ghép một câu vào tệp có sẵn).
- Lươn điện giờ là hàng cuối của Berlin ("Hàng 20: mọi thứ còn lại"). Chỉ Sứa mây và Núi xác là lớn lên từ huyết thanh bom làm tràn ra.
- Tên của hai con đã bỏ vẫn nằm trong `js/i18n.js`, vì bản lưu cũ còn ghi ai bị chúng giết. Tiếng kêu của lính về Kẻ gào thét vẫn nằm trong gói giọng nói mà không ai dùng: bỏ đi thì phải ghi lại 19 MB vào kho mã chỉ để nhẹ đi vài chục KB.
