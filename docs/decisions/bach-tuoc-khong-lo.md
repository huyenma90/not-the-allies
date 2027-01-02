# Bạch tuộc khổng lồ, con lao vào chỗ đông người
- Xuất hiện từ đêm 18 (ba con), đêm 20 có năm con (xem mục cuối). Theo ý Chip nó không trâu (6.500 máu, trong khi Leviathan có 42.000) nhưng trườn rất nhanh: 7,6 m mỗi giây, nhanh nhất trong những con to, băng hết bãi cát trong khoảng 24 giây.
- Cứ 2,5 giây nó tìm lại chỗ có nhiều lính đứng gần nhau nhất (vòng 11 m) và lao tới đó. Nó chỉ đổi hướng khi chỗ mới đông hơn hẳn (gấp 1,35 lần), để không chạy qua chạy lại. Không còn đám đông nào thì nó tìm xe.
- Mười xúc tu, mỗi cái vươn dài được 20 m (bản đầu là 14 m). Trước khi đánh, xúc tu giơ cao và các vòng trên đó sáng xanh một giây. Đó là lúc để bắn. Khi đứng, nhiều nhất tám cái rời đất cùng lúc; khi đang trườn thì sáu cái, bốn cái còn lại giữ thân. Mỗi cái tự tìm mục tiêu, xem mục "Đánh mọi thứ trong tầm".
- Trúng lính thì xúc tu quấn hơn hai vòng quanh người, nhấc lên cao cho cả trận địa nhìn thấy, rồi đưa vào miệng sau 3,6 giây. Người bị ăn là mất hẳn, không cứu được. Ai kịp chạy khỏi chỗ bị nhắm 1,7 m thì thoát.
- Mỗi xúc tu là một mục tiêu riêng (300 máu). Bắn đứt thì người rơi xuống, bị thương nhẹ và đánh tiếp. Mỗi xúc tu đứt làm thân mất 7% máu, mất sáu cái là nó chết. Xúc tu đang nằm trên đất thì không bắn trúng được, để lính không phí đạn.
- Hai đến ba xúc tu cuốn quanh một chiếc xe, nhấc lên 3,6 m rồi bóp, mỗi giây mất 13% máu xe. Xe bị nhấc thì không chạy và không bắn được. Còn một xúc tu thì không đủ sức giữ: xe rơi xuống và hỏng thêm 12%.
- Lính do người chơi nhập vai bị xúc tu quật (55 máu) chứ không bị nhấc đi, vì mất quyền điều khiển vài giây rồi chết thì rất bực.
- Nó đi qua được công sự thấp và làm đổ rào.
- Lúc vẽ, mỗi xúc tu là một mô hình thẳng dài 14 m được uốn theo một đường 81 điểm tính lại mỗi khung hình (`js/view/kraken.js`), cùng cách với con trùng cát. Nhờ vậy xúc tu quấn khít quanh người và xe ở mọi khoảng cách, điều mà chuyển động dựng sẵn không làm được.
- Hình, da và chuyển động thân được nặn bằng mã, không lấy từ mô hình của ai: `python tools/bake/beasts/kraken.py body arm`.
- *Đã cân nhắc:* cho xúc tu kéo lính ra khỏi lô cốt kín. Bỏ: ai có mái che hoặc ở trên chòi canh thì nó phải đập sập công trình đó trước. Lính trong hố cá nhân và hào thì vẫn bị kéo lên.

# Đêm 20 có mọi loài
- Số đo trong mục này là của bản đầu, khi đêm 20 có hai Bạch tuộc.
- Theo ý Chip, đêm 20 có đủ 19 loài từng xuất hiện. Có bài kiểm tra giữ điều này: thêm loài mới mà quên đêm 20 thì bài kiểm tra báo.
- Nhiều loài hơn nhưng ít con hơn mỗi loài: tổng máu cả đêm giảm gần một nửa (từ khoảng 4,6 xuống 2,5 triệu) và đợt cuối dứt ở 83% đêm, không phải 94%. Lý do là sau khi trời sáng người chơi còn phải cầm cự hai phút với những con còn sống trên bãi.
- Đo bằng bản lưu đầu đêm 20 và người chơi máy giỏi (`normandy/dem20/` trong thư mục dự án), hạt 11, 21, 31: trận nào cũng thắng, sở chỉ huy còn 99 đến 100%, còn 130 đến 151 lính. Lúc trời sáng còn khoảng 725 đến 770 con trên bãi. Bạch tuộc ăn 7 đến 9 người, Áo trắng biến 8 đến 9 người.

# Đêm 19, bản đầu
- Một Bạch tuộc thay cho một số goonch, và bớt 25 ripper. Đo cùng cách: số lính mất trước khi có ba con mới là 276, 194 và 195, sau là 204, 173 và 235. Trận nào cũng thắng.

# Tăng số Bạch tuộc: đêm 19 ba con, đêm 20 năm con
- Theo ý Chip, đêm nào có Bạch tuộc thì phải có nhiều con. Đêm 19 lên ba con trải từ 36% đến 60% đêm, đêm 20 lên hai con từ 30% rồi ba con từ 50%. Người chơi thường gặp hai đến ba con cùng lúc.
- Khi có nhiều con, mỗi con chọn một đám lính khác nhau: đám đã có con khác nhắm tới (trong vòng 24 m) chỉ còn đáng giá 40%. Không có luật này thì cả bầy dồn vào một chỗ, chồng lên nhau và các đám còn lại không bị gì. Nếu một đám đông hơn hẳn thì chúng vẫn cùng lao vào đó.
- Bù lại, bớt quái nhỏ ở nửa sau. Đêm 19: drowned 800 còn 720, hound 560 còn 480, ripper 310 còn 270, goonch 14 còn 10. Đêm 20: drowned 610 còn 520, ripper 95 còn 75, butcher 16 còn 12, goonch 8 còn 6.
- Đo bằng `normandy/dem20/`, hạt 11, 21, 31, 41, đêm 20 tính cả hai phút cầm cự:

| | Trước | Thêm Bạch tuộc, không bớt gì | Bản đang dùng |
|---|---|---|---|
| Đêm 19 | thắng 4/4 | thắng 2/3 | thắng 3/4 |
| Đêm 20 | thắng 2/4 | thắng 0/3 | thắng 2/4 |
| Lính bị ăn, đêm 19 | 0 đến 11 | 19 đến 23 | 18 đến 32 |
| Lính bị ăn, đêm 20 | 6 đến 17 | 24 đến 35 | 13 đến 48 |

- *Đã cân nhắc:* bớt thêm quái nhỏ để đêm 19 thắng cả bốn trận. Bỏ, vì Chip thấy thắng 3/4 là được: ai thua cũng được thẻ cho ván sau.

# Đánh mọi thứ trong tầm
- Theo ý Chip, Bạch tuộc đánh mọi lính, xe cơ giới và công sự trong tầm đi của nó, không chỉ đám lính nó đang nhắm. Đám đông chỉ còn quyết định nó đi về đâu. Mỗi xúc tu tự chọn mục tiêu, ưu tiên thứ gần và nằm đúng hướng của nó.
- Trước đây xúc tu chỉ đánh khi thân đã gần đứng lại, nên dọc đường nó bỏ qua tất cả. Giờ xúc tu đánh cả khi đang trườn, và tính trước chỗ thân sẽ tới sau một giây giơ lên.
- Đang giữ người hoặc xe thì nó trườn còn 55% tốc độ, đang đập công sự thì còn 80%. Nhờ vậy nó có thời gian đánh hai bên đường mà vẫn tới được đám đông. Nhấc xe thì nó vẫn phải đứng lại.
- Công sự bị quật từ trên xuống, mỗi cú 190 máu nhân độ khó của đêm như đòn của các con khác. Ở đêm 19 là khoảng 1.050 máu: ổ súng máy sập sau một hai cú, lô cốt sau bốn tới sáu cú. Xúc tu nằm trên đó nửa giây rồi mới rút, cũng là lúc bắn nó. Lính không có mái che đứng trong vòng 2,2 m mất 26 máu.
- Nhiều nhất ba xúc tu đập một công trình và năm xúc tu đập công sự cùng lúc, để luôn còn xúc tu cho lính. Hàng rào và chông sắt xếp sau cùng.
- Sở chỉ huy cũng bị đánh khi nằm trong tầm. Nhà trống thì không, trừ khi có lính bên trong.
- Xúc tu vươn 20 m, dài gấp rưỡi mô hình 14 m. Các điểm trên đường uốn giãn ra, vòng xanh giãn theo nên nhìn vẫn liền.
- Không giảm độ khó để bù, theo ý Chip. Đo bằng `normandy/dem20/`, hạt 11, 21, 31, 41:

| | Trước | Đánh mọi thứ trong tầm |
|---|---|---|
| Đêm 19 | thắng 3/4 | thắng 3/4, mất 189 đến 331 lính |
| Đêm 20 | thắng 2/4 | thắng 0/4, trận nào cũng giữ được tới sáng rồi thua ở giây 30 đến 69 của hai phút cầm cự |
