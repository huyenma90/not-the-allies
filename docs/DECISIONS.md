# Các quyết định thiết kế

Mỗi mục ghi điều đã chọn, lý do, và những cách khác đã cân nhắc. Các con số nằm trong `js/sim/data.js`.

## 1. Bỏ hẳn game cũ, viết lại từ đầu
Game cũ là hai tòa chung cư trong một đêm. Nó không có bản đồ rộng, đám đông hay xây dựng nên gần như không dùng lại được gì ngoài cách đóng gói trang web.
- *Đã cân nhắc:* giữ cả hai game trong một trang. Bỏ, vì yêu cầu là xóa toàn bộ.
- Bản cũ vẫn còn trong lịch sử git, ở commit `70c2467`.

## 2. Bãi biển dựng theo Omaha
Bản đồ lấy hình dáng bãi Omaha: bãi cát rất rộng khi triều rút, dải đá cuội, tường chắn sóng, đồi cỏ phía sau, và hai lối thoát lên đồi đặt theo D-1 Vierville và E-3 Colleville. Vật cản có đủ loại từng dùng ở đó: chông thép chữ X, cọc gỗ gắn mìn, dốc gỗ, cổng Bỉ. Phía sau là làng đá Normandie, nhà thờ, hàng rào cây kiểu bocage và biển "Achtung Minen".
- *Đã cân nhắc:* bản sao đúng tỉ lệ của một đoạn bãi thật. Bỏ, vì bãi thật dài nhiều cây số, quái sẽ mất cả đêm để đi tới nơi.

## 3. Càng gần sở chỉ huy càng sáng
Sở chỉ huy và làng có đèn đường. Ra tới bãi chỉ còn ánh trăng. Ánh sáng là luật chơi chứ không chỉ để nhìn: lính bắn mục tiêu trong tối trúng ít hơn nhiều, không thấy mục tiêu ở xa, và Kẻ rình rập chỉ lộ ra dưới đèn. Vì thế đèn pha, đèn đường, tháp canh và pháo sáng đều đáng tiền.
- *Đã cân nhắc:* chỉ làm tối hình ảnh. Bỏ, vì khi đó đèn pha chỉ để trang trí.

## 4. Mỗi người lính tự quyết định
Mỗi lính có đạn, máu, nỗi sợ và việc đang làm riêng. Thứ tự ưu tiên là: hết đạn thì đi lấy, có lệnh thì theo lệnh, có việc xây dở thì xây, còn lại thì chấm điểm mọi chỗ nấp quanh đó theo tầm nhìn, độ che chắn, độ cao, ánh sáng và nơi quái đang dồn tới. Cứ mười người có một người ở lại canh sở chỉ huy.
- *Đã cân nhắc:* điều khiển theo tiểu đội. Bỏ, vì yêu cầu ghi rõ mỗi lính là một AI.

## 5. Bốn dòng quái thay cho một
Quái đi theo bốn hướng: thẳng qua bãi, hai lối thoát hai bên, và trèo qua đồi. Mỗi con lệch một chút so với đường chung và tránh chỗ đông.
- *Đã cân nhắc:* một đường ngắn nhất cho tất cả. Đã thử, và chúng đi thành hàng một rồi dồn cục.

## 6. Tối đa 1.400 con cùng lúc
Mỗi đêm có từ vài trăm tới hơn một nghìn con. Phần tính toán chạy khoảng 0,5 tới 2 mili giây mỗi bước. Con ở xa dùng mô hình ít chi tiết hơn.
- *Chưa đo:* tốc độ vẽ với cả nghìn con trên card đồ họa thật. Máy dùng để làm game không có card đồ họa. Trong Cài đặt có ba mức đồ họa cho máy yếu.

## 7. Độ khó đo bằng máy chơi thử
Một người chơi máy chơi trọn mười đêm nhiều lần. Sau khi có luật công sự mới, lính trong lô cốt và ổ súng an toàn hơn nhiều, nên từ đêm 4 quái đông hơn khoảng 20%, và từ đêm 6 chúng cứng hơn và phá công sự nhanh hơn. Người chơi máy biết tiêu hết vàng thì qua cả mười đêm, mất nhiều người nhất ở đêm 9. Người chơi máy để vàng nằm không khi trại lính đã đầy thì hay thua ở đêm 8 tới đêm 10.
- Thua thì chơi lại đúng đêm đó, không mất cả chiến dịch. Sau đêm 10 game vẫn đi tiếp và khó dần.

## 8. Nhập vai chỉ dành cho lính súng trường
Nhập vai là vào thẳng góc nhìn thứ nhất, chỉ thấy hai tay cầm súng, xem `docs/decisions/goc-nhin-thu-nhat.md`. Phím V đổi sang góc nhìn sau lưng. Cùng số đạn, cùng điểm nạp như lính máy. Nếu người bạn nhập vai ngã xuống, bạn quay về góc nhìn trên cao.

## 9. Không có biểu tượng Đức Quốc xã
Câu chuyện kể về lính Đức năm 1944 đúng như yêu cầu, nhưng không có chữ vạn hay phù hiệu của đảng Quốc xã ở bất cứ đâu, kể cả trên mũ và đuôi máy bay. Chữ thập đen Balkenkreuz trên xe được giữ vì đó là dấu quân sự thông thường. Lời kể nghiêm và buồn, không ca ngợi phe nào.
- *Lý do:* trưng bày các biểu tượng đó bị cấm ở Đức trừ vài ngoại lệ, và game không cần tới chúng.

## 10. Mô hình
Lính ghép từ một mô hình người mặc quân phục Thế chiến thứ hai và mũ sắt M40, cử động lấy từ bộ Rocketbox của Microsoft. Bộ quân phục gốc là của Liên Xô, đã đổi sang màu xám xanh của quân Đức, nên người rành quân phục có thể nhận ra vài chi tiết may chưa đúng. Vũ khí, xe và máy bay là mô hình đúng loại: Gewehr 43, MP 40, MG 42, PaK 40, Flak 88, Sd.Kfz. 251, Panzer IV, Stuka, Ju 52.
- Băng 25 viên của súng trường theo đúng yêu cầu. Khẩu G43 thật dùng băng 10 viên.

## 11. Đêm yên lặng
Trong trận chỉ còn tiếng sóng, tiếng súng, tiếng bom đạn và tiếng lính (màn hình chính và phim thì xem mục 31). Đã bỏ nhạc nền, tiếng gió, tiếng sấm, tiếng rè điện đài và tiếng gầm của quái. Đêm mưa có tiếng mưa.
- **Quái không phát ra tiếng.** Bạn biết chúng tới nhờ nghe lính hô.
- **Mỗi quyết định của lính đi kèm một câu nói:** hết đạn quay về, có đạn trở lại, đông quá rút lui, đi xây gì, giữ súng nào, sang cánh nào, bị vòng ra sau lưng. Chữ hiện trên đầu người nói. Danh sách câu nằm trong `js/lines.js`.
- **Chỉ nghe và thấy lời nói khi ở gần.** Giọng to nhỏ theo khoảng cách từ ống kính tới người lính: nghe rõ trong vài mét, còn khoảng một phần năm ở 40 mét, im hẳn từ 65 mét. Chữ trên đầu chỉ hiện trong 48 mét. Lùi máy quay ra nhìn cả bãi biển thì chỉ còn tiếng sóng và tiếng súng. Lời của lính không còn hiện ở cột tin bên trái.
- **Tiếng mưa** khác nhau trên biển, trên cát và trên nền đất, zoom gần mới to. Xem `docs/decisions/tieng-mua-theo-mat-dat.md`.
- **Giọng nói** được thu sẵn, năm giọng nam cho mỗi thứ tiếng. Cách làm: tiếng Anh xem `docs/decisions/giong-linh-tieng-anh.md`, tiếng Việt xem `docs/decisions/giong-linh-tieng-viet.md`. Mỗi người lính giữ một giọng. Tối đa hai người nói cùng lúc, câu báo động được chen ngang, và tiếng súng nhỏ đi một chút khi có người nói.
- **Sóng biển** ghép từ bản thu thật dùng tự do (CC0). Súng và bom vẫn tạo trong trình duyệt.
- *Đã cân nhắc:* cho lính nói tiếng Đức với phụ đề. Để sau, vì mục đích của lời nói là để người chơi hiểu ngay.

## 12. Chân chạm đất
Người chơi thấy quái như đang lơ lửng. Đo từng khung hình thì có bốn lỗi thật: dáng chạy của Khổng lồ bị nhấc lên tới nửa mét, Leviathan dùng động tác bơi nên cách mặt đất từ 1 tới 3 mét, thân của Kẻ chết đuối vẽ lệch hơn một mét so với chỗ nó đứng, và bóng trăng bị tách khỏi bàn chân gần nửa mét.
- Mỗi dáng của mỗi con giờ được hạ đúng xuống đất theo từng khung hình (`tools/bake/plant.mjs`). Leviathan và Bọ ngựa có bước chân thật. Trên dốc, chân co duỗi theo mặt đất. Dưới mỗi thân có thêm một vệt tối nhỏ ở chỗ chạm đất.
- *Đã cân nhắc:* chỉ kéo cả mô hình xuống một mức cố định. Bỏ, vì mỗi khung hình lệch một mức khác nhau nên chân sẽ lúc nổi lúc chìm.

## 13. Công sự che chở lính thế nào
- **Lô cốt, ổ súng máy, hố súng cối, bệ pháo, tháp canh:** quái dưới đất phải phá công sự rồi mới chạm được lính bên trong. Quái bay vẫn sà xuống được những chỗ không có mái.
- **Lô cốt:** đạn của quái tầm xa chỉ trúng lính khi bay từ phía trước và lọt qua khe, khoảng 3 trên 10 phát. Những phát còn lại bê tông chịu.
- **Hố cá nhân và chiến hào:** đòn cận chiến từ phía trước trượt khoảng 85%, nên quái vòng qua hai đầu rồi đánh từ sau lưng. Đạn từ xa trượt 75% ở hố cá nhân và 60% ở chiến hào. Hai loại này là hố thật đào xuống mặt đất. Quái không phá hố, chúng chỉ tìm người bên trong.
- **Ổ súng máy và hố súng cối:** lính bên trong bắn trúng hơn (15% với súng máy, súng cối chụm hơn 30%) và sát thương hơn 10%.
- Chiến hào là công trình mới, chứa 4 lính, mua được từ đêm đầu.
- *Đã cân nhắc:* cho hố cá nhân chặn hẳn đòn phía trước. Bỏ, vì khi quái đông kín phía trước thì lính trong hố sẽ không bao giờ chết. Quái không vòng được sau khoảng 6 giây thì đánh thẳng.

## 14. Súng máy trên xe bán xích cần một người lính
Xe gọi người lính rảnh gần nhất, đứng chờ người đó chạy tới, trèo lên từ phía sau rồi mới đi tiếp. Không có ai trên thùng xe thì súng im. Xe nổ thì người trên xe bị thương và rơi xuống. Có thể chọn lính rồi bấm chuột phải vào xe để cử đúng người mình muốn, hoặc ra lệnh đi chỗ khác để người đó xuống xe.

## 15. Máy bay và lính dù
Máy bay từng nằm lệch khoảng 19 độ so với đường bay vì công cụ dựng mô hình xoay theo hộp bao nhỏ nhất. Giờ nó tìm trục đối xứng trái phải của mô hình. Lính dù trước đây hiện ra cùng lúc ở một chỗ khác với máy bay. Giờ từng người rời cửa máy bay đúng lúc nó bay qua, rơi tự do một đoạn rồi dù mới mở.

## 16. Đường băng và kho máy bay
Ngay phía sau sở chỉ huy có sẵn một đường băng dài 184 mét, đèn bão hai bên và ba chỗ dựng kho. Mở khóa "Kho máy bay" ở màn nâng cấp thì mới xây được kho, tối đa ba cái, mỗi kho một chiếc Stuka.
- Máy bay thật sự chạy đà, cất cánh, bổ nhào ném bom, quay về hạ cánh rồi vào chỗ nạp bom khoảng nửa phút. Gọi ném bom không tốn vàng, cái giá là tiền kho và thời gian chờ. Nâng cấp lần hai nạp bom nhanh gần gấp đôi.
- Kho bị phá thì mất máy bay. Không xây gì được trên đường băng.
- Mỗi lúc chỉ một chiếc dùng đường băng (mục 120).
- *Đã cân nhắc:* cho máy bay ném bom xuất hiện từ ngoài bản đồ như trước. Bỏ, vì người chơi muốn thấy máy bay của mình cất và hạ cánh.

## 17. Thời tiết ảnh hưởng tới trận đánh
- **Mưa:** lính bắn trúng ít hơn một phần tư, bão thì ít hơn một phần ba. Súng cối và pháo cũng tản hơn.
- **Sương mù:** lính súng trường không thấy quái ở xa hơn khoảng 60 mét.
- **Sương biển (đêm 8):** một bức tường sương trồi lên từ biển, tới khoảng một phần ba đêm thì phủ gần hết bãi cát, tan khi trời sáng. Trong sương lính chỉ thấy khoảng 24 mét. Đèn pha dừng lại ở mép sương thành một quầng sáng. Xạ thủ súng máy vẫn bắn vào sương theo tiếng động, nhưng trúng ít. Quái trong sương cũng bắn gần hơn, và mờ trên bản đồ nhỏ.
- Màn giới thiệu trước mỗi đêm nói rõ thời tiết sẽ làm gì.

## 18. Trời sáng chưa phải là thắng
Khi trời sáng, quái ngừng lên bờ nhưng những con còn sống vẫn tấn công, và sở chỉ huy vẫn có thể thất thủ. Đêm chỉ kết thúc khi bãi biển sạch bóng quái.
- Lính tự rời vị trí đi lùng diệt: chọn con gần nhất mà ít người đang nhắm, tới gần vừa đủ rồi quỳ xuống bắn. Bầy còn đông thì họ chờ súng máy và pháo làm thưa bớt rồi mới ra. Người bị thương nặng, tổ súng cối và người đang giữ pháo ở lại. Xe tăng và xe bán xích cũng đi lùng.
- Buổi sáng dài khoảng 20 tới 70 giây nếu phòng tuyến còn vững.

## 19. Nhiều lính hơn, lính rẻ hơn, quái trâu hơn
Quân số tối đa tăng từ 36 lên 64, mỗi lần nâng cấp sở chỉ huy thêm 32. Lính súng trường còn 25 vàng (trước là 40), tiểu liên 40 (60), xạ thủ súng máy 70 (110), công binh 35 (55), tổ súng cối 110 (170). Đổi lại mọi quái cần thêm 40% sát thương để hạ, riêng trùm thêm 15%.

## 20. Chiến dịch 20 đêm
- Chiến dịch dài 20 đêm thay vì 10. Phần lớn các đêm có quái mới, những đêm còn lại trộn những loại nguy hiểm nhất. Leviathan xuất hiện ở đêm 9 (trước là đêm 10, xem `decisions/lich-quai-som-mot-dem.md`), và quay lại hai con cùng Nhện mẹ ở đêm 20.
- **Năm loại quái mới** (số đêm là của lịch hiện nay)**:** chó biển (đêm 4, chạy rất nhanh, nhảy qua bao cát và kẽm gai), kẻ gào thét (đã bỏ khỏi game), cá đuối bay (đêm 10, lượn vòng trên trời và phun mật xuống), kẻ phá công sự (đêm 12, bỏ qua lính để đập công sự), nhện mẹ (đêm 14, trùm, liên tục đẻ quái nhỏ).
- **Nâng cấp:** 16 mục mới và 9 mục cũ có thêm cấp. Mua hết cần khoảng 125 chiến công, nhiều hơn số kiếm được trong 20 đêm, nên người chơi phải chọn.
- *Đã cân nhắc:* chỉ kéo dài lịch cũ bằng cách tăng số lượng. Bỏ, vì đêm 11 tới 20 sẽ không có gì mới để đối phó.

- **Độ khó:** cố ý để rất khó nhưng không bất khả thi. Máu và sức đánh của quái tăng dần tới khoảng 5,5 lần ở đêm 20, số lượng từ 340 con ở đêm đầu lên hơn 3000 con. Một chương trình chơi thử đơn giản vẫn thắng được phần lớn các đêm và thua ở một vài đêm khó nhất.

## 21. Lính bắn tỉa và tháp phòng không
- **Lính bắn tỉa:** súng Kar98k có ống ngắm, tầm 150 mét, một phát 250 sát thương, bắn chậm. Tự tìm tháp canh hoặc mép vách dốc ở tiền tuyến để đứng, và ngắm con nguy hiểm trước, xem `docs/decisions/linh-ban-tia-ra-tien-tuyen.md`.
- **Tháp phòng không:** bệ bê tông đặt pháo Flak 38 bốn nòng, ba người điều khiển. Ưu tiên quái bay, đạn nổ trên không làm bị thương cả con bên cạnh. Trời trống thì bắn quái dưới đất.
- Cá đuối bay ở ngoài tầm với của phần lớn súng cá nhân, nên từ đêm 10 tháp phòng không thật sự cần thiết.

## 22. Tinh thần đồng đội
- Mỗi lính biết có bao nhiêu người đứng trong vòng 9 mét. Từ bốn người trở lên là vững nhất: sợ ít hơn một nửa so với khi ở một mình, bình tĩnh lại nhanh gấp đôi, và chịu được nhiều quái vây quanh hơn trước khi rút.
- Ở một mình mà quái tới gần thì nỗi sợ tự tăng, sợ quá thì bỏ chạy về phía có đồng đội. Trong lô cốt thì không.
- Thấy đồng đội ngã xuống hoặc bỏ chạy ngay bên cạnh, những người xung quanh cũng dao động. Người đang bỏ chạy không làm ai yên tâm.
- Khi chọn chỗ đứng, lính hơi ưu tiên chỗ gần đồng đội, nhưng vẫn không đứng chồng lên nhau.
- Bấm vào một người lính sẽ thấy tinh thần của người đó và số đồng đội bên cạnh.

## 23. Lựu đạn
Nâng cấp "Lựu đạn cán dài" cho mỗi lính súng trường và mỗi xạ thủ súng máy một quả, cấp 2 là hai quả, phát lại trước mỗi đêm. Họ chỉ ném khi có một bầy từ bốn con trở lên áp sát trong khoảng 6 tới 19 mét và không có đồng đội ở gần chỗ nổ. Xạ thủ súng máy bỏ súng ra để ném rồi bắn tiếp.

## 24. Người ngã xuống và quân y
- Lính hết máu thì ngã xuống nằm thoi thóp chứ chưa chết. Trạm quân y không còn tự hồi máu cho người đứng gần. Xây trạm xong thì mua được lính quân y, mỗi lần mua là hai người và một chiếc cáng, tối đa ba tổ cho mỗi trạm.
- **Trước khi ra ngoài,** tổ quân y tính số quái quanh người bị thương và dọc đường chạy, so với số lính đang che cho chỗ đó. Nguy hiểm quá thì họ chờ và nói ra. Nếu còn bom khói thì họ dám đi vào chỗ nguy hiểm hơn, rồi ném khói để che.
- **Bom khói:** mỗi người một quả, khói rộng 8 mét và kéo dài 15 giây. Quái không thấy ai qua khói nếu ở xa hơn hai mét rưỡi, chúng đi chậm lại và lạc hướng.
- **Súng lục:** một băng 20 viên, chỉ dùng khi quái tới sát.
- **Trong lều:** 4 người được chữa cùng lúc, mất 24 giây rồi ra trận với 70% máu. Nâng cấp thì 8 người, 11 giây và đầy máu.
- **Hết trận:** khi bãi đã sạch quái, các tổ đang ở ngoài có thêm tối đa một phút để đưa người về. Ai chưa vào được lều thì chết.
- *Đã cân nhắc:* cho người bị thương tự chết sau một khoảng thời gian. Bỏ, vì hạn chót là lúc trận kết thúc, nên giữ được phòng tuyến cũng là cứu người.

## 25. Xe tăng cần tổ lái năm người
- Thiếu một người thì xe đứng yên và súng im. Năm lính rảnh gần nhất tự chạy tới trèo lên từ phía sau, ưu tiên lính súng trường và tiểu liên. Lính bắn tỉa, phun lửa, súng cối và quân y không lên xe. Có thể chọn lính rồi bấm chuột phải vào xe để cử đúng người, hoặc bấm vào xe để cho tổ lái xuống.
- Người trong xe không bị quái chạm tới. Xe cháy thì họ thoát ra phía sau và ai cũng bị thương.
- Trưởng xe đứng trong cửa tháp pháo quan sát, có quái tới gần thì thụt xuống.
- Xe tăng không còn tính vào quân số, vì năm người trong xe đã tính rồi.
- *Đã cân nhắc:* bán xe kèm sẵn tổ lái. Bỏ, vì như vậy chiếc xe không phải đánh đổi gì với số lính ngoài phòng tuyến.

## 26. Lính phun lửa
- Tầm phun 17 mét, trúng cả bầy đứng trong luồng lửa. Con nào bén lửa thì cháy thêm 4 giây, chạy xuống nước thì tắt. Mặt đất dưới luồng lửa cũng cháy vài giây.
- Một bình phun được khoảng 10 giây, hết thì phải chạy về kho đạn. Cấp 2 thêm 50% nhiên liệu và 30% sát thương.
- Không phun khi có đồng đội đứng trong luồng lửa hoặc có tường chắn. Khi người mang bình ngã xuống, bình xăng đôi khi nổ.
- Tiếng phun là tiếng gầm trầm, không có tiếng xè xè.

## 27. Cảnh kết ở sáng đêm 20
- Các đêm khác, trời sáng rồi vẫn phải dọn sạch bãi mới thắng. Riêng đêm 20, giữ được sở chỉ huy tới lúc trời sáng là thắng, vì máy bay ném bom sẽ diệt đợt quái cuối. Người bị thương đêm đó đều được tính là cứu kịp.
- Phim dài khoảng một phút rưỡi, dựng ngay trên chiến trường của người chơi, giữ nguyên công sự và hố bom của đêm vừa qua: đợt quái cuối tràn lên lúc bình minh, 270 máy bay ném bom rải hơn 660 quả bom xuống bãi biển, rồi hơn 300 lính dù nhảy xuống. Chất lượng đồ họa thấp thì ít hơn một chút.
- Bom trúng cả quái lẫn lính, xe và công sự, xem `docs/decisions/phim-ket-nem-bom-ca-bo-bien.md` (bản đầu bom tránh lính). Phim không làm thay đổi vàng, số quái diệt được, số lính mất hay đội quân của đêm sau.
- Phi công và lính dù là người Đức, bay tới trái lệnh Berlin (xem mục 97; bản đầu là quân Đồng minh). Lời kết để ngỏ: phòng tuyến còn, nhưng biển vẫn còn đó.
- Bấm "Bỏ qua" lúc nào cũng tới thẳng bảng tổng kết. Sau đêm 20 vẫn chơi tiếp được và khó dần.
- *Đã cân nhắc:* quay sẵn thành video. Bỏ, vì video nặng và không có công sự mà người chơi đã xây.

## 28. Công sự bám đất
- Bao cát, kẽm gai, ổ súng máy, hố súng cối, hố cá nhân, chiến hào, răng rồng và kho đạn uốn theo mặt đất bên dưới từng chút một, nên nghiêng theo dốc và không hở chân. Chân của chúng còn cắm thêm xuống đất khoảng 30 cm. Riêng bao cát, kẽm gai, răng rồng và kho đạn đọc thẳng độ cao thật của mặt đất ở từng điểm, vì chúng nằm trải rộng qua nhiều chỗ lồi lõm.
- Từng bao cát nghiêng theo dốc và luôn có đất hoặc bao khác bên dưới, xem `docs/decisions/bao-cat-khong-lo-lung.md`.
- Pháo và chông thép là vật cứng nên nghiêng cả khối theo dốc. Nòng súng vẫn chỉ đúng chỗ đang ngắm.
- Lô cốt, tháp canh, tháp phòng không, đèn pha, lều quân y và xưởng cần nền phẳng, nên đất bên dưới được san bằng và mép thoải dần ra sườn dốc. Đất dưới công sự đã có sẵn thì không bị động tới.
- *Đã cân nhắc:* cho lô cốt và tháp nghiêng theo dốc. Bỏ, vì nhà bê tông và tháp cao nghiêng 20 độ trông như sắp đổ, và lính bên trong không đứng được.

## 29. Mỗi lúc chỉ cầm một thứ
- Đang cầm một công sự hoặc lượt chi viện, hay đang chọn lính, mà bấm nút khác thì thứ cũ biến mất. Tạm dừng, tua nhanh và bản đồ nhỏ là ngoại lệ, vì người chơi hay dừng lại để đặt công sự.
- Thứ đang cầm vẫn ở trên tay sau mỗi lần bấm, cho cả công sự lẫn chi viện: thả bom xong thì bấm tiếp chỗ khác là thả tiếp, không phải bấm lại thẻ. Trước đây chi viện bị bỏ chọn sau mỗi lần gọi.
- Máy bay đang bay, đang nạp bom hoặc pháo sáng chưa sẵn sàng thì thẻ vẫn được chọn, vòng ngắm chuyển sang màu xám và dòng chữ đếm số giây còn lại. Thẻ tự bỏ chọn khi đêm đó không còn lượt, không đủ vàng hoặc mất hết kho máy bay. Chuột phải, Esc, nút Thôi hoặc bấm lại thẻ thì bỏ chọn.
- Bấm đúp chỉ tính là một lần gọi: hai cú bấm cách nhau dưới 0,4 giây ở cùng một chỗ. Kéo bản đồ hay chụm hai ngón không gọi gì cả.
- Lính và xe thì bấm thẻ là mua ngay, không phải chỉ chỗ, nên bấm tiếp là mua tiếp.
- *Đã cân nhắc:* bỏ chọn khi máy bay đi nạp bom rồi để người chơi bấm lại. Bỏ, vì đó đúng là chỗ người chơi thấy phiền: mỗi lượt bom lại phải quay về thẻ.

## 30. Xoay công trình bằng chuột phải
- Đang cầm một công trình mà giữ chuột phải và kéo thì công trình đứng yên tại chỗ và quay mặt về phía con trỏ. Thả chuột ra rồi bấm trái là đặt ngay ở đó; đưa chuột đi tiếp thì nó lại theo con trỏ.
- Bấm chuột phải một cái, không kéo, vẫn là thôi đặt. Khi tay không thì giữ chuột phải vẫn xoay góc nhìn, còn lúc đang cầm công trình thì xoay góc nhìn bằng Q và E.
- *Đã cân nhắc:* kéo ngang bao nhiêu thì xoay bấy nhiêu độ. Bỏ, vì phải kéo thử mới biết nó quay tới đâu, còn quay mặt theo con trỏ thì nhìn là biết ngay hướng quay ra.

## 31. Âm thanh ở màn hình chính và giọng đọc
- Vào trang là có tiếng sóng và một bản piano chậm, buồn. Nhạc tắt dần khi vào trận, vì trong trận chỉ có tiếng sóng, tiếng súng và tiếng người.
- Nhiều trình duyệt không cho trang phát tiếng khi người chơi chưa bấm gì. Game thử phát ngay khi mở; nếu bị chặn thì tiếng bắt đầu ở lần bấm chuột, chạm hoặc gõ phím đầu tiên, ở bất cứ chỗ nào trên trang.
- Đoạn mở đầu, đoạn thất thủ và cảnh kết có một giọng nam trầm đọc từng câu, tiếng Việt và tiếng Anh. Mỗi cảnh dài theo câu đọc, nên chữ và tiếng luôn khớp nhau.
- Phim kết sau đêm 20 có nhạc nằm dưới giọng kể: `docs/decisions/nhac-phim-ket.md`.
- *Đã cân nhắc:* đọc sẵn cả đoạn thành một tệp dài. Bỏ, vì khi máy chậm hoặc người chơi tạm dừng thì tiếng sẽ lệch với hình.

## 32. Lính chỉ hô hành động
- Tiếng hô của lính không có "tôi", "mình" hay "I": "Hết đạn! Quay về lấy đạn!", không phải "Tôi hết đạn rồi, tôi quay về". Câu ngắn và không có chữ "rồi": `docs/decisions/cau-ho-ngan-hon.md`. Có bài kiểm tra giữ luật này cho cả hai thứ tiếng. Lời dẫn trong phim vẫn xưng "chúng tôi".

## 33. Quân y băng bó tại chỗ
- Không có ai ngã xuống thì tổ quân y tìm người còn đứng được mà máu dưới 65%. Một người băng bó, người kia đứng canh, mất tối đa 7 giây và người bị thương hồi gần đầy máu. Có người ngã thì họ bỏ dở để đi cứu người ngã trước.
- Họ tính nguy hiểm như khi đi cứu, nhưng dè dặt hơn, và không tới nếu có quái trong vòng 9 mét quanh người bị thương. Người được băng bó đứng yên và không bắn cho tới khi xong.
- *Đã cân nhắc:* đưa cả người bị thương nhẹ về lều. Bỏ, vì phòng tuyến sẽ trống người.

## 34. Vụ nổ không phân biệt quân ta
- Đạn cối, đạn xe tăng, pháo, bom, mìn, lựu đạn và bình xăng nổ đều làm bị thương lính trong tầm nổ như với quái. Xe thì vỏ thép chịu được phần lớn. Người trong lô cốt an toàn, người trong hố cá nhân và chiến hào hay tránh được.
- Vì vậy người bắn phải nhìn trước: pháo, xe tăng và súng cối không bắn vào chỗ có quân ta đứng gần. Khi gọi pháo kích hoặc máy bay, lính trong vùng đó hô lên rồi chạy ra ngoài. Vòng ngắm chuyển sang đỏ và có lời nhắc nếu quân ta còn ở trong.
- Vụ nổ của quân ta không phá công sự của mình.
- *Đã cân nhắc:* cho nổ hỏng cả công sự. Bỏ, vì công sự đứng đúng chỗ quái dồn tới, nên càng bắn đỡ thì càng tự phá phòng tuyến.

## 35. Lửa soi sáng
- Luồng lửa của súng phun lửa và con quái đang cháy soi sáng một khoảng quanh chúng, nên lính đứng gần nhìn và bắn trúng được những con vừa bước vào vùng sáng. Lửa tắt thì tối lại.

## 36. Soát lỗi hiển thị
- Kho đạn đứng đầu mục Công sự. Trên máy tính mọi thẻ hiện ra cùng lúc, chia thành hai hàng; trên điện thoại vẫn là một hàng cuộn ngang, có dấu mũi tên khi còn thẻ bên phải.
- Quân y không cầm súng trên tay khi đi lại. Cáng được hai người khiêng, hoặc nằm cạnh người đang được băng bó.
- Bao cát giữ nguyên hình, mỗi bao đọc độ cao của mặt đất tại một điểm giữa bao. Bao còn nghiêng theo dốc, xem `docs/decisions/bao-cat-khong-lo-lung.md`. Trước đây từng góc bao tự bám đất nên bao ở mép hố bị kéo dài.
- Ánh chói của đèn pha được vẽ lại từng khung hình. Trước đây nó cộng dồn khi tạm dừng làm trắng cả màn hình.
- Khi nhìn từ trên xuống, tán cây ở sát máy quay tự nhường chỗ để không che lính phía sau.

## 37. Quân y làm việc mọi đêm, trên toàn bản đồ
- Lỗi đã sửa: sau mỗi đêm, quân y còn sống vẫn nhớ đội cáng cũ nên đứng yên từ đêm sau trở đi. Giờ mỗi tối họ được ghép đội lại từ đầu.
- Lỗi đã sửa: phép tìm đường bỏ cuộc sau 9.000 ô, nên một phần ba các quãng đường dài bị coi là không có lối đi. Lính và quân y không tới được góc xa, đội cáng ra bãi nam rồi thì không về được. Giờ tìm trên cả bản đồ, mỗi lần chỉ tốn thêm khoảng nửa phần nghìn giây.
- Trời sáng và hết quái thì các đội còn 60 giây để xuất phát. Đội nào đã ra ngoài thì được đi nốt cho tới khi về lều.
- Quân y vẫn không lao vào chỗ quái đang vây kín, họ đợi tới khi vào được.
- *Đã cân nhắc:* bỏ hẳn phép tính nguy hiểm để họ cứu mọi lúc. Bỏ, vì cả đội sẽ chết cùng người ngã.

## 38. Bấm là bắn
- Mỗi cú bấm chuột hoặc phím R, E, F khi nhập vai được ghi lại cho tới khi người lính làm xong, kể cả khi bấm rồi thả giữa hai khung hình. Giữ chuột phải để ngắm vẫn bấm trái bắn được.
- Trình duyệt không cho khóa chuột thì vẫn ngắm và bắn được.

## 39. Hạ khung gọi lính
- Mũi tên cạnh các thẻ, hoặc phím C, hạ khung xuống để thấy trọn chiến trường. Ba thẻ vẫn nằm ở mép dưới, bấm thẻ nào thì khung bật lên ở thẻ đó. Game nhớ lựa chọn này.
- Bản đồ nhỏ vẫn hiện, vì lúc khung đã hạ thì người chơi cần nó nhất để biết quái đang ở đâu.

## 40. Quái đi vòng qua nhà
- Lỗi đã sửa: quái to không bị tường chặn đúng bề ngang nên lún vào nhà, còn quái nhỏ húc mãi vào góc tường. Giờ mọi con đều bị chặn theo đúng bề rộng của nó, và khi con mồi ở sau nhà thì nó tìm đường vòng.
- Đường viền của một căn nhà đổ bị xoay lệch 90 độ so với tường nhìn thấy, nay đã khớp.
- Quái chỉ men theo tường nhà. Gặp công sự thì nó vẫn phải phá. Bản nháp đầu cho nó men theo cả công sự, và số lính chết tăng gấp đôi, nên bỏ.
- Leviathan vẫn giẫm qua công sự nhỏ, đó là cách nó đánh.

## 41. Xác nằm trên mặt đất
- Mười hai loại quái có cách ngã mới: thân mềm ra, từng khúc đổ xuống theo sức nặng rồi nằm sát đất. Mỗi loại có hai kiểu ngã. Trước đây cả thân cứng đổ nghiêng và chống trên một chi nên trông như lơ lửng.
- Vết máu là vệt loang có viền, nằm dưới xác: của quái màu đen xanh (từ mục 60 là đỏ sẫm), của người màu đỏ. Trước đây nó là đốm tròn mờ, trông như bóng của thứ gì đang bay.

## 42. Tổ súng cối làm việc theo nhịp
- Đạn bắn ra rồi thì người nạp mới lấy quả khác trong hòm, đưa lên miệng nòng, thả vào, rồi cả hai cúi xuống bịt tai. Luật bắn và hình vẽ dùng chung một nhịp (`js/sim/drill.js`), nên tay, quả đạn và tiếng nổ luôn khớp nhau.
- Hai người quỳ hai bên nòng và xoay theo nòng. Khi yên ắng, họ để đạn vào hòm và ngồi nghỉ.
- Còn một người thì người đó làm cả hai việc và bắn chậm hơn. Tốc độ bắn khi đủ hai người gần như cũ.

## 43. Lửa và khói đầu nòng
- Súng cối, xe tăng, PaK 40 và pháo 88 phụt ra lưỡi lửa theo hướng nòng, tia lửa, cột khói tan chậm và bụi bốc quanh chỗ bắn. Xe tăng và pháo có thêm hai luồng lửa ngang. Trời mưa thì ít bụi.
- Lửa và đạn xuất phát đúng ở đầu nòng, trước đây lệch gần một mét.

## 44. Pháo chống tăng bắn xa hơn
- PaK 40 bắn xa 190 m thay vì 150 m. Điều quan trọng hơn là ban đêm: pháo thủ có ống ngắm, nên ở chỗ tối họ thấy mục tiêu xa gấp hơn hai lần trước (ví dụ 110 m thay vì 40 m ở nơi ánh sáng yếu). Pháo 88 dùng cùng loại ống ngắm, tầm tối đa vẫn 190 m.
- *Đã cân nhắc:* chỉ tăng con số tầm bắn. Bỏ, vì ban đêm thứ giới hạn khẩu pháo là bóng tối chứ không phải tầm đạn, nên người chơi sẽ không thấy khác gì.

## 45. Tổ súng cối luôn đủ hai người
- Một tổ súng cối chiếm 2 chỗ quân số, và thẻ gọi lính ghi rõ số 2 (tổ quân y cũng vậy). Khi chỉ còn 1 chỗ, game nói rõ tổ cần 2 chỗ thay vì báo chung là hết chỗ.
- Khi một người trong tổ ngã xuống, người còn lại giữ nòng và lính súng trường gần nhất chạy tới nạp đạn. Người ngã được quân y cứu về thì lấy lại chỗ cũ, còn lính súng trường quay về việc của mình.
- Không gọi người chơi đang nhập vai, lính đang theo lệnh, lính đang giữ một khẩu súng cố định, đang đi lấy đạn hoặc đang có quái ở gần. Quái đã vào cách súng cối 50 m thì chưa gọi ai tới.
- Người đang chạy tới mà bị quái chặn đường thì dừng lại chiến đấu như lính súng trường. Cả hai người của tổ cùng ngã thì khẩu súng cối im tiếng cho tới khi quân y đưa được một người trở lại.
- *Đã cân nhắc:* lúc nào cũng gọi người thay ngay. Bản nháp làm vậy rút lính khỏi tuyến đầu đúng lúc nguy nhất, có đêm 18 lính chạy vào chỗ chết, và hai trận khó đang thắng thành thua. Với luật hiện nay, 6 đêm khó mất 157 lính so với 153 trước đây.
- *Đã cân nhắc:* tính cả tổ là 1 chỗ. Bỏ, vì đó là hai người thật trên chiến trường.

## 46. Bảng quân số từng loại
- Bảng nằm dưới ô quân số, chỉ hiện những loại đang có mặt. Bấm ô quân số để ẩn hoặc hiện bảng. Trên điện thoại bảng chỉ còn hình và số.
- Bấm một loại thì mọi lính loại đó có vòng vàng dưới chân và chấm vàng trên bản đồ nhỏ, kể cả lính mới ra sau đó. Lính ngồi trong xe thì vòng nằm quanh xe. Bấm lại hoặc bấm Esc để tắt.
- *Đã cân nhắc:* bấm vào bảng thì chọn luôn cả loại lính đó để ra lệnh. Bỏ, vì chỉ một cú chạm nhầm xuống đất là cả đội rời vị trí. Muốn ra lệnh thì vẫn có nút "Chọn cùng loại".

## 47. Lính đứng lên để bắn qua chỗ nấp
- Sau tường chắn biển, bao cát, hố cá nhân và chiến hào, lính đứng lên khi bắn và quỳ xuống khi thay đạn. Trước đây họ quỳ, nòng súng thấp hơn mép tường nên đạn đi xuyên qua. Đã nhìn dọc nòng súng từ mọi chỗ nấp để chắc không còn chỗ nào bị chắn.
- Đạn không đi xuyên nhà, lô cốt và lều nữa. Lính chọn mục tiêu mà mình thật sự bắn tới được, và chọn chỗ đứng có tầm nhìn thoáng.
- Xe bán xích chỉ có một khẩu súng máy, đặt đúng khe tấm chắn. Mô hình gốc đã có sẵn một khẩu, nên trước đây người xạ thủ trông như cầm thêm khẩu thứ hai.

## 48. Hố đạn không chồng thành núi
- Hố mới thay cho hố cũ ở cùng chỗ, và cát dốc quá thì tự sụt xuống. Sau 600 quả đạn, bãi biển gồ ghề nhưng không còn gò nhọn: chỗ sâu nhất 1,6 m thay vì hơn 8 m.
- Bánh xích cán phẳng cát tơi dưới gầm, và thân xe nằm theo mặt đất trung bình dưới cả hai bên xích, nên xe tăng không còn xiên xẹo.
- Pháo chống tăng và pháo 88 được san một nền gần phẳng trước khi đặt, bánh xe chạm đất.

## 49. Xe quay về vị trí phòng thủ
- Mỗi xe có một chỗ giữ riêng: sau gờ đất ở giữa, hai đầu lối lên từ bãi biển, rồi tới các khoảng trống và con đường về sở chỉ huy. Quét sạch bãi biển buổi sáng xong thì xe hô một câu rồi về đúng chỗ đó.
- Hai xe không đứng chồng lên nhau, và xe không chui vào khe nhà mà nó không lọt.
- Lệnh của người chơi vẫn được ưu tiên: đưa xe tới đâu thì chỗ đó thành vị trí mới của xe.

## 50. Vụ nổ hất văng quái
- Quái chết vì đạn cối, pháo, xe tăng, lựu đạn, mìn hoặc bom bị hất ra xa tâm nổ, lộn trên không rồi nằm lại nơi rơi xuống. Con ở sát tâm nổ thì vỡ thành từng phần. Con to nặng nên chỉ bị hất một đoạn ngắn. Xác nằm sẵn gần đó cũng bị hất lên lần nữa.
- Các phần thân lấy từ chính mô hình của con quái, nên không cần tải thêm gì. Tối đa 26 con vỡ cùng lúc (10 con ở mức hình ảnh thấp) để máy yếu vẫn mượt, quá số đó thì chúng chỉ bị hất văng.
- Đây chỉ là hình ảnh, luật sát thương không đổi. Độ khó giữ nguyên: đánh lại cùng một đêm bằng luật cũ và luật mới, 33 cặp trận, trung bình mất 46,6 lính so với 47,5.
- *Đã cân nhắc:* cho lính của ta cũng văng và vỡ như quái. Bỏ, vì lính ngã xuống còn chờ quân y tới cứu, và giọng kể của game nghiêm túc hơn thế.

## 51. Lô cốt có phòng thật bên trong
- Trước đây lô cốt là một khối bê tông đặc có vẽ khe và cửa ở ngoài, nên khi nhập vai thì người chơi đứng lút trong bê tông. Giờ nó rỗng: bốn bức tường, sàn, mái, một cửa sắt ở phía sau và một khe nhìn rộng ở phía trước, dốc ra ngoài như lô cốt thật.
- Khi nhập vai bên trong, góc nhìn là mắt người lính. Đạn chỉ ra được qua khe hoặc cửa đang mở, tường chặn đạn cả hai chiều. Ra vào phải đi qua cửa, cửa tự mở khi quân ta tới gần. Quái không mở được cửa, nhưng người đứng ngay cửa đang mở thì bị đánh trúng. Mưa và cỏ không lọt vào phòng.
- Lính AI theo đúng luật đó: vào bằng cửa, đứng ở ba chỗ bên khe (một súng máy ở giữa, hai lính súng trường hai bên), và chỉ chọn mục tiêu mà mình bắn tới được qua khe.
- Vì không còn bắn xuyên tường ra sau lưng, quái lọt qua lô cốt dễ tới sở chỉ huy hơn. Để độ khó giữ nguyên, súng tì lên bệ khe được bắn trúng hơn 20% và mạnh hơn 15%. Đánh lại hai đêm sát nút, mỗi luật 36 trận: máu còn lại của sở chỉ huy trung bình là 76% ở bản cũ, 53% khi chưa bù và 70% khi đã bù. Số lính mất gần như nhau (60 và 62).
- Lính trên tháp canh, tháp phòng không và nóc sở chỉ huy đứng đúng mặt sàn. Người chơi nhập vai ở đó đi lại được trên sàn. (Cách lên xuống: xem mục 87.)
- *Đã cân nhắc:* chỉ kéo máy quay ra ngoài khe và giữ khối bê tông đặc. Bỏ, vì người chơi muốn thấy căn phòng và cái cửa, và đi ra đi vào được.

## 52. Đêm nào cũng có sương từ biển
- Mỗi đêm có một dải sương nằm trên mặt biển, cuộn ở mép và che chân trời, kể cả đêm mưa và đêm quang. Quái đi ra từ trong sương. Đêm thường sương dừng ở mép nước, chỉ đêm sương biển mới tràn lên phủ gần hết bãi cát như mục 17.
- *Đã cân nhắc:* đêm nào sương cũng phủ bãi cát. Bỏ, vì lính sẽ chỉ còn thấy khoảng 24 mét mỗi đêm, game khó hẳn lên trong khi người chơi muốn giữ nguyên độ khó, và đêm sương biển không còn gì đặc biệt.
- Sương nằm ngoài mặt nước không làm đổi luật bắn trên bãi: đánh lại cùng một đêm có và không có dải sương này thì kết quả giống hệt nhau.

## 53. Nút đóng mở bảng quân số
- Ngay dưới bảng có nút "Thu gọn bảng". Khi bảng đã đóng thì nút ghi "Quân số từng loại". Trước đây phải bấm vào ô quân số, và mũi tên nhỏ trên ô đó không ai nhận ra là nút. Ô quân số vẫn bấm được như cũ.

## 54. Sở chỉ huy là một AI điều phối qua bộ đàm
- Chỉ AI của sở chỉ huy biết tình hình toàn chiến trường. Từng người lính vẫn chỉ biết những gì mình thấy quanh mình. Mã nằm ở `js/sim/command.js`.
- Nó chia tuyến thành cánh trái (z < -45), tuyến giữa và cánh phải (z > 45), nhìn đám quái đã lọt qua chỗ không còn ai giữ. Khi một cánh vỡ, nó chọn một chỗ chặn trên đường quái đi, cách đủ xa để lính tới trước quái khoảng 20 mét, rồi gọi quân từ sở chỉ huy hoặc từ cánh đang yên. Quái tới sát mà quân ít hơn hẳn thì tuyến chặn lùi dần về sở chỉ huy.
- Mọi lệnh đi bằng bộ đàm: sở chỉ huy gọi, người trực máy ở từng cánh trả lời. Lời bộ đàm nghe và hiện ở mọi vị trí máy quay, khác với lời của từng người lính (mục về tiếng nói chỉ nghe khi ở gần), vì đó là cách người chơi biết cánh nào đang thủng. Trên bản đồ nhỏ, chỗ thủng nhấp nháy đỏ.
- Người lính tự quyết có đi hay không. Anh ta ở lại khi quái đang ở sát chỗ mình, khi mình là người cuối cùng giữ chỗ đó, khi đang bị thương nặng hoặc đang hoảng, và hô lên cho mọi người biết. Lính người chơi đã ra lệnh thì sở chỉ huy không gọi.
- Xe tăng và xe bán xích đang rảnh cũng được gọi. Súng cối dồn đạn vào chỗ thủng.
- *Đã cân nhắc:* điều quân thẳng tới chỗ vỡ. Bỏ, vì khi quân tới nơi thì quái đã đi qua, lính chạy vào giữa bầy và chết. Cũng đã thử đặt tuyến chặn cách quái 10 mét, lính vẫn không kịp nấp.
- Độ khó: đánh lại ba đêm sát nút, mỗi đêm bốn trận. Bản cũ mất trung bình 52 lính, sở chỉ huy còn 62% máu. Có AI điều phối thì sở chỉ huy còn 99% nhưng mất 68 lính, vì quân ứng cứu phải chạy ra chỗ trống. Từ đêm 4, quái trâu thêm 2% mỗi đêm để không dễ đi: còn 92% và mất 61 lính.

## 55. Bản đồ sâu hơn 45 mét
- Sở chỉ huy, đường băng và mọi thứ quanh đó lùi thêm 45 mét về phía tây. Lính ra trận xa hơn khoảng một phần tư quãng đường cũ, quái tới sở chỉ huy cũng lâu hơn chừng ấy. Bãi biển, tường chắn và gờ đất giữ nguyên chỗ.
- Trận đã lưu từ bản đồ cũ vẫn mở được: những gì nằm sau gờ đất được dời theo sở chỉ huy.
- Bản đồ nhỏ vẽ đúng tỉ lệ dài rộng của chiến trường mới.

## 56. Ngoài chiến trường vẫn còn cả một vùng đất
- Ngoài rìa có bãi biển chạy tiếp hai bên, đồng ruộng chia ô bằng hàng rào cây, vài nông trại và xóm nhà. Tất cả nằm trong một lưới đất vẽ một lần, nên máy không phải làm việc nhiều hơn: cùng một góc nhìn, số tam giác và số lệnh vẽ gần như không đổi.
- Hai dãy núi chạy song song từ biển vào đất liền ở hai bên là ranh giới. Máy quay chỉ đi trong khoảng giữa hai dãy, và không lùi xa tới mức thấy mép của vùng đất.
- *Đã cân nhắc:* chỉ phủ sương ở rìa. Bỏ, vì đêm quang thì vẫn lộ mép bản đồ.

## 57. Nhà bỏ hoang có ba tầng, vào được
- Ba căn nhà đá đứng trước sở chỉ huy, mỗi căn có một cửa ở phía sau, một cầu thang và 12 cửa sổ để bắn: 4 ở tầng trệt, 4 ở lầu 1, 4 ở lầu 2. Từ lầu 2 bắn được qua đầu bao cát và đồng đội. Nhà dùng đúng luật phòng kín của lô cốt (mục 51): tường, sàn và trần chặn đạn, ra vào phải qua cửa.
- Bình thường chỉ khoảng một phần mười hai số lính lên nhà canh, còn lại ra tiền tuyến. Khi quái tới gần thì cửa sổ mới mở cho mọi người, và lính đang bắn từ cửa sổ không bỏ đi nơi khác. Bản nháp đầu để lính tự chọn thoải mái thì gần nửa số quân đứng trong nhà, tiền tuyến trống.
- Bấm chuột phải vào tường hoặc mái nhà là gửi lính vào nhà và ưu tiên lầu cao. Bấm trái thì hiện số lính bên trong.
- Quái không vào nhà được, phải phá nhà. Nhà sập thì người bên trong bị thương nặng, và chỗ đó còn lại một đống đá có thể nấp phía sau.
- *Đã cân nhắc:* cho quái leo cầu thang. Bỏ, vì nhà sẽ thành cái bẫy và lính không còn lý do để lên lầu.

## 58. Mức uy hiếp của từng loại quái
- Mức uy hiếp tính từ máu và chiều cao, từ 0 (kẻ chết đuối) tới 1 (Leviathan). Con càng đáng sợ thì gây sợ từ càng xa và càng nhanh. Tên khổng lồ ở mức 0,38, nhện mẹ 0,66.
- Càng gần càng sợ, và khi đã đối mặt trực tiếp (trong khoảng 13 mét với tên khổng lồ, 21 mét với Leviathan) thì nỗi sợ dồn thêm gần gấp đôi.
- Một mình trước tên khổng lồ, lính mất bình tĩnh sau vài giây, hô "To quá! Lùi ra xa!" rồi chạy tới chỗ nấp cách nó xa hơn. Năm người đứng cạnh nhau thì trụ được. Trước Leviathan thì nhóm năm người cuối cùng cũng phải lùi.
- Người đang giữ pháo hoặc súng máy và người đang theo lệnh của người chơi vững hơn. Người có mái che thì không chạy. Lính theo lệnh chạy ra một lúc rồi tự quay lại chỗ được giao. Sát sở chỉ huy thì không ai chạy nữa.
- Bảng giới thiệu quái trước mỗi đêm có thêm thanh "Mức uy hiếp".
- Độ khó của cả bốn thay đổi 55 đến 58: đánh lại ba đêm sát nút, mỗi bản 16 trận. Bản trước mất trung bình 68 lính, sở chỉ huy còn 88% máu, thua 2 trận. Bản này mất 81 lính, sở chỉ huy còn 98% máu, không thua trận nào. Sở chỉ huy an toàn hơn vì xa hơn và có nhà chắn phía trước, bù lại mỗi đêm tốn quân hơn. Đêm mà bản trước luôn thua thì bản này vẫn thua.

## 59. Nhập vai thêm ba loại lính
- Người chơi vào vai được bốn loại: súng trường, tiểu liên, phun lửa và bắn tỉa. Các loại khác vẫn do AI điều khiển, vì họ gắn với một tổ, một khẩu súng đặt cố định hoặc một việc riêng.
- Tiểu liên: giữ chuột là bắn liên thanh, khoảng 8 viên mỗi giây. Xả càng dài thì nòng càng giật và đạn càng tản, ngừng khoảng một giây là vững lại. Trúng đủ lực trong 45 mét, xa hơn thì yếu dần.
- Bắn tỉa: giữ chuột phải để nhìn qua ống kính phóng to 4 lần, mỗi cấp nâng ống ngắm thêm 1 lần. Hơi thở làm tâm ngắm trôi nhẹ, ngồi xuống thì đỡ hơn. Sau mỗi phát phải kéo khóa nòng 1,5 giây. Bắn mà không ngắm thì phần lớn trượt.
- Phun lửa: lửa đi theo hướng ngắm, lên xuống cũng theo, bị tường chặn lại. Một bình phun khoảng 15 giây khi đã nâng cấp, 10 giây lúc đầu, vơi thì phải về điểm nạp.
- Lửa của người chơi đốt cả đồng đội, đúng theo quyết định trước đây là mọi vụ nổ đều gây hại cho quân ta. Vì vậy tâm ngắm đổi màu đỏ và có dòng chữ báo khi có đồng đội đứng phía trước.
- Trên điện thoại có nút "Ngắm" bấm một lần để bật, bấm lần nữa để tắt, và kéo ngón tay ngay trên nút bắn thì vừa bắn vừa xoay được.
- Lính AI vẫn bắn như cũ nên độ khó không đổi. Riêng động tác thì cả họ cũng được sửa: tay trái nắm băng đạn tiểu liên, lính bắn tỉa kéo khóa nòng sau mỗi phát.
- *Đã cân nhắc:* tự động bám mục tiêu cho điện thoại. Chưa làm, vì khi đó người chơi không còn thật sự ngắm. Cũng cân nhắc cho lửa bỏ qua đồng đội khi người chơi cầm súng, nhưng như vậy sẽ khác luật của cả trận.
- Người nhập vai cầm được ổ súng máy và súng máy trong lô cốt: nhấn F khi đứng cạnh, xem `docs/decisions/nhap-vai-dung-sung-may.md`.

## 60. Quái văng máu và đau khi trúng đạn
- Viên đạn trúng quái thì máu bắn ra ở phía viên đạn bay tới, một ít văng ngược lại, rồi rơi xuống để lại vết trên đất. Nhìn gần thì thấy nhiều giọt nhỏ, nhìn từ trên cao thì ít giọt hơn nhưng to hơn, để người điều quân cũng thấy phát nào trúng.
- Quái giật người ra sau theo hướng viên đạn, tay chân co lại, rồi đứng thẳng lại trong khoảng một phần ba giây. Con càng to thì càng ít giật: chó biển ngả hẳn người, tên khổng lồ chỉ hơi rung.
- Mất máu càng nhiều thì người càng loang vết thương. Con đã mất hơn bốn phần mười máu thì nhỏ máu dọc đường đi. Đây là cách duy nhất để biết nó còn khỏe hay không, vì quái không có thanh máu, xem `docs/decisions/quai-khong-co-thanh-mau.md`.
- Đau chỉ là hình ảnh. Quái không đi chậm lại và không bị ngắt đòn, nên độ khó giữ nguyên: đánh lại cùng một đêm thì kết quả giống hệt bản trước. Khựng thật thì vẫn chỉ có súng máy và lựu đạn mới làm được.
- Máu của quái đổi từ đen xanh sang đỏ sẫm, cả trên đất. Trước đây nó khác màu máu người để dễ phân biệt, nhưng khi văng ra thì màu xanh không ai nhận ra là máu. Máu lính vẫn đỏ tươi hơn.
- *Đã cân nhắc:* cho quái khựng lại thật khi trúng đạn. Bỏ, vì vài khẩu tiểu liên sẽ giữ chân được cả bầy và game dễ đi nhiều.

## 61. Giao diện gọn hơn trên điện thoại
- Đồng hồ chuẩn bị, nút "Bắt đầu đêm" và dòng thưởng vàng gộp thành một hàng thấp ở trên. Nút nhỏ lại nhưng vùng chạm vẫn rộng như cũ.
- Bản đồ góc phải còn hai phần ba. Chấm lính và quái trên đó được vẽ to lên tương ứng để vẫn đọc được. Khi cầm máy ngang, phần chỗ dư ra dành cho hàng thẻ gọi lính.
- Trên máy tính giữ nguyên.

## 62. Tay lính ôm đúng súng
- Trước đây mọi loại súng dùng chung vài dáng tay làm sẵn, nên ngón tay xuyên qua báng súng hoặc nắm vào khoảng không. Giờ mỗi khẩu có cách cầm riêng, tính từ hình dạng thật của khẩu súng và da tay thật của lính: lòng bàn tay áp vào trước, rồi từng ngón khép lại tới khi chạm thì dừng. Ngón trỏ đặt ở cò.
- Súng trường, súng bắn tỉa và súng máy lúc vác: ốp súng nằm trong lòng tay trái, ngón cái dọc bên trái, đầu ngón vừa tới mép trên bên phải. Tiểu liên: tay trái ôm băng đạn. Súng phun lửa: hai tay ở hai tay cầm.
- Khi một tay rời súng để thay đạn, kéo khóa nòng hay ném lựu đạn thì tay đi vòng quanh súng, không cắt ngang qua.
- Sửa luôn những chỗ thấy khi soát: súng máy lơ lửng 17 cm trên giá ba chân, bàn chân trước của lính quỳ hở đất 7 cm, người nạp đạn cối với tay cách viên đạn 18 cm.
- Cách tính nằm ở `tools/bake/grip.js`, chỗ cầm từng khẩu ở `tools/bake/holds.js`. Đổi súng hay đổi chỗ cầm thì chạy `node tools/bake/grips.mjs` rồi nướng lại mô hình lính. `test/hands.test.mjs` đo khoảng cách từ ngón tay tới súng ở mọi động tác, sai là báo.
- Tệp mô hình lính nặng thêm khoảng 0,8 MB, vì mỗi khẩu có bộ động tác riêng.
- *Đã cân nhắc:* tính tay ngay trong lúc chơi. Bỏ, vì trận đông có hơn trăm lính và điện thoại sẽ giật. Cũng cân nhắc chỉ sửa góc nhập vai, nhưng khi phóng gần thì lính nào cũng thấy lỗi như nhau.

## 63. Hướng dẫn chơi
- Thượng sĩ Weber đi cùng trong đêm đầu tiên, nếu người chơi cần: ông hỏi trước, xem `docs/decisions/thuong-si-hoi-truoc.md`. Ông nói một câu bằng giọng thật, tấm thẻ bên trái viết rõ phải làm gì, và một khung vàng khoanh đúng cái nút hoặc đúng chỗ trên bãi. Có 22 bước: sở chỉ huy, bãi biển, di chuyển, thu phóng, xoay, gọi lính, bao cát, ổ súng máy, đèn pha, lính tự xây, ra lệnh, đạn, bắt đầu đêm, pháo sáng, nhập vai, bắn, rời vai, giữ trận, trời sáng, nâng cấp.
- Bước nào làm xong thì tự sang bước sau, không bắt đọc trước. Bước nào cũng bỏ qua được, và bỏ qua cả phần hướng dẫn cũng được.
- Lời chỉ dẫn trên điện thoại khác trên máy tính, vì cách điều khiển khác nhau.
- Trong lúc học, phút chuẩn bị đứng lại chờ. Quái, giá cả và đêm 1 của chiến dịch giữ nguyên.
- Sửa luôn hai lỗi thấy khi làm: giữ chuột phải không xoay được công trình đang đặt (hỏng từ lúc thêm ống ngắm cho lính bắn tỉa), và phút chuẩn bị bị trừ ngay trong lúc còn đang đọc trang giới thiệu quái.
- *Đã cân nhắc:* một trang chữ hoặc một đoạn phim hướng dẫn. Bỏ, vì đọc xong là quên, tự tay làm một lần thì nhớ. Cũng cân nhắc một màn hướng dẫn bắt buộc trước khi vào chiến dịch, nhưng như vậy người đã biết chơi phải ngồi chờ.

## 64. Hai tháp phòng không cạnh sở chỉ huy
- Từ đêm đầu đã có sẵn hai tháp phòng không, mỗi bên sở chỉ huy một tháp, cách tường khoảng 10 m để chừa con đường đá phía bắc. Không cần mở khóa, không tốn vàng, không bán được.
- Đêm có quái bay thì lính quanh sở chỉ huy tự lên bắn, mỗi tháp 3 người. Đêm không có quái bay thì tháp để trống, trừ khi quái đã tràn tới gần, để không rút người khỏi tuyến đầu.
- Tháp nào bị phá thì lúc chuẩn bị đêm sau lính dựng lại, không tốn vàng.
- Trận đang chơi dở cũng có hai tháp khi tải lại. Công sự nào nằm đúng chỗ đó thì được hoàn đủ vàng.
- Xe ra khỏi sở chỉ huy giờ xuất phát sát tường phía nam, trước đây đúng chỗ tháp mới.
- *Đã cân nhắc:* đặt tháp ngay sát tường cho đúng "vài mét". Bỏ, vì phía bắc là đường đá xe chạy, tháp sẽ chắn đường. Cũng cân nhắc cho hai tháp luôn có người, nhưng 6 người ở hậu phương từ đêm đầu làm tuyến đầu mỏng hẳn.

## 65. Xe bán xích chở lính và chở thương binh
- Xe có 9 chỗ: người lái, người giữ súng máy, một ghế phụ và 6 chỗ trên hai băng ghế sau thùng. Phải có đủ người lái và người giữ súng máy thì xe mới chạy và bắn được. Thiếu ai thì người trên xe chuyển sang, không có thì gọi người gần nhất.
- Xe ưu tiên chở quân, không tự ra tuyến đầu đánh nữa. Một xe đỗ chờ ở sân sở chỉ huy. Lính phải đi hơn 70 mét, tính ra đi xe nhanh hơn chạy bộ, thì tự lên xe. Xe đợi vài giây cho đủ nhóm, thả họ cách chỗ thủ khoảng 12 mét về phía sau, rồi quay về đón tốp sau. Chỗ nào quái đã tràn tới thì xe thả ở xa hơn.
- Quân y khiêng cáng mà còn xa trạm thì xe chạy tới đón. Hai người đưa cáng vào từ cửa sau, đặt lên băng ghế phải, ngồi hai bên, tới lều thì khiêng xuống. Xe cũng chở quân y ra chỗ người bị thương và đợi ở đó để yểm trợ.
- Mọi xe đều vừa chạy vừa bắn. Trước đây xe phải đứng lại khi có quái ở gần.
- Người chơi chọn lính rồi bấm chuột phải vào xe để đưa đúng người mình muốn lên, và ra lệnh cho xe chạy tới đâu thì họ xuống ở đó. Bảng của xe ghi số người trên xe và xe đang làm gì, có nút cho lính xuống.
- Xe không chiếm chỗ quân số nữa, vì tổ lái là lính có sẵn.
- Xe nổ thì người trên xe văng ra quanh xe và bị thương, thương binh cũng rơi ra cạnh xe chứ không nằm dưới gầm.
- Độ khó: thử 6 đêm khó, mỗi đêm hai xe, so với bản trước. Đêm nào cũng thắng, số lính mất lúc hơn lúc kém nhưng không lệch hẳn về bên nào.
- *Đã cân nhắc:* cho lính hiện ra ở tuyến đầu ngay khi lên xe cho gọn. Bỏ, vì nhìn thấy xe chở người đi mới là điều đáng có. Cũng cân nhắc cho xe đi ngay khi có một người, nhưng như vậy mỗi chuyến chỉ chở được một, hai người.

## 66. Soát lại khí tài Đức, xe tăng Tiger và cờ giữa doanh trại
- Đã đối chiếu từng món với tư liệu. Đúng mẫu Đức từ trước, giữ nguyên: Gewehr 43, Kar98k có ống ngắm, MP 40, MG 42, Mauser M712, Pak 40, pháo 88 ly, Flakvierling 38, Panzer IV, Sd.Kfz. 251, xe tải Opel Blitz, Ju 87, Ju 52, mũ sắt, bao đạn, hộp mặt nạ phòng độc.
- Không đúng, đã thay:
  - Súng phun lửa là mẫu của Mỹ. Dựng lại thành FmW 41: súng thẳng cầm hai tay từ dưới lên, hai bình nằm ngang sau lưng, bình to chứa dầu, bình nhỏ chứa khí nén. Ống dẫn nối thật từ bình tới súng và cong theo người.
  - Súng cối không giống mẫu nào của Đức. Dựng lại thành GrW 34 nòng 114 cm, có đế thép, giá hai chân và máy ngắm.
  - Quân phục gốc là mẫu Liên Xô. Bỏ cầu vai và cổ đứng, thay bằng cổ bẻ xanh sẫm có phù hiệu, cầu vai viền trắng của bộ binh, bốn túi áo, thắt lưng da đen.
  - Mìn, lựu đạn và lựu đạn khói trước đây chỉ là khối trụ đơn giản. Giờ là Tellermine 42, Stielhandgranate 24 và Nebelhandgranate 39 có vạch trắng.
- Pak 40, pháo 88 và giá súng máy sơn vàng cát loang xanh như màu quy định từ năm 1943.
- Khi lính chĩa súng lên hoặc xuống, người cúi ở thắt lưng và súng đi theo nguyên vẹn. Trước đây máy tính độ nghiêng theo chiều cao từng điểm, nên súng cầm ngang hông bị bẹp mỏng khi đứng trên dốc bắn xuống. Lửa đầu nòng cũng đi theo đúng miệng súng.
- Xe tăng Tiger I: mở khóa sau Panzer IV, giá 1450 vàng. Pháo 88 ly bắn mạnh và xa hơn, chịu đòn gần gấp đôi, nhưng chạy và quay tháp pháo chậm hơn. Cũng cần tổ lái 5 người.
- Cờ giữa sân: nền đỏ, hai dải đen trắng cắt nhau, vòng tròn trắng, ở giữa là Thập tự Sắt. Không có chữ vạn hay dấu hiệu SS ở bất cứ đâu trong game. Đây là cách Call of Duty và Company of Heroes thay thế: giữ màu và bố cục để nhìn là nhận ra, bỏ biểu tượng của đảng.
- Cờ bay theo gió của đêm đó, gió yếu thì rủ, mưa thì nặng hơn. Sở chỉ huy thất thủ thì cột cờ đổ xuống sân.
- Máy bay và lính dù ở đoạn kết: xem mục 97.
- *Đã cân nhắc:* dùng cờ ba màu đen trắng đỏ thời đế quốc. Bỏ, vì đó là cờ của cuộc chiến trước, người chơi sẽ không nhận ra thời kỳ này. Cũng cân nhắc treo thêm cờ dài trên tường sở chỉ huy. Bỏ, một lá cờ là đủ để nhận ra, nhiều hơn thì thành phô trương.

## 67. Nâng cấp chiến công ở đầu mỗi đêm
- Thứ tự giữa hai đêm: bảng tổng kết buổi sáng, trang giới thiệu quái của đêm tới, trang nâng cấp, rồi 1 phút chuẩn bị. Người chơi biết đêm nay con gì tới rồi mới chọn nâng cấp để đối phó.
- Trang nâng cấp hiện hình các loại quái đêm nay ở góc trên. Bấm vào hình là xem lại cách đối phó, rồi quay về nâng cấp tiếp.
- Mua ở đầu đêm vẫn có tác dụng ngay trong đêm đó như trước: lính có đủ lượng máu mới, mìn được gài lại, máy bay sẵn sàng. Độ khó không đổi.
- Tắt trang rồi mở lại thì về đúng trang giới thiệu quái của đêm đó. Nâng cấp đã chọn cho đêm đó thì chọn lại từ đầu (mục 115).
- Đêm đầu chưa có chiến công nên không có trang nâng cấp. Phút chuẩn bị chỉ bắt đầu chạy khi đóng các trang này.
- Phần hướng dẫn chơi đổi theo: buổi sáng thượng sĩ cho nghỉ, tới trang nâng cấp ông mới chỉ cách dùng chiến công.
- *Đã cân nhắc:* gộp nâng cấp vào ngay tờ giới thiệu quái. Bỏ, vì hơn 40 mục nâng cấp không đủ chỗ trên điện thoại và che mất phần cách đối phó.

## 68. Xác quái lại nằm theo độ dốc
- Khi làm hiệu ứng máu văng, một dòng ghi chú chen vào giữa dòng lệnh đã tắt mất đoạn cho xác nằm theo dốc và vệt tối dưới chân mọi con quái. Vì vậy xác nằm ngang, lơ lửng trên sườn đồi.
- Đã bật lại. Đo trên 56 xác của mọi loại quái ở những chỗ dốc nhất, thân cách mặt đất không quá 16 cm.
- Có bài kiểm tra chạy đúng đoạn mã vẽ thật mà không cần màn hình, và một bài soát mọi tệp để không ghi chú nào nuốt mất lệnh phía sau nữa.

## 69. Cốt truyện: quái vật từ đâu ra, và vì sao là bãi biển này
- Bọn quái vật là vũ khí sinh học của Berlin: người, nhện, bọ ngựa, cá, chó bị đổi gen vì phe mình đang thua trận. Tiền đồn của người chơi là chỗ thử, và chính đơn vị giữ đồn là vật thí nghiệm. Đây là ý của Chip.
- Người chơi ghép lại sự thật từ 19 manh mối, nhặt được sau những đêm giữ vững. Chỉ đêm 8 không có gì.
- Người chơi bị lừa ba lần trước khi biết sự thật. Đêm 1 và 2: sinh vật dưới biển sâu. Đêm 3 tới 5: thứ từ ngoài hành tinh. Đêm 6 tới 9: thí nghiệm của kẻ thù, do chính Berlin nói vậy trong thư gửi đơn vị. Đêm 10 và 11 bắt đầu nghi, đêm 12 và 13 mới biết là phe mình, đêm 17 mới biết mình là vật thí nghiệm. Thứ tự này là ý của Chip.
- Mỗi chi tiết giả đều có lời giải hợp lý về sau: sao rơi là máy bay của Berlin bốc cháy khi chở những con đầu tiên, quả cầu là ổ khóa hẹn giờ, trứng xếp hàng là thùng thép, vụ bắt cóc tiến sĩ Vogt là tin Berlin bịa ra để giấu ông ta.
- *Đã cân nhắc:* tấm khuôn đánh số từng loài theo đúng đêm nó tới, và pháo sáng bắn lên để dân làng mải nhìn trời. Bỏ, vì Chip thấy vô lý. Thứ tự thả giờ chỉ nằm trong kế hoạch của Berlin ở đêm 14.
- Lời giới thiệu Kẻ chết đuối không còn nói "chúng từng là người", vì câu đó làm lộ truyện ngay đêm đầu.
- Bảng ghi loài nào được tạo từ con gì phải khớp với đêm loài đó thật sự xuất hiện. Có bài kiểm tra giữ điều này khi đổi thứ tự quái.
- Giữ quyết định số 9: không có biểu tượng phát xít. Truyện lên án thí nghiệm trên người, không dùng tên nạn nhân hay thủ phạm có thật.
- *Đã cân nhắc:* quái vật là lính Đồng Minh chết đuối. Bỏ, vì không giải thích được nhện và quái bay.
- *Đã cân nhắc:* một sinh vật dưới biển đi tìm con. Bỏ theo ý Chip.

## 70. Trang manh mối và trang Hồ sơ
- Manh mối hiện sau bảng tổng kết buổi sáng, trước trang giới thiệu quái của đêm kế. Đêm 20 thì hiện sau đoạn phim kết.
- Tất cả là tư liệu trắng đen cũ trên nền đen: ảnh có hạt và vết xước, giấy ố, chữ máy đánh, chữ viết tay. Ảnh chụp ngay trong game hoặc dựng bằng three.js trong `tools/clues.html`, không dùng ảnh thật của chiến tranh.
- Trang Hồ sơ có ba câu hỏi: chúng từ đâu ra, vì sao là bãi biển này, vì sao là lúc này. Điều viên chỉ huy từng tin rồi biết là sai thì bị gạch đi, nên người chơi thấy được mình đã bị lừa ở đâu.
- Hồ sơ mở được từ trang đầu và còn lại sau khi chơi lại từ đầu. Máy chỉ nhớ một con số là đã xem tới đêm nào, tệp lưu ván chơi không đổi.
- Ai đang chơi dở thì lần mở lại đầu tiên sẽ thấy ngay những manh mối của các đêm đã qua.
- Mọi manh mối đều được đọc lên, xem mục 95. Riêng tiến sĩ Vogt nói bằng giọng của chính mình trong cuộn băng.

## 71. Trùng cát chỉ đào được trong cát
- Trùng cát đi ngầm từ biển lên tới chân dải đá cuội. Từ đó trở vào là đá, cỏ và đất nên nó không đào được: nó vọt lên khỏi cát, qua tường chắn sóng, rồi bò trên mặt đất về phía sở chỉ huy. Lúc đó ai cũng thấy nó và bắn được nó.
- Công sự đặt trên bãi cát vẫn bị nó trồi lên ngay dưới chân như trước, sau đó nó lại lặn xuống. Đang bò trên đất mà ra tới chỗ cát sâu thì nó cũng lặn xuống.
- Dưới cát nó đi 6 mét mỗi giây, trên đất nó bò 3,2 mét mỗi giây và quay đầu chậm. Nó dài 26 mét. Đạn của người chơi và vụ nổ trúng khúc nào của thân cũng làm nó đau. Quái khác đi vòng qua thân nó.
- Thân nó được vẽ theo một đường 27 điểm (`js/view/worm.js`): đầu đi tới đâu thì đuôi theo đúng lối đó, nên nó uốn theo dốc, vắt qua tường và chui ra từ đúng cái lỗ. Trước đây cả con nằm thẳng đơ và lơ lửng trên mặt cát.
- **Số lượng:** vì phải phơi mình trên đất nên mỗi con yếu đi nhiều. Để các đêm có nó khó gần như cũ thì số con tăng lên: đêm 12 từ 2 lên 8, đêm 17 từ 2 lên 5, đêm 18 từ 1 lên 4. Tiền thưởng mỗi con giảm từ 200 xuống 80 vàng, để đông hơn không thành ra giàu hơn nhiều.
- Chọn số bằng máy chơi thử, cùng một phòng tuyến và cùng số vàng, so với luật cũ. Đêm 12: thắng 5 trên 6 trận, mất trung bình 113 người (trước 4 trên 6, 112 người); với 10 con thì chỉ thắng 1 trên 6. Đêm 17: thắng 6 trên 8, mất 160 người (trước 5 trên 8, 196 người); với 6 con thì chỉ thắng 2 trên 8. Đêm 18: máy thua cả 6 trận dù luật cũ hay mới, mất 223 người (trước 212), nên số của đêm này ít chắc chắn hơn.
- *Đã cân nhắc:* giữ số con cũ và tăng máu cho từng con. Bỏ, vì người chơi muốn đông hơn. Cũng đã nghĩ tới việc cho nó đi ngầm theo các lối có cát lên đồi, nhưng bãi này không có lối nào như vậy.

## 80. Chấm trên bản đồ nhỏ theo loại lính đang chọn
- Bấm một loại trong bảng quân số thì mọi chấm của loại đó trên bản đồ nhỏ to ra và đổi sang vàng, kể cả xe tăng và xe bán xích. Bấm xuống nền đất, hoặc bấm lại loại đó, thì tắt.
- *Đã cân nhắc:* mỗi loại một màu riêng, hiện cùng lúc. Bỏ, vì hơn mười màu trên một ô bản đồ nhỏ thì không ai đọc được.

## 81. Mìn và cỏ nằm theo dốc
- Mìn, cỏ và mảnh vụn trước đây đặt nằm ngang nên một mép chìm, một mép hở. Giờ mỗi quả mìn áp sát và nghiêng theo mặt đất ngay dưới nó, và nằm lại cho đúng khi hố đạn làm đất thay đổi.

## 82. Buổi sáng xe bán xích đi đón quân y
- Hết đêm mà còn người ngã ở xa, xe bán xích tự ra đón. Nó so thời gian tổ cứu thương đi bộ với đi xe, thấy lợi thì vượt lên trước họ, dừng quay cửa sau về phía họ, chở tới sát người ngã, chờ đưa cáng lên rồi về trạm quân y. Giữa các chuyến xe ở lại với tổ cứu thương chứ không về đậu.
- Trong đêm giữ như cũ: xe chỉ giúp khi lợi rõ rệt, vì việc chính của nó là chở quân và bắn yểm trợ. Xe do người chơi tự đặt chỗ cũng giúp khi bãi biển đã sạch quái, xong thì về đúng chỗ.
- Trạm quân y đặt sát tuyến đầu, người ngã chỉ cách vài chục mét, thì quân y vẫn đi bộ vì như vậy nhanh hơn.

## 83. Nút mua có phản hồi, chọn lại nâng cấp trong đêm
- Bấm mua hoặc xây được thì thẻ nhún, lóe sáng, hiện "2 đang ra" hoặc "1 đang xây", số vàng bay lên khỏi túi tiền, có tiếng xu, và sở chỉ huy ra lệnh qua bộ đàm bằng giọng thật. Bấm không được thì thẻ lắc, túi tiền đỏ lên, kèm lý do.
- Sở chỉ huy chỉ nói tối đa một câu mỗi 5 giây, và không nói khi thượng sĩ đang hướng dẫn, để mua nhanh nhiều lần không thành ồn ào.
- Nâng cấp chọn trong đêm này thì lấy lại được chiến công cho tới khi trời tối. Nâng cấp của những đêm trước thì khóa. Lính đã gọi hoặc công trình đã đặt nhờ nâng cấp đó thì cũng không lấy lại được, nếu không sẽ dùng miễn phí rồi trả lại.
- *Đã cân nhắc:* cho đổi lại mọi nâng cấp bất cứ lúc nào. Bỏ theo ý người chơi, và vì lựa chọn mỗi đêm sẽ mất sức nặng.

## 84. Xe không đi xuyên công trình
- Trước đây đường đi tính theo ô 2 m, còn thân xe thì không bị gì chặn, nên lúc rẽ xe lún vào tháp phòng không tới 1,9 m. Giờ thân xe là vật cứng: chạm nhà, tháp, lô cốt hay tường chắn biển thì trượt dọc theo cạnh.
- Tài xế chọn đường cách công trình rộng hơn. Bị chặn lại thì lùi ra và tìm đường khác. Sau ba lần vẫn kẹt thì ủi qua vật thấp như bao cát, còn nhà và tháp thì không bao giờ.
- Đặt công trình đúng chỗ xe đang đậu thì xe tự nhường chỗ. Trận đang chơi dở có xe đứng trong tháp thì khi tải lại xe được đặt ra bên cạnh.
- Dây kẽm, hố cá nhân và chiến hào thì xe vẫn cán hoặc vượt qua được, như thật.

## 85. Lính sĩ quan và tiểu đội
- Giá 120 vàng, có từ đêm đầu, không cần mở khóa, chiếm 1 chỗ quân số. Mỗi sĩ quan gom tối đa 8 lính ở trong vòng 26 mét. Quân y và tổ súng cối không bị gom.
- Lính trong tiểu đội chạy nhanh hơn 18%, bắn trúng nhiều hơn 22%, chỉ sợ bằng một nửa bình thường và lấy lại bình tĩnh nhanh hơn 70%. Bạn đang nhập vai một lính trong tiểu đội thì vẫn được hưởng tốc độ và độ chính xác.
- Phối hợp: chọn chỗ nấp gần nhau, cùng dồn hỏa lực vào con sĩ quan đang chỉ, chia nhau bắn những con còn lại thay vì cùng bắn một con, cùng lùi một chặng khi bị tràn rồi cùng trở lên khi yên.
- Sĩ quan đứng sau tiểu đội khoảng 13 mét, quan sát bằng ống nhòm, nhìn xa hơn lính thường 1,7 lần. Chỉ rút súng lục khi quái tới gần dưới 13 mét, và lùi ra khi bị cả bầy áp sát.
- Bom khói ném khi quái đông trước tiểu đội hoặc khi cần rút, dùng chung màn khói với quân y. Bom choáng ném khi quái dồn cục sát lính: mọi con trong vòng 7 mét đứng khựng 1 giây và hụt cú đánh đang ra. Trùm và con đang chui dưới cát không bị choáng. Mỗi thứ 1 quả một đêm, có thêm khi sĩ quan ghé điểm nạp đạn lúc yên.
- Ra lệnh cho sĩ quan thì cả tiểu đội đi theo. Chọn sĩ quan hoặc một lính của anh ta thì thấy vòng xanh dưới chân cả tiểu đội.
- Sĩ quan ngã thì tiểu đội tan ngay, mất hết phần cộng thêm và hoảng một chút.
- Mũ kê-pi, ống nhòm, túi bản đồ, bao súng và cầu vai bạc dựng bằng mã khi nạp mô hình lính, không thêm tệp tải về. Mũ để trơn, không gắn phù hiệu nào.
- Đo ở đêm 3 với 24 súng trường, 5 súng máy, 6 tiểu liên, mỗi bên 18 trận: không có sĩ quan thắng 11 trận, mất trung bình 31 người. Thêm 2 sĩ quan thắng cả 18 trận, mất trung bình 20 người.
- *Đã cân nhắc:* cho sĩ quan luôn dẫn tiểu đội ra vách dốc phía trước. Bỏ, vì đánh thử thua nhiều hơn. Giờ anh ta chỉ dời tiểu đội khi chỗ mới tốt hơn hẳn chỗ đang đứng, ví dụ khi bạn vừa đào chiến hào phía trước. Lúc đầu không cho nhập vai sĩ quan, sau đó đã đổi, xem mục 92.

## 86. Đêm không kết thúc vì một con quái nấp khuất
- Buổi sáng lính đi lùng những con còn lại, tới cách khoảng 24 mét thì dừng để bắn. Nếu từ đó có gò đất hay bức tường che mất con quái thì ai cũng đứng chờ, không ai bắn, và đêm không bao giờ kết thúc. Gặp ở khoảng 1 trên 6 trận chạy thử.
- Giờ tới gần mà vẫn không thấy thì lính đi tiếp cho tới tận nơi.

## 87. Tháp canh: leo cầu thang, và phải phá tháp mới hại được người trên đó
- Trước đây lính tới chân tháp là hiện ngay trên sàn. Giờ họ đi từng bậc: hai vế cầu thang rồi một đoạn thang, chừng 12 giây. Tháp phòng không và thang lên nóc sở chỉ huy cũng vậy. Khi nhập vai thì đi thẳng vào cầu thang để leo, bước vào lối cầu thang trên sàn để xuống, không cần phím nào.
- Mọi loại lính lên được, trừ súng cối, quân y và phun lửa. Trên đó tầm bắn xa hơn 35% và độ tản đạn nhỏ hơn.
- Không gì chạm được người trên sàn khi tháp còn đứng, kể cả quái bay và đạn quái. Đòn đánh trúng tháp thì tháp chịu. Bù lại quái ở dưới sẽ cào chân tháp, và lính hô khi tháp sắp đổ.
- Hết máu thì tháp kêu răng rắc, nghiêng về phía ngược với bên bị cào rồi đổ sập, mọi người trên đó ngã xuống đất và nằm chờ quân y.
- Lửa đầu nòng nhìn từ xa trước đây bị phóng to thành hai quả cầu vàng. Giờ nó là tia lửa nhỏ, dài theo nòng súng. Đèn rọi trên tháp cũng sáng đúng chỗ mặt kính.
- *Đã cân nhắc:* giữ cho quái bay sà xuống đánh được người trên tháp như mục cũ. Bỏ theo ý người chơi.

## 88. Đưa cáng lên xe trên đất dốc
- Độ cao mặt đất được tính một lần, rồi lại bị xoay thêm một lần theo độ nghiêng của xe, nên trên dốc quân y có lúc lơ lửng tới 5 m. Giờ chân họ theo đúng mặt đất sau xe rồi mới bước lên sàn xe. Đo trên sáu chỗ dốc, sai số không quá 3 cm.

## 89. Xe sắp nổ thì cả tổ bỏ xe
- Còn dưới 15% máu thì xe bốc cháy: xe tăng nổ sau 5,5 giây, xe bán xích sau 7,5 giây. Tổ lái hô, nhảy ra và chạy xa khỏi xe, ưu tiên về phía sau. Quái không đánh xe đang cháy nữa.
- Xe cháy sớm hơn nên máu của xe được tăng tương ứng, để sức chịu đòn cho tới lúc phải bỏ xe vẫn bằng bản trước.
- *Đã cân nhắc:* cho công binh dập lửa. Bỏ, vì chỉ có vài giây và sẽ mất cả công binh.

## 90. Đồ hỏng nằm lại, công binh sửa được cho tới khi trời sáng
- Công sự bị phá để lại đống đổ nát, xe nổ để lại xác xe cháy. Có dấu cờ lê ở trên và dấu chữ thập đỏ trên bản đồ nhỏ. Chỉ công binh làm sống lại được: công sự còn 60% máu, xe còn 50%.
- Mỗi công binh tự tính: món đó đáng bao nhiêu, đường đi bao xa, có kịp trước khi trời sáng không, quanh đó có đông quái không, và chỗ mình đang giữ sẽ mất gì nếu mình đi. Nếu chỗ mình nguy hơn thì ở lại và nói rõ. Sở chỉ huy gọi bộ đàm cho công binh tới món nằm ngoài tầm mắt của họ.
- *(Hạn này đã đổi, xem mục 112.)* Lúc trời sáng, thứ gì đã hỏng hẳn mà chưa sửa xong thì mất. Hỏng trong buổi sáng thì sửa được tới hết buổi sáng. Thứ chỉ bị hư hại thì vẫn còn.
- *Đã cân nhắc:* tính "tới sáng" là lúc dọn xong quái. Bỏ, vì khi đó công binh có thể sửa thong thả sau khi hết nguy hiểm, và việc chọn sửa hay giữ vị trí không còn ý nghĩa.

## 91. Xây và sửa bằng búa
- Trước đây lính xây công sự chỉ đứng khua hai tay không. Giờ họ quỳ một gối, tay trái giữ, tay phải cầm búa gõ thật, đứng sát và quay mặt vào thứ đang sửa.
- Lấy đạn ở kho có động tác riêng: quỳ xuống, lần lượt từng tay lấy băng đạn trong thùng cất vào túi ở thắt lưng.

## 92. Mệnh lệnh của sĩ quan, và nhập vai sĩ quan
- Bảy lệnh. Bốn lệnh về chỗ đứng: tập hợp, giữ vị trí, rút lui, tiến lên. Ba lệnh về cách bắn: bắn tập trung, bắn tự do, chờ tới gần. Mỗi lúc có thể có một lệnh chỗ đứng cùng một lệnh cách bắn.
- Sĩ quan tự ra lệnh theo tình hình. Bạn chọn sĩ quan và bấm nút thì lệnh của bạn thay cho lệnh của anh ta, bấm lại lần nữa là bỏ. Dấu lệnh hiện trên đầu sĩ quan: vàng là lệnh của bạn, nhạt là lệnh của anh ta. Trời sáng thì mọi lệnh hết hiệu lực.
- Tập hợp: cả tiểu đội chạy về quanh sĩ quan. Khi bạn đang nhập vai sĩ quan thì họ đi theo bạn.
- Giữ vị trí: không ai bỏ chạy hay đổi chỗ, sở chỉ huy cũng không điều họ đi nơi khác.
- Rút lui và tiến lên: cả đội dời một chặng khoảng 20 mét rồi ở lại đó. Bấm nữa thì đi thêm một chặng. Không lùi vào trong sở chỉ huy, không tiến xuống biển.
- Bắn tập trung: ai thấy được con bạn chọn thì bắn con đó, nó chết thì sĩ quan chỉ con tiếp theo. Ở góc nhìn trên xuống, chọn sĩ quan rồi bấm chuột phải hoặc chạm vào con quái.
- Chờ tới gần: không ai bắn cho tới khi quái còn cách 34 mét, rồi cả đội bắn cùng lúc, 5 giây đầu chính xác hơn 30%.
- Nhập vai sĩ quan bắt đầu ở góc nhìn thứ nhất. Các lệnh nằm trên màn hình, phím 1 tới 7. Giơ ống nhòm, con quái gần giữa tầm nhìn nhất được đóng khung kèm tên và khoảng cách, bấm bắn là cả đội dồn vào nó. Lần bấm đó không bắn súng lục. Bom khói và bom choáng do bạn tự ném, ném về phía đang nhìn.
- Khi bạn là sĩ quan, tiểu đội không tự dời chỗ và bom không tự ném. Rời vai thì tiểu đội thôi đi theo bạn, các lệnh khác giữ nguyên tới khi bạn bỏ.
- Đo ở đêm 3 với 2 sĩ quan, máy tự chơi: bản trước thắng cả 10 trận, bản có lệnh tự động thắng cả 12 trận. Khi có công sự phía trước thì cả hai bản đều thắng 7 trên 8 trận, mất trung bình 22 người. Lệnh tự động không làm trận đấu dễ hay khó hơn. Chỗ khác biệt là lệnh của người chơi.

## 93. Sở chỉ huy dựng lại theo boong-ke chỉ huy thật
- Sở chỉ huy cũ là mấy khối hộp với bê tông sọc mờ. Bản mới dựng theo hai công trình có thật: đài chỉ huy pháo bờ biển kiểu M262 ở Longues-sur-Mer (Normandy) và boong-ke chỉ huy kiểu M178 ở IJmuiden. Tầng dưới bo tròn với khe quan sát dài nhìn ra biển, trên là phòng bản đồ, trên nữa là sàn trống đặt máy đo xa, che bằng tấm mái dày 70 cm trên các cột thép.
- Bê tông dùng ảnh chụp bê tông thật có vân ván khuôn, thêm từng hàng ván 20 cm và lỗ giằng. Mỗi công trình có một tấm vết bẩn riêng, tính từ chính hình khối của nó: bóng tối trong góc, vệt nước chảy từ mép, rỉ dưới mỗi miếng sắt, bùn bắn ở chân tường, sơn ngụy trang bị mưa rửa mòn. Làm lại bằng `node tools/bake/post.mjs <thư mục>` rồi `python3 tools/bake/post.py <ảnh> <thư mục>`.
- Nâng cấp sở chỉ huy: cấp 1 thêm hai khối bê tông phụ, cấp 2 và 3 đặt ra đa kiểu Würzburg lên nóc từng khối. Khối cũ bên trái và cả hai ra đa từng nằm trên đường xe chạy hoặc trên bãi đất, nên chuyển sang bên phải và phía sau.
- Hai khối phụ là vật cản thật: người, xe và quái đi vòng, đạn không xuyên qua. Chỗ đó được giữ trống từ đầu, không xây gì lên được. Trận chơi dở mà có công sự nằm đúng chỗ thì được hoàn tiền.
- Khi thất thủ: tường gãy ở chỗ trúng đòn từ phía biển, tấm mái gãy đôi tựa lên tường sau, cốt thép cong, cột ăng ten đổ ra sân.
- Khi máu còn dưới một nửa, lửa bùng ra từ khe quan sát và mái, càng yếu càng nhiều chỗ cháy. Gạch vụn văng ra có hình vỡ thật và nằm áp theo mặt đất, không còn là khối hộp đứng nghiêng. Lô cốt và nhà bị phá cũng dùng chung.
- Không có chữ vạn, đại bàng hay dấu hiệu SS. Chỉ có biển "Gefechtsstand" (sở chỉ huy chiến đấu).
- Lô cốt và tháp phòng không dùng chung chất bê tông mới, giữ nguyên hình khối và độ sáng cũ.
- *Đã cân nhắc:* dùng bản quét 3D của boong-ke thật. Bản quét không có giấy phép dùng lại, và không có cửa, thang, chỗ đứng khớp với luật của game.

## 94. Trình duyệt không tự dịch trang
- Khi game ở tiếng Anh, trình duyệt trên điện thoại tự dịch thẻ "Works" (công sự) thành "tác phẩm". Trang giờ báo cho trình duyệt đừng dịch, vì game đã có sẵn cả hai thứ tiếng.
- Chữ tiếng Anh cũng đổi từ "Works" thành "Defences" cho rõ nghĩa.

## 95. Manh mối được vẽ ra và trung sĩ báo cáo
- Lần đầu thấy, tấm ảnh hiện ra như có người đang vẽ: nét chì lần theo đường viền thật của ảnh, gạch bóng ở chỗ tối, rồi cọ quét từ chỗ tối tới chỗ sáng cho tới khi thành đúng tấm ảnh. Giấy tờ thì được quét cọ ra trước, chữ hiện từng từ đúng lúc giọng đọc nói tới, chữ viết tay thì chạy theo nét bút.
- Nét vẽ tính ngay trên máy người chơi từ tấm ảnh có sẵn (`js/draw.js`), không thêm phim hay ảnh nào phải tải.
- Một viên trung sĩ hô "Báo cáo thiếu úy!" (trước đây là "Báo cáo chỉ huy!", đổi cho khớp với lời chào của Weber) rồi đọc tên món đồ và nội dung: dõng dạc, gần, rõ từng chữ, không vang, không có nhạc nền. Giọng được chọn vì phát âm rõ nhất trong các giọng nam đã thử.
- Lời ghi bên lề là của viên chỉ huy nên do chính ông nói, cùng giọng với phim mở đầu, sau một quãng nghỉ ngắn. Trang cuối là sổ của ông nên cũng do ông đọc.
- 5 giây đầu không có nút nào và bấm vào đâu cũng không bỏ qua được. Sau đó mới có nút "Bỏ qua". Nghe hết thì nút đó đổi thành "Tiếp tục" và "Mở hồ sơ". Sau 5 giây, chạm vào trang thì chữ và ảnh hiện đủ ngay cho ai đọc nhanh, giọng đọc vẫn kể tiếp.
- Trên điện thoại trang tự cuộn theo câu đang đọc, trừ khi người chơi vừa tự cuộn.
- Mở lại từ Hồ sơ thì thấy ngay trang đầy đủ, có nút "Nghe đọc", không phải chờ.
- Mỗi manh mối có một tệp giọng riêng cho mỗi thứ tiếng, chỉ tải khi sắp xem tới. Thu bằng `tools/voice/finds.py`, xử lý và đóng gói bằng `tools/voice/finds_pack.py`.
- Riêng cuộn băng của tiến sĩ Vogt giữ giọng ông, vì món đồ đó chính là giọng nói của ông.
- *Đã cân nhắc:* bản đầu là một giọng nam trầm, vang như trong hầm, kể như chuyện ma. Nghe thử xong thì bỏ theo ý người chơi. Cũng đã nghĩ tới việc để trung sĩ đọc cả lời ghi của chỉ huy, nhưng đó là những dòng "tôi" ông viết cho riêng mình, trung sĩ đọc to lên thì vô lý.

## 96. Hỏi lại khi còn chiến công chưa dùng
- Ở trang nâng cấp, còn chiến công mà bấm "Vào vị trí" thì hiện bảng hỏi "Bạn còn 5 chiến công chưa dùng", với hai nút "Hủy" và "Tiếp tục màn kế". Bấm ra ngoài hoặc phím Esc cũng là hủy.
- Chỉ hỏi khi số chiến công còn lại đủ mua ít nhất một nâng cấp. Còn 1 chiến công mà mọi thứ đều giá 2 thì không hỏi, vì người chơi không làm gì được với nó. Chiến công còn lại được giữ cho các đêm sau.

## 97. Máy bay và lính dù ở đoạn kết là của Đức
- Máy bay ném bom là Heinkel He 111 thay cho B-17, máy bay thả dù là Junkers Ju 52 thay cho C-47. He 111 đang bay nên càng đã gập, Ju 52 có càng cố định đúng như thật. Cả hai mang thập tự đen viền trắng trên cánh và thân. Mẫu Ju 52 gốc có chữ vạn trên đuôi, nên đuôi được sơn lại thành tôn gợn sóng trơn.
- Lính dù đội mũ M38, loại mũ thép cắt bỏ vành, và mặc áo nhảy dù rằn ri kiểu mảnh vỡ. Mũ được dựng bằng mã vì không tìm được mẫu nào dùng được.
- Cánh quạt: lúc đỗ là ba cánh đứng yên, lúc bay là một đĩa mờ thấy loáng thoáng cánh quay. Áp dụng cho cả Stuka và Ju 52 trong trận.
- Hai cảnh quay mới bay cùng máy bay: một cảnh cạnh He 111 để thấy rõ thập tự, một cảnh cạnh Ju 52 lúc lính nhảy ra từ cửa sau cánh. Người vừa nhảy còn giữ tốc độ của máy bay trong nửa giây đầu.
- Cốt truyện phải đổi theo, vì trước đó quân Đồng minh tới cứu và Berlin là bên phản bội. Bây giờ Đồng Minh giải được điện của Berlin và chuyển nó cho viên tướng lính dù Đức, và ông ta bay tới trái lệnh Berlin. Nút thắt của truyện giữ nguyên. Đổi hai câu trong phim cuối, một đoạn của manh mối đêm 18, và hai chữ ở trang cuối.
- *Đã cân nhắc:* giữ câu "chúng tôi chờ họ tới để giết mình" và để người chơi tự hiểu. Bỏ, vì thấy thập tự đen trên cánh mà nghe câu đó thì vô lý. Cũng cân nhắc Ju 88 làm máy bay ném bom. Bỏ, vì mẫu tìm được có chữ vạn, còn He 111 với mũi kính tròn thì dễ nhận ra hơn.

## 98. Tên game: Không Phải Đồng Minh · Not the Allies
- Tên cũ là "Những sinh mạng bé nhỏ" (Tiny Lives). Tên mới nói thẳng vào cú bất ngờ của phần mở đầu: cả đơn vị chờ quân Đồng Minh đổ bộ, nhưng thứ lên bờ không phải là họ.
- Tên đổi ở màn hình chính, thẻ trình duyệt (theo ngôn ngữ đang chọn) và trang giới thiệu. Lời đọc, phim và manh mối chưa từng nhắc tên game nên không phải thu lại.
- Địa chỉ trang chơi đổi từ `/Tiny-lives/` sang `/not-the-allies/`. Trình duyệt giữ tiến trình theo tên miền `huyenma90.github.io`, không theo phần sau dấu gạch chéo, nên chiến dịch đang chơi dở vẫn còn.
- Tên các ô lưu trong trình duyệt (`tiny-lives-normandy`, `tiny-lives-settings`, `tiny-lives-file`) giữ nguyên. Đổi chúng thì mọi người mất chiến dịch.

## 99. Đoạn kết: quân Đồng Minh đổ bộ thật
- Thay cho mục 97. Người tới là chính kẻ thù ở bên kia bờ biển: B-17 ném bom, C-47 thả lính dù Mỹ, rồi hạm đội hiện ra ngoài khơi, lính lên bờ, và đơn vị hạ súng đầu hàng. Câu cuối là "Chúng tôi đầu hàng. Hay nói đúng hơn, chúng tôi đã được giải thoát khỏi địa ngục." (Mục 102 thêm lá cờ trắng và lời kể về sự phản bội.) Câu "Lần này, những người bước lên từ mặt nước đúng là quân Đồng Minh" khép lại tên game.
- Hạm đội có khoảng 320 chiếc: thiết giáp hạm, tuần dương hạm, khu trục hạm, tàu đổ bộ chở xe tăng, tàu hàng Liberty và xuồng Higgins, trên đầu nhiều tàu có khinh khí cầu chắn máy bay. Đường đi của mọi tàu được tính trước để không chiếc nào xuyên qua chiếc nào (`js/view/landing.js`, có bài kiểm tra).
- Tuần dương hạm lấy theo HMS Belfast, con tàu có thật đã bắn phá Normandie. Tàu đổ bộ chở xe tăng, tàu Liberty và khinh khí cầu dựng bằng mã vì không tìm được mẫu dùng được.
- Xuồng chạy vào tới khi đáy chạm cát thì hạ cửa, lính chạy qua cửa rồi lội lên bãi. Lính Mỹ cầm súng M1 Garand, đội mũ M1, mang ghệt vải.
- Lính của người chơi đứng thành hàng, súng đặt trên cát, rồi lần lượt giơ tay. Chỗ gặp nhau là khoảng cát trống và phẳng nhất trên bãi, vì mỗi người xây công sự một kiểu, và máy quay đi theo chỗ đó. Việc này chỉ có trong phần hình của đoạn phim, không đụng tới trận đấu đã lưu.
- Đoạn kết đã đổi: Đồng Minh không tới cứu mà ném bom cả bờ biển rồi vây kín người còn sống, xem `docs/decisions/phim-ket-nem-bom-ca-bo-bien.md`.
- Manh mối đêm 18 đổi lời đề nghị: ném bom cả bãi biển, thả dù, cho hạm đội đổ bộ đúng chỗ đó, và cố gắng bắt sống bộ chỉ huy Đức. Trang cuối trở lại là lính dù Mỹ. Ju 52 vẫn là máy bay thả lính dù chi viện của người chơi.
- *Đã cân nhắc:* giữ viên tướng lính dù Đức và cho hạm đội Đồng Minh tới sau. Bỏ, vì hai bên cùng tới cứu thì không còn ai là kẻ thù, và câu chuyện mất cú lật. Cũng cân nhắc cảnh hai bên bắt tay nhau. Bỏ, vì giơ tay đầu hàng mà thấy nhẹ nhõm thì đúng ý hơn.

## 100. Vào được trong nhà dân và sở chỉ huy
- Bộ mô hình là WW2 Village Interiors HD của Core Systems Asset Factory. Giấy phép cho đưa vào game, kể cả game bán, nhưng cấm phát lại mô hình và hình bề mặt như tài nguyên rời. Kho mã này công khai nên không chứa file gốc, chỉ chứa dữ liệu đã chuyển sang định dạng của game (`assets/rooms/`).
- Mỗi căn có một mặt bằng duy nhất trong `js/sim/homes.js`. Luật chơi, hình vẽ và phần tính ánh sáng đều đọc từ đó, nên thứ nhìn thấy luôn là thứ chặn đường. Bài kiểm tra chạy người chơi theo mười hướng trong từng phòng của cả chín căn nhà dân và sở chỉ huy.
- Sáu căn nhà (bếp, phòng khách, phòng ngủ), ba nhà kho, ba nhà ba tầng và sở chỉ huy (phòng tác chiến, phòng chỉ huy, phòng ngủ, phòng điện đài, kho). Không căn nào giống căn nào: nhà còn người ở, nhà có lính đóng, nhà trúng pháo, nhà từng để thương binh.
- Hai khối nhà cũ của làng đổi thành nhà mới ở đúng chỗ cũ, xoay cửa ra đường. Cây và hàng rào không dời đi đâu. Nhà ngoài rìa bản đồ vẫn là mô hình cũ vì không ai tới gần được.
- Ánh sáng đèn dầu và bóng đổ trong phòng được tính sẵn bằng Blender, rồi game cộng thêm phần sáng trực tiếp của ngọn đèn đang chập chờn, độ bóng của gỗ và đá, chớp súng và đèn của người chơi. Nếu tính hết lúc chơi thì máy yếu không kịp.
- Quái bỏ qua nhà trống. Khi người chơi trốn bên trong, chúng phải phá sập nhà (2200 đến 2400 máu) mới chạm được vào. Nhà sập để lại hai đống đổ nát làm chỗ nấp, và vẫn sập trong tiến trình đã lưu.
- Lính tự động không vào nhà dân: đường đi của họ tính theo ô 2 mét, quá thô cho phòng có đồ đạc. Rời vai trong nhà thì người lính bước ra bậc cửa.
- *Đã cân nhắc:* cho nhà thờ vào được. Chưa làm, vì bộ mô hình không có đồ nhà thờ.

## 101. Game tự chọn mức đồ họa theo máy
- Máy tính mặc định mức Tối đa: đủ điểm ảnh của màn hình (tới 2 lần), bóng đổ 4096, bề mặt trong nhà ở cỡ gốc 2048. Điện thoại và máy tính bảng mặc định mức Nhẹ: hình 512 và đồ đạc ít góc hơn.
- Cỡ 2048 của cả bộ nặng khoảng 73 MB nên không bắt chờ lúc tải. Game tải cỡ 1024 trước trận, rồi lấy dần cỡ 2048 cho những căn người chơi tới gần. Card đồ họa rời giữ được cả bộ, card tích hợp giữ 14 bề mặt một lúc.
- Máy nào không kịp thì game tự giảm số điểm ảnh như trước nay. Người chơi chọn mức khác trong Cài đặt thì game theo lựa chọn đó.
- Người đã chơi trước đây cũng được chuyển sang Theo máy một lần, vì bản cũ lưu mức Vừa cho mọi máy tính dù chưa ai chọn.

## 102. Đoạn kết: bị chính lãnh đạo phản bội, và cờ trắng
- Lời kể từ lúc bom rơi đã viết lại, xem `docs/decisions/phim-ket-nem-bom-ca-bo-bien.md`.
- Lời kể nói thẳng điều người chơi ghép được từ các manh mối: kẻ tạo ra quái vật là những người đứng đầu đất nước mình. "Berlin đã thả quái vật vào chính quân mình, rồi ngồi sau ống kính, xem chúng tôi cầm cự được bao lâu." Phim mở đầu giữ nguyên, vì nói ra ở đó thì mất cú lật của đêm 12 tới 17.
- Lính dù không còn nhảy trên mặt biển. Người đầu tiên rời máy bay khi đã ở trên bãi cát, người cuối cùng ở trên sở chỉ huy, và máy quay nhìn vào đất liền.
- Hạm đội có mặt từ khung hình đầu tiên: một hàng bóng mờ dưới chân trời, xa hơn 760 m so với lúc đổ bộ, rồi mỗi cảnh lại gần hơn. Lời kể nối theo: "Những cái bóng ngoài chân trời giờ đã hiện rõ."
- Cờ ở sở chỉ huy được hạ xuống và một tấm khăn trải giường trắng được kéo lên thay. Trên bãi, một người đứng trước hàng, giương cờ trắng. Cờ trắng làm từ khăn trải giường vì một đơn vị bị bỏ rơi không có sẵn cờ trắng. Không ai đứng chắn giữa lá cờ và phía biển.
- *Đã cân nhắc:* cho lính xé lá cờ cũ. Bỏ, vì hạ xuống trong im lặng thì nặng nề hơn và hợp với những người đã kiệt sức. Cũng cân nhắc buộc vải trắng vào nòng súng. Bỏ, vì súng đã nằm trên cát.

## 103. Đạn của người chơi dừng ở xe và công sự phe mình
- Trước đây đạn lúc nhập vai chỉ biết nhà, lô cốt và mặt đất, nên bay xuyên xe tăng, pháo và bao cát. Giờ nó dừng ở mọi loại xe và mọi công sự, và không gây hư hại cho đồ phe mình. Chỉ vụ nổ mới làm hỏng đồ phe mình, như trước.
- Hình dáng lấy từ chính mẫu đang vẽ: `tools/bake/shapes.mjs` đo xem mỗi thứ chiếm những ô nhỏ 5 đến 8 cm nào (nhà chứa máy bay 16 cm) rồi ghi vào `js/sim/shapes.js`. `js/sim/solid.js` hỏi dữ liệu đó. Nhờ vậy đạn vẫn lọt qua giữa các chân tháp canh, qua bánh xe và phía trên bao cát. Đổi mẫu thì chạy lại công cụ đo.
- Kẽm gai không chặn đạn. Người đứng trong công sự của mình không bắn trúng mép mình đang tì vào.
- Đạn chạm thép thì tóe lửa, chạm gỗ thì văng mảnh, chạm bao cát thì phụt cát, kèm một tiếng gõ ngắn và trầm.
- Người chơi cũng không đi xuyên qua xe được nữa. Xe lăn tới chỗ người chơi thì vẫn bước ra được.
- *Đã cân nhắc:* dùng vài khối hộp cho mỗi thứ. Bỏ, vì hộp chặn cả khoảng trống dưới pháo và giữa các chân tháp, nhìn thấy quái mà bắn không tới. Cũng cân nhắc cho lính tự động chịu luật này. Chưa làm, vì họ sẽ ngừng bắn mỗi khi có xe chạy ngang và độ khó thay đổi.

## 104. Ống nhòm của sĩ quan: nhìn ra xa, và bị che khuất thật
- Trước đây ống nhòm hay chúc xuống đất, vì dáng đứng gốc hơi cúi đầu và góc soi lấy theo mặt đất thấp hơn ở chân đồi. Giờ ống nhòm luôn song song với hướng nhìn. Khi chưa có gì để chỉ, sĩ quan đưa ống nhòm dọc đường chân trời, lần lượt qua những hướng thoáng. Hướng nào bị che ngay trước mặt thì bỏ qua.
- Những thứ che khuất: gò đất, nhà, lô cốt, tường biển, hàng rào cây, cây sồi, màn khói, công sự và xe của ta. Công sự và xe tính theo hình dáng thật (chung với phần đạn bị chặn), nên nhìn qua được trên bao cát và giữa các chân tháp canh, còn xe tăng thì che hẳn người đứng sau.
- Một con quái được tính là thấy khi lộ ra đầu, thân, hoặc một bên vai.
- Sĩ quan không chỉ được con mà anh ta không thấy. Con đang bị chỉ mà khuất đi thì anh ta còn nhớ chỗ nó 2 giây, sau đó chuyển sang con khác. Lệnh "Bắn tập trung" do bạn chọn từ trên xuống thì vẫn giữ.
- Nhập vai sĩ quan cũng vậy: khung ngắm không hiện trên con đang bị che, và khung đỏ của con cả đội đang bắn cũng tắt khi bạn không nhìn thấy nó.
- Đứng ở chỗ không thấy gì xa quá 30 mét thì sĩ quan hạ ống nhòm và tìm chỗ khác. Con đang chỉ mà gần hơn 18 mét thì anh ta nhìn bằng mắt thường.
- Đo ở đêm 3 với 2 sĩ quan, mỗi bên 8 trận: trước thắng 7, mất trung bình 30 người; sau thắng 6, mất trung bình 27 người. Chênh lệch này nằm trong mức may rủi.

## 105. Không còn khựng khi nhập vai, không còn lớp hình đè nhau, camera không rung
- Lúc nhập vai, game mới dịch hiệu ứng và đưa 117 MB hình lên card trong đúng một khung hình, rồi cứ 14 đến 20 khung lại thêm khoảng 34 MB cho những căn nhà gần đó. Giờ mọi thứ được đưa lên card sau thanh tải của buổi tối: hình cỡ gốc được tải trong lúc còn ở màn hình chính, và `Stage.warm()` vẽ thử mọi vật một lần, kể cả vật đang khuất. Đo lại cả trận tập: không còn lần dịch hay nạp nào trong lúc chơi. Thay cho cách lấy dần ở mục 101.
- Mặt đất là thứ tốn công vẽ nhất vì mỗi điểm ảnh đọc đủ mọi loại nền. Giờ bản đồ chia thành ô khoảng 42 mét, ô nào có loại nền gì thì chỉ đọc loại đó. Vẽ bằng phần mềm, cả khung hình nhanh hơn từ 26% đến 46% tùy chỗ đứng. Ảnh trước và sau giống nhau tới mức sai lệch lớn nhất là 4 trên 255 ở gần.
- Máy không kịp thì game vẽ vào một góc nhỏ hơn của khung hình rồi phóng lên và làm nét lại (`js/view/pace.js`), không cấp phát lại bộ nhớ nên không khựng. Nó chỉ giảm khi card đồ họa là thứ chậm, và trả lại độ nét khi có thể.
- Chrome trên Windows không nghe lời game xin card mạnh. Cài đặt giờ ghi tên card đang vẽ, và nếu là chip tích hợp thì chỉ cách chuyển. Game cũng nhắc ngay khi mở, xem `docs/decisions/nhac-bat-gpu.md`. Trên chip đó khử răng cưa còn 2 lần, bóng đổ còn 2048, khung hình cao nhất khoảng 1440 điểm và chỉ 10 bề mặt trong nhà hay gặp nhất ở cỡ gốc.
- Lớp hình đè nhau ở cửa sổ: phần lót của phòng và của tường ngoài nằm đúng cùng một chỗ. Giờ lót ngoài nhô ra nửa phân, và mỗi bề mặt có thứ tự (`order` trong `cottage.js`) để hai mặt trùng nhau luôn chọn cùng một mặt.
- Dây đeo sau lưng lính từng là hai dải phẳng cắt vào áo, mỗi khung hình lòi ra một khúc khác. `tools/bake/straps.mjs` dò lại dây trên chính mặt áo, gắn mỗi điểm vào đúng chỗ vải bên dưới, và hai dây gặp nhau ở một khoen giữa lưng như đồ thật.
- Camera không rung vì nổ và súng nữa. Nhịp bước, giật súng và mép tường từng chỉ đổi 20 lần mỗi giây theo bước của trận đánh, giờ đổi đều theo từng khung hình. Bóng đổ dịch theo từng chấm của chính nó nên viền bóng không bò.
- Nhập vai lúc đang tạm dừng thì đồng hồ chạy ngay.
- *Đã cân nhắc:* nén hình trên card để nhẹ bộ nhớ hơn. Bỏ, vì người chơi muốn máy tính giữ nguyên chất lượng, và cả bộ chỉ chiếm khoảng 1,3 GB.

## 106. Xe cơ giới: bánh lăn thật, nòng thẳng, người trên xe nghiêng theo xe
- Bánh xe và xích quay đúng theo quãng đường xe đi, tính riêng cho từng bên. Lùi thì quay ngược, dừng thì đứng yên, vào cua thì bên ngoài quay nhanh hơn, xoay tại chỗ thì hai bên quay ngược nhau. `tools/bake/moving.mjs` tự tìm bánh, xích và từng mắt xích trong mẫu rồi ghi vào file. Đổi mẫu xe thì chạy lại công cụ này.
- Nòng pháo Panzer IV từng bị gãy khúc vì chỉ đoạn ngoài nâng hạ, còn ống bọc gốc nòng thì đứng yên. Giờ tấm chắn, ống bọc và nòng cùng xoay quanh một trục. Khi giật thì chỉ nòng lùi lại. Tiger cũng vậy.
- Góc nâng của nòng tính theo thân xe đang nghiêng, nên xe đậu trên dốc vẫn chĩa đúng vào con nó bắn. Nòng nâng hạ từ từ và chỉ bắn khi đã vào đúng góc. Lửa đầu nòng và đạn súng máy cũng xuất phát đúng chỗ khi xe nghiêng.
- Người đứng trên xe nghiêng cả người theo xe: trưởng xe tăng, lính và xạ thủ trên xe bán xích.
- Xe vẫn lăn qua được hố cá nhân và hào, nhưng không đậu đè lên. Đào một cái hố ngay chỗ xe đang đậu thì xe tự nhường chỗ.

## 107. Sĩ quan trong tiểu đội xe tăng
- Chọn sĩ quan rồi bấm vào xe tăng, hoặc bấm "Lên xe tăng": sĩ quan chạy tới, leo lên và làm trưởng xe. Người đang giữ chỗ đó xuống xe, đánh tiếp như lính súng trường. Mỗi xe chỉ có một sĩ quan.
- Tiểu đội gồm xe của sĩ quan, tối đa 2 xe tăng khác trong vòng 42 mét, và lính bộ quanh đó (vẫn tối đa 8 người). Xe trong tiểu đội chạy nhanh và quay tháp pháo nhanh hơn 18%, bắn chính xác hơn 22%, và cùng bắn con quái sĩ quan chỉ.
- Bảy mệnh lệnh áp dụng cho cả xe: tập hợp quanh xe chỉ huy, giữ vị trí, rút lui, tiến lên, bắn tập trung, bắn tự do, chờ tới gần. Khi có lệnh, xe đứng sau lính khoảng 11 mét. Bạn cho một xe đi đâu thì cả tiểu đội đi cùng.
- Sĩ quan đứng trên nắp xe soi ống nhòm, giơ tay ra lệnh, và thụt xuống khi quái tới gần 13 mét. Khi không có lệnh, xe của sĩ quan theo kế hoạch ba khu vực như mọi xe khác (mục 118).
- Sĩ quan tự lên xe tăng khi còn một sĩ quan khác ở lại với lính bộ và bản thân đang có dưới 3 lính. Còn lại là do bạn quyết định.
- Nhập vai được trưởng xe: WASD bảo lái xe chạy về hướng đang nhìn, kéo ngược thì xe lùi, pháo thủ tự bắn. Ống nhòm, bảy lệnh, súng lục và hai quả bom dùng như khi đi bộ. F để lên và xuống xe. Xe cháy thì bạn tự nhảy ra.
- *Đã cân nhắc:* cho người chơi tự ngắm và bắn pháo chính. Chưa làm, vì vai này là chỉ huy: chỉ mục tiêu cho cả tiểu đội có ích hơn tự bắn một khẩu.
- Đo ở đêm 4 với 2 xe tăng và 2 sĩ quan, mỗi bên 18 trận: hai sĩ quan đi bộ thắng 9, mất trung bình 21 người; một người lên xe tăng thắng 10, mất trung bình 20 người. Chênh lệch này nằm trong mức may rủi.

## 108. Tường và công sự chặn lửa
- Luồng lửa dừng ở bất cứ thứ gì đặc trên đường đi: tường chắn biển, công sự, xe, nhà. Quái nấp sau đó không bị cháy. Hàng rào, cọc và chân tháp thì quá mảnh để chặn.
- Đứng sau tường, lính phun lửa nâng vòi lên ngang vai và phun cầu vồng qua đầu tường. Nếu từ chỗ đó không phun tới được con nào trong 2,5 giây thì anh ta bỏ chỗ và tìm chỗ khác. Người chơi nhập vai cũng vậy.
- Đạn của người chơi giờ cũng dừng ở tường chắn biển.
- *Đã cân nhắc:* chỉ cắt hình luồng lửa ở mặt tường. Bỏ, vì lính sẽ đứng phun vô ích vào bê tông.

## 109. Mỗi người một chỗ đứng
- Người đứng yên cách nhau ít nhất 0,65 m ở mọi nơi. Ai đứng vào chỗ của người khác thì tự bước sang chỗ trống gần nhất.
- Mỗi đội cáng có một chỗ chờ riêng bên hông lều. Trước đây mọi đội cùng nhắm tới đúng hai điểm, nên 14 quân y dồn cục ở góc lều và giẫm chân tại chỗ.
- Khoảng đất trước cửa lều luôn để trống. Lính vừa khỏi đi ra hai bên, hai cáng vào cùng lúc thì đi song song.
- Người đang đi thì vòng qua người đứng yên: thử các hướng lệch dần sang hai bên và giữ nguyên bên đã chọn. Người đứng rảnh nhường đường cho cáng.
- *Đã cân nhắc:* đẩy nhau ra như hai vật thể. Bỏ, vì gặp cả một hàng người thì lực đẩy cộng lại và người đi bị ghim tại chỗ, đúng lỗi người chơi chụp được.

## 110. Xe là vật đặc với cả người đi bộ
- Không ai đứng trong xe hay đi xuyên xe. Gặp xe đậu thì đi vòng theo góc gần nhất mà không vướng tường. Xe chạy tới thì người phía trước bước sang bên còn trống, hai bên đều là tường thì đi tiếp lên trước xe.
- Lái xe chờ tối đa 5 giây cho người chưa tránh được, như người đang được băng bó, và lái vòng qua người bị thương nằm trên đường.
- Xe đón quân y buổi sáng đậu ở phía gần trạm hơn của người bị thương. Trước đây hai bên cách đều nên bên nào được chọn là may rủi, có sáng về trễ 4 giây.
- Việc nhận ra "mình đang bị kẹt" tính lại từ đầu mỗi khi đổi đích. Trước đây nó so với đích cũ, nên đội cáng thỉnh thoảng bỏ đường đi đúng và đứng khựng.
- Xe không đậu đè lên vị trí của lính hay trước cửa trạm quân y. Xe mới chờ tổ lái ở bãi trống sau sở chỉ huy, không đứng trong khe cạnh tháp phòng không nữa.
- *Đã cân nhắc:* đưa xe vào bản đồ tìm đường. Bỏ, vì ô lưới 2 m quá thô cho khe hẹp và phải tính lại mỗi khi xe nhúc nhích. Riêng xe tìm đường tránh xe thì có dùng (mục 119).

## 111. Mất tiếng khi trận đông
- Nguyên nhân: mỗi tiếng súng gồm nhiều mảnh ghép tại chỗ, và mảnh đã phát xong không được gỡ ra. Càng đánh lâu càng nặng, tới lúc trình duyệt không kịp thì tiếng đứt. Dựng lại với âm thanh của một đêm 9: 40 giây mất 6,5 giây tiếng.
- Cách sửa: tiếng súng, nổ và lửa được dựng sẵn một lần rồi phát lại, tiếng nào xong thì gỡ ngay, tối đa 48 tiếng cùng lúc. Tải giảm từ 85% và còn tăng xuống 10% và đứng yên, không còn mất giây nào.
- Tiếng gần không bị tiếng xa giành lượt: trong 25 m nghe được khoảng 90% số phát, trước là 53%.
- Nếu trình duyệt vẫn làm mất tiếng, game tự nhận ra và dựng lại âm thanh sau vài giây.

## 112. Hạn sửa là lúc đội cáng cuối cùng về trạm
- Thay cho hạn "trời sáng" ở mục 90. Công binh sửa tiếp suốt buổi sáng. Khi đội cáng cuối cùng về tới trạm thì buổi sáng kết thúc, món nào chưa xong thì mất hẳn. Đêm không có đội cáng nào phải chờ thì hạn là lúc dọn xong quái.
- Đồng hồ trên màn hình ghi còn bao nhiêu món chưa sửa, sở chỉ huy giục qua bộ đàm, và trang tổng kết ghi số món bị mất.
- *Đã cân nhắc:* giữ hạn "trời sáng" cho đêm không có cáng. Bỏ, vì cùng một việc mà hai hạn khác nhau thì người chơi không đoán được.

## 113. Súng phòng không không bắn xuyên đế của chính nó
- Mỗi khẩu chỉ chúc nòng được tới khi đường đạn lướt trên mép bao cát. Góc đó đo từ hình dáng thật của công sự ở từng hướng, và nghiêng theo dốc. Áp dụng cho tháp phòng không và pháo 88 (`js/sim/bear.js`).
- Súng trên tháp phòng không được đặt lên một bệ bê tông cao 36 cm. Trước đó trục súng chỉ cao hơn mép bao cát nửa mét nên gần như không chúc xuống được. Giờ nòng chúc được 10 đến 14 độ, gần với mức 10 độ của khẩu bốn nòng thật.
- Quái lọt vào vùng khuất, khoảng 17 mét quanh chân tháp trên đất bằng, thì xạ thủ bỏ qua và bắn con khác. Hai người còn lại trong tổ lấy súng trường bắn chúng.
- Tháp đặt sát mép đồi không với tới sườn dốc ngay bên dưới. Muốn giữ mặt đất thì đặt lùi vào trong.
- Đo ở 4 đêm: trước có 28 đến 41 trên 100 phát của tháp đi xuyên bao cát, sau không còn phát nào. Số quái bị diệt không đổi.
- *Đã cân nhắc:* áp dụng cả cho ổ súng máy và pháo chống tăng. Chưa làm, vì khẩu nào đặt lùi vài mét sau mép đồi sẽ không bắn xuống phần lớn bãi biển được nữa, tức là game khó hơn hẳn. Ổ súng máy đặt ở chỗ đó vì vậy vẫn còn phát đi xuyên bao cát phía trước.
- *Đã cân nhắc:* chỉ sửa hình, cho đạn bắt đầu ngoài bao cát. Bỏ, vì nòng vẫn chĩa thẳng vào bao cát, nhìn gần vẫn thấy vô lý.

## 114. Ổ súng máy có mặt trước thấp để bắn xuống dốc
- Ổ súng máy đặt ở mép đồi phải bắn chúc xuống bãi biển, nhưng vành bao cát cao đều 5 lớp (0,9 m) che ngay trước nòng. Ở ba chỗ đặt sát mép đồi, 52 trên 100 phát đi xuyên bao cát.
- Mặt trước giờ chỉ còn 3 lớp (khoảng 0,57 m) trong góc 55 độ mỗi bên, rồi cao dần lên 4 và 5 lớp ở hai bên sườn. Người trong ổ vẫn được che hai bên. Ổ súng máy thật cũng có bờ trước thấp để súng quét được mặt dốc.
- Chỉ đổi hình dáng công sự. Máu, mức che chắn, tầm và cách chọn mục tiêu giữ nguyên, nên số quái bị diệt không đổi.
- Ổ nào phải bắn chếch sang bên quá 55 độ và chúc rất gắt thì thỉnh thoảng vẫn chạm bao cát bên sườn. Đặt ổ quay thẳng về phía quái là hết.
- *Đã cân nhắc:* hạ thấp cả vành. Bỏ, vì mở rộng thêm chỉ bớt được rất ít phát mà lính trong ổ bị lộ hết người.
- *Đã cân nhắc:* giới hạn góc chúc như súng phòng không (mục 113). Bỏ, vì ổ súng sẽ không bắn tới phần lớn bãi biển, game khó hơn hẳn.

## 115. Chơi lại một đêm thì chọn lại nâng cấp của đêm đó
- Trước đây game lưu ngay mỗi lần mua nâng cấp, nên thua rồi chơi lại thì chiến công đã hết và lựa chọn cũ bị khóa. Chơi lại mà không đổi được cách đánh thì không có tác dụng gì.
- Giờ bản lưu chỉ giữ những gì có từ các đêm trước. Nâng cấp chọn đầu đêm nay chỉ được lưu khi đã thắng đêm đó. Thua, thoát giữa chừng hoặc tải lại trang thì chiến công trở về như đầu đêm.
- Nâng cấp của các đêm trước vẫn khóa như mục 83. Màn hình thất thủ và trang nâng cấp đều nói rõ luật này.
- Ván lưu từ bản cũ không ghi nâng cấp nào được chọn ở đêm nào. Ở đêm đang chơi dở của ván đó, người chơi được chọn lại bất kỳ nâng cấp nào, tối đa bằng chiến công kiếm được nhiều nhất trong một đêm (4 hoặc 5), trừ đi số còn lại. Chỉ là chọn lại, tổng chiến công không tăng. Thắng đêm đó xong thì hết.
- *Đã cân nhắc:* đoán nâng cấp mới nhất theo thứ tự trong bản lưu. Bỏ, vì thứ tự đó không cho biết lần nâng thêm cấp, đoán sai là lấy mất nâng cấp của đêm trước.
- *Đã cân nhắc:* giữ sẵn lựa chọn cũ và chỉ cho bấm đổi. Bỏ theo ý người chơi: coi như chưa chọn.

## 116. Bê tông không còn lấm tấm và không còn bị kéo thành sọc
- Vệt lấm tấm trên tường chắn biển không phải do bóng đổ. Mỗi vật có một độ sáng riêng từ 0 đến 1, được gói chung với mức xây xong trong một con số. Một khúc tường có độ sáng 0,99998, và card đồ họa làm tròn số đó lúc thì thành gần 1, lúc thì thành 0, nên từng điểm ảnh nhảy giữa sáng và tối. Giờ độ sáng được giữ trong khoảng 0,02 đến 0,98 (`props.js`), nên không vật nào gặp lại lỗi này.
- Vân bị kéo thành sọc vì hình bề mặt được lật gương ở giữa khối mà chỗ đó không có điểm nào, nên hai mép cùng chỉ vào một chỗ trên hình. Lỗi này có ở hầu hết những gì dựng bằng `kit.js`, từ 20% tới 100% bề mặt. Giờ `js/view/fold.js` dời hình để mặt nhỏ không bị lật, và chỉ cắt mặt lớn đúng ở đường lật. Số tam giác tăng khoảng 14%.
- Các khúc tường chồng lên nhau 30 phân ở cùng độ cao nên tranh nhau. Giờ cứ hai khúc thì một khúc lớn hơn 0,6% và quay ngược lại, nhờ vậy vân của chúng cũng không lặp.
- *Đã cân nhắc:* truyền độ sáng kiểu `flat` để card không nội suy. Bỏ, vì trên một số máy, nhất là máy Apple, cách đó có thể bắt trình duyệt xử lý lại danh sách điểm của mọi vật.

## 117. Người đứng ở nắp xe tăng cũng chiến đấu
- Trước đây người ở nắp xe đứng tay không và thụt xuống khi quái tới gần 13 m. Giờ ai lên xe đầu tiên thì đứng ở nắp và dùng đúng khẩu súng của mình: súng trường, tiểu liên hoặc súng máy. Quái tới sát xe anh ta vẫn đứng đó bắn.
- Sĩ quan ở nắp xe cầm ống nhòm. Quái tới trong khoảng 16 m thì rút súng lục bắn, hết quái lại soi ống nhòm.
- Hết sạch băng đạn thì thụt xuống tháp pháo 5 giây lấy băng mới. Xe không hết đạn súng nhỏ, giống như đạn pháo của xe.
- Người này nghe lệnh của sĩ quan chỉ huy xe: bắn tập trung, chờ tới gần.
- Anh ta vẫn không bị thương khi ở trong xe. Quái đánh vào xe, xe cháy thì cả tổ nhảy ra.
- Đo 12 trận ở đêm 4, mỗi trận 3 xe tăng: mỗi người hạ khoảng 7 con, tổng số quái bị diệt tăng khoảng 4%. Số trận thắng gần như không đổi nên không chỉnh gì thêm.
- *Đã cân nhắc:* cho thụt xuống khi quái áp sát như trước. Bỏ, vì đúng lúc cần bắn nhất thì lại không thấy ai trên xe.

## 118. Xe tăng giữ ba khu vực và đánh ở mép nước
- Trước đây mỗi xe tự tìm một chỗ tốt trên mép đồi nên cả đoàn dồn về cùng một chỗ. Giờ sở chỉ huy chia đều xe cho cánh trái, tuyến giữa và cánh phải, rồi dàn đều trong từng khu (`js/sim/armour.js`).
- Cứ 5 giây sở chỉ huy xem lại. Khu nào mất xe hoặc bị ép nặng hơn hẳn thì được điều thêm một xe từ khu đang dư. Mỗi lần chỉ một xe, và xe đã chuyển thì ở lại ít nhất 30 giây để không chạy qua chạy lại.
- Kíp lái cho xe ra cách mép nước khoảng 30 mét và bắn ngay khi quái ngoi lên. Quái nhỏ tới gần hơn 20 mét, hay quái lớn gần hơn 34 mét, thì xe lùi mà mũi và súng vẫn hướng về chúng. Xe lùi về mép đồi trước, rồi sau đồi, cuối cùng là trước sở chỉ huy. Yên được 3 giây thì tiến ra lại.
- Xe còn dưới 45% máu ở lại sau đồi chờ công binh sửa, được 70% mới ra lại. Khi quái lọt tới sở chỉ huy thì xe đang ở trên đồi quay về chặn.
- Lệnh của bạn, người nhập vai trưởng xe và lệnh của sĩ quan luôn được ưu tiên. Bấm vào xe thì thấy tổ lái đang làm gì.
- Đo ở đêm 11 với 8 xe tăng, 4 trận: trước thắng 3, mất 43 đến 107 người; sau thắng cả 4, mất 19 đến 32 người. Đêm 8 với 2 xe tăng thì số người mất gần như cũ. Xe tăng vì vậy mạnh hơn rõ khi có nhiều xe. Giá và máu của xe chưa đổi.
- *Đã cân nhắc:* chia xe theo số quái đang thấy ở từng khu. Bỏ, vì quái đổi hướng liên tục và xe chạy ngang trận địa nhiều hơn bắn. Áp lực giờ được lấy trung bình trong khoảng nửa phút.
- *Đã cân nhắc:* chỉ lùi khi máu thấp. Bỏ, vì lúc đó xe đã bị vây và không còn đường lùi.

## 119. Xe không đẩy được xe
- Trước đây hai xe chạm nhau thì cùng trượt ra như hai hộp giấy, và khi đông thì lồng vào nhau tới 3,5 mét. Giờ xe nào chạm xe khác thì dừng tại chỗ. Xe kia không nhúc nhích, kể cả xe bán xích và xác xe cháy (`js/sim/traffic.js`).
- Để không phải chạm nhau, lái xe nhìn trước 28 mét. Đi sau thì giữ khoảng cách. Hai đường cắt nhau thì một xe chờ: xe đang lùi trước quái được đi trước. Xe đậu chắn lối thì tránh sang bên nếu có chỗ, còn không thì xe kia đi vòng. Hai xe đi ngược chiều thì một xe tránh hoặc lùi lại, xem `docs/decisions/xe-nhuong-nhau.md`. Gặp tường chắn biển thì xe vòng qua chứ không húc vào, xem `docs/decisions/xe-khong-huc-tuong.md`.
- Chỗ đậu cách nhau ít nhất 8,6 mét. Trận đã lưu từ trước mà có xe lồng vào nhau thì được tách ra khi mở lại.
- Đo ở đêm 8 với 9 xe tăng trong 4 phút: trước có 232 giây có xe lồng vào nhau, sau không còn giây nào. Ở đêm 11 xe phải đứng chờ nhau lâu nhất 6 giây.
- *Đã cân nhắc:* cho xe nặng đẩy xe nhẹ. Bỏ, vì Panzer IV nặng 25 tấn, bánh xích bám đất, húc vào nhau thì hỏng chứ không trượt.

## 120. Máy bay chờ đường băng trống rồi mới đi
- Trước đây mỗi chiếc bay theo đường tính sẵn mà không biết có chiếc khác. Gọi liền ba chiếc thì hai chiếc chạy đà ngược chiều nhau trên cùng một vạch và đi xuyên qua nhau, 8 lần trong 5 phút.
- Giờ mỗi chuyến được tính vòng qua những chuyến đang bay (`clearance` trong `flight.js`). Chiếc sau đứng chờ ở cửa kho tới khi đường băng trống. Nếu lúc về có chiếc khác đang dùng đường băng thì nó bay vòng xa hơn rồi mới hạ cánh.
- Không thể kẹt: khi các chiếc kia về hết thì không còn gì chắn đường, nên lúc nào cũng có một giờ cất cánh hợp lệ.
- Hai chiếc đang di chuyển luôn cách nhau ít nhất 20 mét dưới đất và 25 mét trên trời, tính giữa thân. Chỗ đỗ lùi vào 3 mét, đuôi nằm dưới mái kho, nên chiếc đang chạy không quệt cánh vào mũi chiếc đang đỗ.
- Gọi ném bom thì chiếc nào tới được sớm nhất sẽ đi. Phải chờ thì màn hình báo còn mấy giây nữa cất cánh.
- Gọi liền ba chiếc, bom rơi sau khoảng 16, 23 và 32 giây, trước đây cả ba rơi gần như cùng lúc. Một kho thì không đổi. Ba kho gọi liên tục thì số bom giảm khoảng 10 tới 15%.
- Chiếc đèn bão đứng ngay trước cửa kho giữa dời sang bên 9 mét, vì máy bay cán qua nó.
- *Đã cân nhắc:* cho máy bay tự phanh và né khi thấy nhau. Bỏ, vì dễ kẹt chờ nhau, và giờ thả bom không còn biết trước.
- *Đã cân nhắc:* chỉ một chiếc được bay mỗi lần. Bỏ, vì xây kho thứ hai và thứ ba sẽ không còn ích gì.

## 121. Logo trên thẻ trình duyệt
- Logo cũ vẽ hai tòa chung cư, còn sót lại từ game trước. Logo mới là một chông thép chữ X của bãi biển Normandie in trên mặt trăng, bên dưới là đôi mắt đỏ dưới mặt nước đen. Màu trời, trăng và mực lấy theo màn hình chính.
- Hình được chọn theo cỡ 16 điểm ảnh, vì đó là cỡ thật trên thẻ. Chỉ giữ ba thứ còn nhìn ra ở cỡ đó: trăng, chữ X, đôi mắt.
- File đổi tên từ `assets/icon.svg` thành `assets/logo.svg`, vì trình duyệt giữ logo cũ theo địa chỉ rất lâu. Thêm `assets/logo-180.png` cho lúc lưu game ra màn hình chính điện thoại. Hình này vuông kín mép vì điện thoại tự bo góc.
- *Đã cân nhắc:* đầu quái nhô lên trước trăng, và xúc tu quấn quanh chông thép. Bỏ, vì đầu quái nhìn giống chó sói và không gợi gì tới bãi biển, còn xúc tu thì thành một vệt đỏ ở cỡ nhỏ. Mũ sắt Đức cũng bỏ, để giữ đúng mục 9.
