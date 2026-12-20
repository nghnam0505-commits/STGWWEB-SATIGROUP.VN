import type { SimpleBlock } from '@/lib/lexical'

/** Nội dung khởi tạo Phase 4. Tất cả sửa được trong admin. */

export const SOLUTIONS: {
  slug: string
  title: string
  summary: string
  categories: string[]
  featured?: boolean
  benefits: string[]
  content: SimpleBlock[]
}[] = [
  {
    slug: 'ict-infrastructure', title: 'Hạ tầng ICT', featured: true,
    summary: 'Thiết kế và thi công hệ thống cáp có cấu trúc, mạng LAN/WAN, Wi-Fi doanh nghiệp, phòng máy chủ và NOC/SOC.',
    categories: ['network-wifi', 'network-cable-fiber-accessories', 'server-storage'],
    benefits: ['Khảo sát, thiết kế theo tiêu chuẩn cáp có cấu trúc', 'Thiết bị mạng chính hãng, tài liệu đầy đủ', 'Đo kiểm, dán nhãn, bàn giao hồ sơ hoàn công'],
    content: ['Hạ tầng ICT là nền tảng cho mọi hoạt động số của doanh nghiệp. SatiGroup cung cấp trọn gói từ khảo sát hiện trạng, thiết kế, cung cấp thiết bị đến thi công và bàn giao.', { h2: 'Phạm vi' }, { ul: ['Hệ thống cáp có cấu trúc (đồng, quang)', 'Mạng LAN, WAN, Wi-Fi doanh nghiệp', 'Phòng máy chủ, phòng NOC/SOC', 'Máy chủ và lưu trữ'] }],
  },
  {
    slug: 'data-center', title: 'Data Center', featured: true,
    summary: 'Tư vấn, thiết kế và xây dựng trung tâm dữ liệu, phòng server: rack, PDU, UPS, làm mát, giám sát môi trường.',
    categories: ['data-center-rack-pdu', 'ups-power-backup', 'server-storage'],
    benefits: ['Thiết kế theo nhu cầu tải và khả năng mở rộng', 'Nguồn điện dự phòng, làm mát chính xác', 'Giám sát nhiệt độ, độ ẩm, nguồn điện'],
    content: ['SatiGroup triển khai phòng server và trung tâm dữ liệu cho doanh nghiệp, từ quy mô vài rack đến hệ thống nhiều dãy.', { h2: 'Hạng mục chính' }, { ul: ['Rack, PDU, quản lý cáp', 'UPS và hệ thống điện dự phòng', 'Làm mát chính xác', 'Giám sát môi trường, kiểm soát ra vào'] }],
  },
  {
    slug: 'network-wifi', title: 'Network & Wi-Fi', featured: false,
    summary: 'Switch, router, firewall và Wi-Fi doanh nghiệp cho văn phòng, nhà máy, tòa nhà.',
    categories: ['network-wifi'],
    benefits: ['Thiết kế vùng phủ Wi-Fi theo mặt bằng', 'Phân tách mạng, bảo mật biên', 'Quản lý tập trung'],
    content: ['Giải pháp mạng có dây và không dây cho doanh nghiệp, ưu tiên độ ổn định, bảo mật và khả năng quản lý tập trung.'],
  },
  {
    slug: 'cctv-security', title: 'CCTV & An ninh', featured: true,
    summary: 'Hệ thống camera giám sát IP, đầu ghi, lưu trữ và phần mềm quản lý video cho văn phòng, nhà máy, tòa nhà.',
    categories: ['cctv-video-surveillance'],
    benefits: ['Bố trí camera theo khu vực rủi ro', 'Tính toán dung lượng lưu trữ theo số ngày yêu cầu', 'Xem lại từ xa, phân quyền người xem'],
    content: ['SatiGroup thiết kế và lắp đặt hệ thống camera giám sát theo yêu cầu an ninh và quy định lưu trữ của từng công trình.'],
  },
  {
    slug: 'access-control', title: 'Kiểm soát ra vào', featured: false,
    summary: 'Kiểm soát cửa, chấm công, barrier và tích hợp với hệ thống an ninh tòa nhà.',
    categories: ['access-control-time-attendance'],
    benefits: ['Thẻ, vân tay, khuôn mặt', 'Phân quyền theo khu vực và khung giờ', 'Báo cáo chấm công'],
    content: ['Giải pháp kiểm soát ra vào và chấm công cho văn phòng, nhà máy và tòa nhà.'],
  },
  {
    slug: 'fire-alarm', title: 'Báo cháy', featured: false,
    summary: 'Hệ thống báo cháy địa chỉ và thường, tích hợp PA/VA và BMS.',
    categories: ['fire-alarm-pava-bms'],
    benefits: ['Thiết kế theo tiêu chuẩn PCCC hiện hành', 'Tích hợp thông báo sơ tán', 'Bảo trì định kỳ'],
    content: ['SatiGroup cung cấp và lắp đặt hệ thống báo cháy cho công trình. Hồ sơ thiết kế tuân theo quy định PCCC hiện hành.'],
  },
  {
    slug: 'pa-va', title: 'Âm thanh thông báo PA/VA', featured: false,
    summary: 'Hệ thống âm thanh thông báo công cộng và sơ tán khẩn cấp cho tòa nhà, nhà máy.',
    categories: ['fire-alarm-pava-bms', 'video-conference-av'],
    benefits: ['Phân vùng loa theo khu vực', 'Ưu tiên thông báo khẩn cấp', 'Tích hợp báo cháy'],
    content: ['Hệ thống PA/VA phục vụ thông báo thường ngày và sơ tán khi có sự cố.'],
  },
  {
    slug: 'bms', title: 'Quản lý tòa nhà BMS', featured: false,
    summary: 'Giám sát và điều khiển tập trung các hệ thống kỹ thuật tòa nhà: điện, điều hòa, chiếu sáng, an ninh.',
    categories: ['fire-alarm-pava-bms', 'me-electrical-equipment'],
    benefits: ['Giám sát tập trung', 'Tối ưu năng lượng', 'Cảnh báo sự cố sớm'],
    content: ['BMS giúp vận hành tòa nhà hiệu quả hơn bằng cách giám sát và điều khiển tập trung các hệ thống kỹ thuật.'],
  },
  {
    slug: 'me', title: 'Cơ điện M&E', featured: true,
    summary: 'Hệ thống điện, tủ điện, chiếu sáng và thiết bị điện cho văn phòng, nhà xưởng, phòng máy.',
    categories: ['me-electrical-equipment', 'ups-power-backup'],
    benefits: ['Thiết kế phụ tải, cân pha', 'Thiết bị điện chính hãng', 'Thi công an toàn, nghiệm thu đầy đủ'],
    content: ['SatiGroup cung cấp thiết bị và thi công hệ thống cơ điện cho công trình văn phòng và công nghiệp.'],
  },
  {
    slug: 'office-interior', title: 'Nội thất văn phòng', featured: true,
    summary: 'Thiết kế, cung cấp và thi công nội thất văn phòng đồng bộ với hạ tầng công nghệ.',
    categories: ['office-interior-furniture'],
    benefits: ['Bố trí mặt bằng theo quy trình làm việc', 'Đồng bộ với hệ thống điện, mạng', 'Thi công trọn gói'],
    content: ['Không gian làm việc hiện đại kết hợp nội thất và hạ tầng công nghệ được thiết kế đồng bộ ngay từ đầu.'],
  },
  {
    slug: 'smart-office', title: 'Smart Office', featured: true,
    summary: 'Văn phòng thông minh: đặt phòng họp, điều khiển chiếu sáng, kiểm soát ra vào và hội nghị truyền hình.',
    categories: ['video-conference-av', 'access-control-time-attendance', 'computer-printer-office-equipment'],
    benefits: ['Trải nghiệm làm việc liền mạch', 'Quản lý tài nguyên văn phòng', 'Tích hợp các hệ thống sẵn có'],
    content: ['Smart Office kết nối các hệ thống trong văn phòng để tối ưu trải nghiệm làm việc và vận hành.'],
  },
  {
    slug: 'video-conference', title: 'Hội nghị truyền hình', featured: false,
    summary: 'Thiết bị phòng họp trực tuyến, âm thanh và hiển thị cho phòng họp mọi quy mô.',
    categories: ['video-conference-av'],
    benefits: ['Tương thích Teams, Zoom, Google Meet', 'Âm thanh, hình ảnh theo diện tích phòng', 'Lắp đặt, hướng dẫn sử dụng'],
    content: ['Giải pháp hội nghị truyền hình cho phòng họp nhỏ đến hội trường.'],
  },
]

/** 4 dự án đang có trên website cũ. Người dùng (20/12/2026) yêu cầu đưa lên dạng tham khảo, sửa được trong CMS. */
export const LEGACY_PROJECTS = [
  { slug: 'vnpt-data-center-ha-noi', title: 'VNPT Data Center', location: 'Hà Nội', clientName: 'VNPT', summary: 'Hạng mục trung tâm dữ liệu.', solutions: ['data-center'] },
  { slug: 'nang-cap-mang-nha-may-binh-duong', title: 'Nâng cấp mạng nhà máy', location: 'Bình Dương', summary: 'Nâng cấp hạ tầng mạng cho nhà máy.', solutions: ['ict-infrastructure', 'network-wifi'] },
  { slug: 'toa-nha-van-phong-tp-hcm', title: 'Tòa nhà văn phòng', location: 'TP. Hồ Chí Minh', summary: 'Hệ thống kỹ thuật cho tòa nhà văn phòng.', solutions: ['ict-infrastructure', 'cctv-security'] },
  { slug: 'khong-gian-lam-viec-hien-dai-ha-noi', title: 'Không gian làm việc hiện đại', location: 'Hà Nội', summary: 'Nội thất và hạ tầng văn phòng.', solutions: ['office-interior', 'smart-office'] },
]

export const STATS = [
  { value: '150+', label: 'Dự án' },
  { value: '300+', label: 'Chuyên gia & kỹ sư' },
  { value: '99.982%', label: 'Độ sẵn sàng Data Center' },
  { value: '1,250+', label: 'tCO₂e giảm mỗi năm' },
]

export const PROCESS = [
  { title: 'Khảo sát', description: 'Khảo sát hiện trạng, làm rõ nhu cầu và ràng buộc của công trình.' },
  { title: 'Thiết kế', description: 'Đề xuất giải pháp, bản vẽ, danh mục thiết bị (BOQ) và dự toán.' },
  { title: 'Cung cấp', description: 'Cung cấp thiết bị chính hãng, đầy đủ chứng từ nguồn gốc.' },
  { title: 'Thi công', description: 'Lắp đặt, cấu hình, đo kiểm theo tiêu chuẩn kỹ thuật.' },
  { title: 'Bàn giao & bảo trì', description: 'Nghiệm thu, đào tạo vận hành, hồ sơ hoàn công và hỗ trợ sau bán hàng.' },
]

export const COMMITMENTS = [
  { title: 'Môi trường', description: 'Ưu tiên thiết bị tiết kiệm năng lượng và thiết kế tối ưu điện năng cho hạ tầng.' },
  { title: 'Xã hội', description: 'An toàn lao động trong thi công, phát triển đội ngũ kỹ sư.' },
  { title: 'Quản trị', description: 'Minh bạch nguồn gốc thiết bị, hồ sơ kỹ thuật và quy trình bàn giao.' },
]

export const HOME_BRANDS = ['Cisco', 'Dell', 'Schneider Electric', 'Vertiv', 'APC', 'Fortinet']

export const PAGES: { slug: string; title: string; intro: string; content: SimpleBlock[] }[] = [
  {
    slug: 'gioi-thieu',
    title: 'Giới thiệu SatiGroup',
    intro: 'Công ty Cổ phần SatiGroup tích hợp hệ thống ICT, Data Center, ELV, M&E và nội thất văn phòng cho doanh nghiệp.',
    content: [
      { h2: 'Về chúng tôi' },
      'SatiGroup cung cấp giải pháp tích hợp hệ thống, thiết bị công nghệ chính hãng và thi công hạ tầng cho doanh nghiệp: từ hạ tầng mạng, phòng máy chủ, hệ thống an ninh đến cơ điện và nội thất văn phòng.',
      { h2: 'Thông điệp' },
      'Technology Today, Sustainable Tomorrow: công nghệ phục vụ vận hành hôm nay và phát triển bền vững lâu dài.',
      { h2: 'Lĩnh vực hoạt động' },
      { ul: ['Hạ tầng ICT và Data Center', 'Hệ thống điện nhẹ ELV: CCTV, kiểm soát ra vào, báo cháy, PA/VA, BMS', 'Cơ điện M&E', 'Nội thất văn phòng và Smart Office', 'Cung cấp thiết bị công nghệ, văn phòng'] },
      { h2: 'Thông tin doanh nghiệp' },
      { ul: ['Tên: Công ty Cổ phần SatiGroup', 'Mã số thuế: 0318406347', 'Địa chỉ: 270 Lý Thường Kiệt, Phường Diên Hồng, TP. Hồ Chí Minh'] },
    ],
  },
  {
    slug: 'nang-luc',
    title: 'Năng lực doanh nghiệp',
    intro: 'Năng lực tư vấn, cung cấp và thi công hệ thống công nghệ trọn gói.',
    content: [
      { h2: 'Năng lực cốt lõi' },
      { ul: ['Tư vấn, khảo sát và thiết kế giải pháp', 'Lập BOQ, dự toán và đề xuất thiết bị', 'Cung cấp thiết bị chính hãng từ nhiều thương hiệu', 'Thi công, lắp đặt, cấu hình và đo kiểm', 'Bảo trì, hỗ trợ kỹ thuật sau bàn giao'] },
      { h2: 'Quy trình' },
      'Khảo sát → Thiết kế → Cung cấp → Thi công → Bàn giao và bảo trì.',
      { h2: 'Hồ sơ năng lực' },
      'Vui lòng liên hệ SatiGroup để nhận hồ sơ năng lực, chứng nhận và danh sách dự án chi tiết.',
    ],
  },
  {
    slug: 'chinh-sach-bao-mat',
    title: 'Chính sách bảo mật',
    intro: 'Cách SatiGroup thu thập, sử dụng và bảo vệ dữ liệu cá nhân của bạn khi sử dụng website.',
    content: [
      { h2: '1. Dữ liệu chúng tôi thu thập' },
      'Khi bạn gửi form liên hệ, yêu cầu báo giá hoặc BOQ, chúng tôi thu thập: họ tên, số điện thoại, email, tên công ty, nội dung yêu cầu và file bạn đính kèm. Hệ thống cũng ghi nhận địa chỉ IP và thời điểm gửi để chống spam.',
      { h2: '2. Mục đích sử dụng' },
      { ul: ['Liên hệ tư vấn, báo giá theo yêu cầu của bạn', 'Chăm sóc khách hàng và hỗ trợ sau bán hàng', 'Thống kê nội bộ để cải thiện dịch vụ'] },
      { h2: '3. Chia sẻ dữ liệu' },
      'SatiGroup không bán dữ liệu cá nhân. Dữ liệu chỉ được chia sẻ cho nhân sự liên quan trong công ty, hoặc khi pháp luật yêu cầu.',
      { h2: '4. Lưu trữ và bảo vệ' },
      'Dữ liệu được lưu trên máy chủ có kiểm soát truy cập theo vai trò, sao lưu định kỳ và truyền qua kết nối mã hóa HTTPS.',
      { h2: '5. Quyền của bạn' },
      'Theo Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân, bạn có quyền yêu cầu xem, chỉnh sửa hoặc xóa dữ liệu của mình bằng cách liên hệ admin@satigroup.vn.',
      { h2: '6. Liên hệ' },
      'Công ty Cổ phần SatiGroup, 270 Lý Thường Kiệt, Phường Diên Hồng, TP. Hồ Chí Minh. Email: admin@satigroup.vn. Hotline: 0901.800.118.',
    ],
  },
  {
    slug: 'dieu-khoan-su-dung',
    title: 'Điều khoản sử dụng',
    intro: 'Điều khoản áp dụng khi bạn truy cập và sử dụng website satigroup.vn.',
    content: [
      { h2: '1. Thông tin trên website' },
      'Thông số kỹ thuật được tổng hợp từ tài liệu chính thức của hãng và có thể thay đổi theo nhà sản xuất. Vui lòng liên hệ SatiGroup để xác nhận cấu hình trước khi đặt hàng.',
      { h2: '2. Giá và báo giá' },
      'Giá công khai (nếu có) mang tính tham khảo tại thời điểm hiển thị. Giá chính thức được xác nhận trong báo giá gửi cho khách hàng.',
      { h2: '3. Thương hiệu' },
      'Tên và logo thương hiệu thuộc sở hữu của các nhà sản xuất tương ứng. Việc hiển thị không đồng nghĩa với quan hệ đối tác, trừ khi được ghi rõ "Đối tác ủy quyền".',
      { h2: '4. Sở hữu trí tuệ' },
      'Nội dung do SatiGroup biên soạn không được sao chép cho mục đích thương mại khi chưa có sự đồng ý bằng văn bản.',
      { h2: '5. Liên hệ' },
      'Mọi thắc mắc vui lòng gửi về admin@satigroup.vn.',
    ],
  },
]
