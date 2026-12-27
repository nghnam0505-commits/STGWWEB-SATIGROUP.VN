/** Dữ liệu khởi tạo catalog (docs/phase-1/04-database-erd-cms.md mục 4) */

type SpecSeed = {
  key: string
  label: string
  dataType: 'text' | 'number' | 'boolean' | 'enum' | 'multi_enum' | 'range'
  unit?: string
  options?: string[]
  group?: string
  filterable?: boolean
  showInCard?: boolean
}

export const SPEC_DEFINITIONS: SpecSeed[] = [
  // Switch / mạng
  { key: 'number_of_ports', label: 'Số cổng', dataType: 'number', group: 'Cổng kết nối', filterable: true, showInCard: true },
  { key: 'port_speed', label: 'Tốc độ cổng', dataType: 'multi_enum', options: ['100M', '1G', '2.5G', '10G', '25G', '40G', '100G'], group: 'Cổng kết nối', filterable: true },
  { key: 'poe_standard', label: 'Chuẩn PoE', dataType: 'multi_enum', options: ['802.3af', '802.3at', '802.3bt'], group: 'Nguồn', filterable: true },
  { key: 'poe_budget_w', label: 'Công suất PoE', dataType: 'number', unit: 'W', group: 'Nguồn', filterable: true, showInCard: true },
  { key: 'uplink', label: 'Cổng uplink', dataType: 'text', group: 'Cổng kết nối' },
  { key: 'layer', label: 'Layer', dataType: 'enum', options: ['L2', 'L2+', 'L3'], group: 'Tính năng', filterable: true },
  { key: 'management', label: 'Quản lý', dataType: 'enum', options: ['Unmanaged', 'Smart', 'Managed', 'Cloud'], group: 'Tính năng', filterable: true },
  { key: 'switching_capacity_gbps', label: 'Băng thông chuyển mạch', dataType: 'number', unit: 'Gbps', group: 'Hiệu năng' },
  { key: 'wifi_standard', label: 'Chuẩn Wi-Fi', dataType: 'enum', options: ['Wi-Fi 5', 'Wi-Fi 6', 'Wi-Fi 6E', 'Wi-Fi 7'], group: 'Không dây', filterable: true },
  { key: 'concurrent_users', label: 'Số người dùng đồng thời', dataType: 'number', group: 'Hiệu năng' },
  { key: 'firewall_throughput_gbps', label: 'Thông lượng firewall', dataType: 'number', unit: 'Gbps', group: 'Hiệu năng' },
  // Server / storage
  { key: 'cpu', label: 'CPU', dataType: 'text', group: 'Xử lý', showInCard: true },
  { key: 'cpu_sockets', label: 'Số socket CPU', dataType: 'number', group: 'Xử lý', filterable: true },
  { key: 'memory', label: 'Bộ nhớ', dataType: 'text', group: 'Bộ nhớ' },
  { key: 'max_memory_gb', label: 'RAM tối đa', dataType: 'number', unit: 'GB', group: 'Bộ nhớ' },
  { key: 'storage_bays', label: 'Khay ổ cứng', dataType: 'text', group: 'Lưu trữ' },
  { key: 'raid_controller', label: 'RAID controller', dataType: 'text', group: 'Lưu trữ' },
  { key: 'network_interface', label: 'Giao tiếp mạng', dataType: 'text', group: 'Kết nối' },
  { key: 'power_supply', label: 'Nguồn', dataType: 'text', group: 'Nguồn' },
  { key: 'form_factor', label: 'Kiểu dáng', dataType: 'enum', options: ['Tower', '1U', '2U', '4U', 'Rack/Tower', 'Desktop'], group: 'Vật lý', filterable: true, showInCard: true },
  { key: 'drive_bays', label: 'Số khay ổ', dataType: 'number', group: 'Lưu trữ', filterable: true },
  // Rack / PDU
  { key: 'rack_units', label: 'Chiều cao', dataType: 'number', unit: 'U', group: 'Vật lý', filterable: true, showInCard: true },
  { key: 'dimensions_mm', label: 'Kích thước', dataType: 'text', unit: 'mm', group: 'Vật lý' },
  { key: 'max_load_kg', label: 'Tải trọng tối đa', dataType: 'number', unit: 'kg', group: 'Vật lý' },
  { key: 'pdu_type', label: 'Loại PDU', dataType: 'enum', options: ['Basic', 'Metered', 'Switched', 'Monitored'], group: 'Nguồn', filterable: true },
  { key: 'rack_equipment_type', label: 'Loại thiết bị', dataType: 'enum', options: ['Tủ rack treo tường', 'Tủ rack đứng', 'Tủ rack ngoài trời', 'Thanh nguồn PDU', 'Phụ kiện tủ rack'], group: 'Tổng quan', filterable: true, showInCard: true },
  { key: 'rack_width_mm', label: 'Chiều rộng tủ', dataType: 'number', unit: 'mm', group: 'Vật lý', filterable: true },
  { key: 'rack_depth_mm', label: 'Chiều sâu tủ', dataType: 'number', unit: 'mm', group: 'Vật lý', filterable: true, showInCard: true },
  { key: 'rack_door', label: 'Kiểu cửa', dataType: 'enum', options: ['Cửa lưới', 'Cửa lưới, cánh đôi trước', 'Cửa mica', 'Cửa kính', 'Cửa kín'], group: 'Vật lý', filterable: true },
  { key: 'weight_kg', label: 'Trọng lượng', dataType: 'number', unit: 'kg', group: 'Vật lý' },
  { key: 'pdu_outlets', label: 'Số ổ cắm', dataType: 'number', unit: 'ổ', group: 'Nguồn', filterable: true, showInCard: true },
  { key: 'pdu_outlet_type', label: 'Chuẩn ổ cắm', dataType: 'multi_enum', options: ['Đa năng', 'C13', 'C19'], group: 'Nguồn', filterable: true },
  // UPS
  { key: 'capacity_va', label: 'Công suất (VA)', dataType: 'number', unit: 'VA', group: 'Công suất', filterable: true, showInCard: true },
  { key: 'capacity_w', label: 'Công suất (W)', dataType: 'number', unit: 'W', group: 'Công suất', filterable: true },
  { key: 'input_voltage', label: 'Điện áp vào', dataType: 'text', group: 'Điện' },
  { key: 'output_voltage', label: 'Điện áp ra', dataType: 'text', group: 'Điện' },
  { key: 'runtime', label: 'Thời gian lưu điện', dataType: 'text', group: 'Pin' },
  { key: 'topology', label: 'Công nghệ', dataType: 'enum', options: ['Offline', 'Line-interactive', 'Online double-conversion'], group: 'Công nghệ', filterable: true, showInCard: true },
  { key: 'battery_type', label: 'Loại ắc quy', dataType: 'text', group: 'Pin' },
  // CCTV
  { key: 'resolution_mp', label: 'Độ phân giải', dataType: 'number', unit: 'MP', group: 'Hình ảnh', filterable: true, showInCard: true },
  { key: 'lens', label: 'Ống kính', dataType: 'text', group: 'Hình ảnh' },
  { key: 'ir_distance_m', label: 'Tầm hồng ngoại', dataType: 'number', unit: 'm', group: 'Hình ảnh', filterable: true },
  { key: 'wdr', label: 'WDR', dataType: 'text', group: 'Hình ảnh' },
  { key: 'compression', label: 'Chuẩn nén', dataType: 'multi_enum', options: ['H.264', 'H.265', 'H.265+', 'Smart H.265+'], group: 'Hình ảnh' },
  { key: 'protection_rating', label: 'Chuẩn bảo vệ', dataType: 'multi_enum', options: ['IP66', 'IP67', 'IK10'], group: 'Vật lý', filterable: true },
  { key: 'audio', label: 'Âm thanh', dataType: 'boolean', group: 'Tính năng', filterable: true },
  { key: 'storage', label: 'Lưu trữ', dataType: 'text', group: 'Lưu trữ' },
  { key: 'camera_form', label: 'Kiểu camera', dataType: 'enum', options: ['Bullet', 'Dome', 'Turret', 'PTZ', 'Fisheye'], group: 'Vật lý', filterable: true, showInCard: true },
  { key: 'channels', label: 'Số kênh', dataType: 'number', group: 'Ghi hình', filterable: true, showInCard: true },
  // Access control
  { key: 'authentication_methods', label: 'Phương thức xác thực', dataType: 'multi_enum', options: ['Thẻ', 'Vân tay', 'Khuôn mặt', 'PIN', 'QR', 'Mobile'], group: 'Xác thực', filterable: true, showInCard: true },
  { key: 'reader_type', label: 'Loại đầu đọc', dataType: 'text', group: 'Xác thực' },
  { key: 'interface', label: 'Giao tiếp', dataType: 'multi_enum', options: ['Wiegand', 'OSDP', 'RS-485', 'TCP/IP'], group: 'Kết nối', filterable: true },
  { key: 'number_of_doors', label: 'Số cửa', dataType: 'number', group: 'Kiểm soát', filterable: true },
  { key: 'user_capacity', label: 'Dung lượng người dùng', dataType: 'number', group: 'Kiểm soát' },
  { key: 'communication_protocol', label: 'Giao thức truyền thông', dataType: 'text', group: 'Kết nối' },
  // Fire alarm / PA / BMS
  { key: 'system_type', label: 'Loại hệ thống', dataType: 'enum', options: ['Thường (conventional)', 'Địa chỉ (addressable)', 'Hút khói (aspirating)'], group: 'Hệ thống', filterable: true },
  { key: 'loops', label: 'Số loop', dataType: 'number', group: 'Hệ thống' },
  { key: 'zones', label: 'Số vùng', dataType: 'number', group: 'Hệ thống' },
  { key: 'power_output_w', label: 'Công suất ra', dataType: 'number', unit: 'W', group: 'Âm thanh' },
  { key: 'certification', label: 'Chứng nhận', dataType: 'multi_enum', options: ['EN54', 'UL', 'FM', 'VdS'], group: 'Chứng nhận', filterable: true },
  // AV
  { key: 'camera_resolution', label: 'Độ phân giải camera', dataType: 'text', group: 'Hình ảnh', showInCard: true },
  { key: 'field_of_view_deg', label: 'Góc nhìn', dataType: 'number', unit: '°', group: 'Hình ảnh' },
  { key: 'zoom', label: 'Zoom', dataType: 'text', group: 'Hình ảnh' },
  { key: 'microphone_pickup_m', label: 'Tầm thu micro', dataType: 'number', unit: 'm', group: 'Âm thanh' },
  { key: 'connectivity', label: 'Kết nối', dataType: 'multi_enum', options: ['USB', 'HDMI', 'Wi-Fi', 'Bluetooth', 'LAN'], group: 'Kết nối', filterable: true },
  { key: 'av_device_type', label: 'Loại thiết bị', dataType: 'enum', options: ['Video bar', 'Camera hội nghị', 'Webcam', 'Bộ phòng họp', 'Màn hình tương tác', 'Màn hình hội nghị', 'Bảng điều khiển', 'Màn hình đặt lịch phòng', 'Micro hội nghị', 'Loa hội nghị', 'Loa kèm micro', 'Điện thoại hội nghị', 'Điện thoại video', 'Tai nghe', 'Trình chiếu', 'Phụ kiện phòng họp'], group: 'Tổng quan', filterable: true, showInCard: true },
  { key: 'speaker_power_w', label: 'Công suất loa', dataType: 'number', unit: 'W', group: 'Âm thanh' },
  { key: 'wireless_range_m', label: 'Tầm kết nối không dây', dataType: 'number', unit: 'm', group: 'Kết nối' },
  { key: 'talk_time_hours', label: 'Thời gian đàm thoại', dataType: 'number', unit: 'giờ', group: 'Nguồn' },
  { key: 'platform_certification', label: 'Chứng nhận nền tảng', dataType: 'multi_enum', options: ['Microsoft Teams', 'Zoom', 'Google Meet'], group: 'Tương thích', filterable: true },
  // M&E
  { key: 'rated_current_a', label: 'Dòng định mức', dataType: 'number', unit: 'A', group: 'Điện', filterable: true, showInCard: true },
  { key: 'voltage', label: 'Điện áp', dataType: 'text', group: 'Điện' },
  { key: 'number_of_poles', label: 'Số cực', dataType: 'enum', options: ['1P', '1P+N', '2P', '3P', '4P'], group: 'Điện', filterable: true },
  { key: 'breaking_capacity_ka', label: 'Dòng cắt', dataType: 'number', unit: 'kA', group: 'Điện', filterable: true },
  { key: 'protection_curve', label: 'Đặc tính bảo vệ', dataType: 'enum', options: ['B', 'C', 'D'], group: 'Bảo vệ', filterable: true },
  { key: 'mounting_type', label: 'Kiểu lắp', dataType: 'enum', options: ['DIN rail', 'Cố định', 'Plug-in', 'Kéo ra (withdrawable)'], group: 'Lắp đặt', filterable: true },
  // Cáp
  { key: 'cable_category', label: 'Chủng loại cáp', dataType: 'enum', options: ['Cat5e', 'Cat6', 'Cat6A', 'OS2', 'OM3', 'OM4'], group: 'Cáp', filterable: true, showInCard: true },
  { key: 'shielding', label: 'Chống nhiễu', dataType: 'enum', options: ['U/UTP', 'F/UTP', 'U/FTP', 'S/FTP'], group: 'Cáp', filterable: true },
  { key: 'jacket', label: 'Vỏ cáp', dataType: 'enum', options: ['PVC', 'LSZH'], group: 'Cáp', filterable: true },
  { key: 'length_m', label: 'Chiều dài', dataType: 'number', unit: 'm', group: 'Cáp' },
  { key: 'connector', label: 'Đầu nối', dataType: 'text', group: 'Cáp' },
  // Nội thất
  { key: 'material', label: 'Chất liệu', dataType: 'text', group: 'Vật liệu' },
  { key: 'color', label: 'Màu sắc', dataType: 'text', group: 'Vật liệu', filterable: true },
  { key: 'adjustable', label: 'Điều chỉnh được', dataType: 'boolean', group: 'Tính năng', filterable: true },
  { key: 'furniture_type', label: 'Loại nội thất', dataType: 'enum', options: ['Bàn họp', 'Bàn giám đốc', 'Bàn làm việc', 'Cụm bàn làm việc', 'Tủ giám đốc', 'Tủ hồ sơ', 'Tủ di động', 'Ghế làm việc', 'Ghế lãnh đạo', 'Ghế chân quỳ'], group: 'Tổng quan', filterable: true, showInCard: true },
  { key: 'seat_count', label: 'Số chỗ ngồi', dataType: 'number', unit: 'chỗ', group: 'Tổng quan', filterable: true, showInCard: true },
  { key: 'furniture_length_mm', label: 'Chiều dài', dataType: 'number', unit: 'mm', group: 'Kích thước', filterable: true, showInCard: true },
  { key: 'furniture_width_mm', label: 'Chiều rộng (sâu)', dataType: 'number', unit: 'mm', group: 'Kích thước' },
  { key: 'furniture_height_mm', label: 'Chiều cao sản phẩm', dataType: 'number', unit: 'mm', group: 'Kích thước' },
  { key: 'frame_material', label: 'Khung, chân', dataType: 'text', group: 'Vật liệu' },
  { key: 'custom_size', label: 'Đặt kích thước riêng', dataType: 'boolean', group: 'Tính năng' },
  // Máy tính / máy in
  { key: 'display', label: 'Màn hình', dataType: 'text', group: 'Hiển thị' },
  { key: 'print_technology', label: 'Công nghệ in', dataType: 'enum', options: ['Laser', 'Phun mực (ink tank)', 'In nhiệt'], group: 'In', filterable: true, showInCard: true },
  { key: 'print_speed_ppm', label: 'Tốc độ in', dataType: 'number', unit: 'trang/phút', group: 'In' },
  { key: 'office_device_type', label: 'Loại thiết bị', dataType: 'enum', options: ['PC để bàn', 'PC All-in-One', 'Máy trạm (workstation)', 'Laptop', 'Màn hình', 'Máy in', 'Máy scan', 'Máy chiếu', 'Máy hủy tài liệu', 'Máy đếm tiền'], group: 'Tổng quan', filterable: true, showInCard: true },
  { key: 'cpu_family', label: 'Dòng CPU', dataType: 'enum', options: ['Intel Core i3', 'Intel Core i5', 'Intel Core i7', 'Intel Core i9', 'Intel Core 3', 'Intel Core 5', 'Intel Core 7', 'Intel Core Ultra 3', 'Intel Core Ultra 5', 'Intel Core Ultra 7', 'Intel Core Ultra 9', 'AMD Ryzen 3', 'AMD Ryzen 5', 'AMD Ryzen 7', 'AMD Ryzen AI 5', 'AMD Ryzen AI 7'], group: 'Xử lý', filterable: true },
  { key: 'ssd_capacity_gb', label: 'Dung lượng SSD', dataType: 'number', unit: 'GB', group: 'Lưu trữ', filterable: true, showInCard: true },
  { key: 'gpu', label: 'Card đồ họa', dataType: 'text', group: 'Xử lý' },
  { key: 'screen_size_inch', label: 'Kích thước màn hình', dataType: 'number', unit: 'inch', group: 'Hiển thị', filterable: true, showInCard: true },
  { key: 'refresh_rate_hz', label: 'Tần số quét', dataType: 'number', unit: 'Hz', group: 'Hiển thị' },
  { key: 'operating_system', label: 'Hệ điều hành', dataType: 'text', group: 'Phần mềm' },
  { key: 'io_ports', label: 'Cổng giao tiếp', dataType: 'text', group: 'Kết nối' },
  { key: 'battery', label: 'Pin', dataType: 'text', group: 'Nguồn' },
  { key: 'print_functions', label: 'Chức năng', dataType: 'multi_enum', options: ['In', 'Scan', 'Copy', 'Fax'], group: 'In', filterable: true },
  { key: 'print_color', label: 'Màu in', dataType: 'enum', options: ['Đen trắng', 'Màu'], group: 'In', filterable: true, showInCard: true },
  { key: 'auto_duplex', label: 'Tự động hai mặt', dataType: 'boolean', group: 'In', filterable: true },
  { key: 'max_paper_size', label: 'Khổ giấy tối đa', dataType: 'enum', options: ['A4', 'A3'], group: 'Giấy', filterable: true },
  { key: 'scan_speed_ppm', label: 'Tốc độ scan', dataType: 'number', unit: 'trang/phút', group: 'Scan', showInCard: true },
  { key: 'brightness_lumens', label: 'Độ sáng', dataType: 'number', unit: 'lumen', group: 'Hiển thị', showInCard: true },
  { key: 'shred_sheets', label: 'Số tờ hủy mỗi lần', dataType: 'number', unit: 'tờ', group: 'Hủy giấy', showInCard: true },
  { key: 'waste_bin_l', label: 'Dung tích thùng chứa', dataType: 'number', unit: 'lít', group: 'Hủy giấy' },
  // Ổ cứng / RAM
  { key: 'storage_type', label: 'Loại thiết bị', dataType: 'enum', options: ['HDD', 'SSD', 'RAM'], group: 'Tổng quan', filterable: true, showInCard: true },
  { key: 'drive_series', label: 'Dòng sản phẩm', dataType: 'text', group: 'Tổng quan' },
  { key: 'drive_capacity_tb', label: 'Dung lượng ổ', dataType: 'number', unit: 'TB', group: 'Dung lượng', filterable: true, showInCard: true },
  { key: 'ram_capacity_gb', label: 'Dung lượng RAM', dataType: 'number', unit: 'GB', group: 'Dung lượng', filterable: true, showInCard: true },
  { key: 'storage_usage', label: 'Dùng cho', dataType: 'multi_enum', options: ['Server', 'Đầu ghi hình', 'NAS'], group: 'Tổng quan', filterable: true },
  { key: 'drive_interface', label: 'Chuẩn kết nối ổ', dataType: 'enum', options: ['SATA 6Gb/s', 'SAS 12Gb/s', 'NVMe PCIe 3.0', 'NVMe PCIe 4.0'], group: 'Kết nối', filterable: true },
  { key: 'drive_form', label: 'Kích thước ổ', dataType: 'enum', options: ['3.5 inch', '2.5 inch', 'M.2 2280'], group: 'Kết nối', filterable: true },
  { key: 'rotation_rpm', label: 'Tốc độ quay', dataType: 'number', unit: 'vòng/phút', group: 'Hiệu năng' },
  { key: 'cache_mb', label: 'Bộ nhớ đệm', dataType: 'number', unit: 'MB', group: 'Hiệu năng' },
  { key: 'read_speed_mbps', label: 'Tốc độ đọc tối đa', dataType: 'number', unit: 'MB/s', group: 'Hiệu năng' },
  { key: 'write_speed_mbps', label: 'Tốc độ ghi tối đa', dataType: 'number', unit: 'MB/s', group: 'Hiệu năng' },
  { key: 'workload_tb_year', label: 'Tải làm việc', dataType: 'number', unit: 'TB/năm', group: 'Độ bền' },
  { key: 'mtbf_hours', label: 'MTBF', dataType: 'number', unit: 'giờ', group: 'Độ bền' },
  { key: 'endurance_tbw', label: 'Độ bền ghi (TBW)', dataType: 'number', unit: 'TB', group: 'Độ bền' },
  { key: 'recording_technology', label: 'Công nghệ ghi', dataType: 'enum', options: ['CMR', 'SMR'], group: 'Hiệu năng', filterable: true },
  { key: 'camera_support', label: 'Số camera hỗ trợ', dataType: 'number', group: 'Tính năng' },
  { key: 'nand_type', label: 'Loại NAND', dataType: 'text', group: 'Tính năng' },
  { key: 'memory_type', label: 'Loại RAM', dataType: 'enum', options: ['DDR4 ECC RDIMM', 'DDR5 ECC RDIMM', 'DDR4 ECC UDIMM', 'DDR5 ECC UDIMM', 'DDR4 ECC SODIMM', 'DDR4 non-ECC SODIMM'], group: 'Bộ nhớ', filterable: true },
  { key: 'memory_speed_mts', label: 'Tốc độ RAM', dataType: 'number', unit: 'MT/s', group: 'Bộ nhớ', filterable: true },
  { key: 'memory_rank', label: 'Cấu hình rank', dataType: 'text', group: 'Bộ nhớ' },
  { key: 'compatible_models', label: 'Model tương thích', dataType: 'text', group: 'Tương thích' },
  { key: 'manufacturer_warranty', label: 'Bảo hành theo hãng', dataType: 'text', group: 'Bảo hành' },
]

export type CategorySeed = { code: string; slug: string; name: string; description: string; specs: string[] }

export const CATEGORIES: CategorySeed[] = [
  {
    code: 'NET', slug: 'network-wifi', name: 'Network & Wi-Fi',
    description: 'Switch, Wi-Fi access point, router và firewall cho văn phòng, nhà máy, tòa nhà.',
    specs: ['number_of_ports', 'port_speed', 'poe_standard', 'poe_budget_w', 'uplink', 'layer', 'management', 'switching_capacity_gbps', 'wifi_standard', 'concurrent_users', 'firewall_throughput_gbps'],
  },
  {
    code: 'SRV', slug: 'server-storage', name: 'Server & Storage',
    description: 'Máy chủ rack, tower và thiết bị lưu trữ NAS cho doanh nghiệp.',
    specs: ['cpu', 'cpu_sockets', 'memory', 'max_memory_gb', 'storage_bays', 'drive_bays', 'raid_controller', 'network_interface', 'power_supply', 'form_factor'],
  },
  {
    code: 'STO', slug: 'thiet-bi-luu-tru-hdd-ssd-ram', name: 'Thiết bị lưu trữ: HDD, SSD & RAM',
    description: 'Ổ cứng HDD, SSD và RAM cho máy chủ, đầu ghi hình camera và NAS Synology, dung lượng ổ từ 1TB đến 16TB.',
    specs: ['storage_type', 'drive_capacity_tb', 'ram_capacity_gb', 'storage_usage', 'drive_series', 'drive_interface', 'drive_form', 'rotation_rpm', 'cache_mb', 'read_speed_mbps', 'write_speed_mbps', 'workload_tb_year', 'mtbf_hours', 'endurance_tbw', 'recording_technology', 'camera_support', 'nand_type', 'memory_type', 'memory_speed_mts', 'memory_rank', 'voltage', 'compatible_models', 'manufacturer_warranty'],
  },
  {
    code: 'DCR', slug: 'data-center-rack-pdu', name: 'Data Center, Rack & PDU',
    description: 'Tủ rack, cabinet, PDU và phụ kiện hạ tầng phòng máy chủ.',
    specs: ['rack_equipment_type', 'rack_units', 'rack_width_mm', 'rack_depth_mm', 'rack_door', 'color', 'dimensions_mm', 'weight_kg', 'max_load_kg', 'material', 'pdu_type', 'pdu_outlets', 'pdu_outlet_type', 'rated_current_a', 'capacity_va', 'input_voltage'],
  },
  {
    code: 'UPS', slug: 'ups-power-backup', name: 'UPS & Power Backup',
    description: 'Bộ lưu điện UPS và giải pháp nguồn dự phòng.',
    specs: ['capacity_va', 'capacity_w', 'input_voltage', 'output_voltage', 'runtime', 'topology', 'battery_type', 'form_factor'],
  },
  {
    code: 'CAM', slug: 'cctv-video-surveillance', name: 'CCTV & Video Surveillance',
    description: 'Camera IP, camera PTZ và đầu ghi hình NVR.',
    specs: ['camera_form', 'resolution_mp', 'lens', 'ir_distance_m', 'wdr', 'compression', 'protection_rating', 'audio', 'storage', 'channels'],
  },
  {
    code: 'ACS', slug: 'access-control-time-attendance', name: 'Access Control & Time Attendance',
    description: 'Kiểm soát ra vào, chấm công, đầu đọc thẻ và phần mềm quản lý.',
    specs: ['authentication_methods', 'reader_type', 'interface', 'number_of_doors', 'user_capacity', 'communication_protocol'],
  },
  {
    code: 'FIR', slug: 'fire-alarm-pava-bms', name: 'Fire Alarm, PA/VA & BMS',
    description: 'Báo cháy, âm thanh công cộng/thông báo sơ tán và quản lý tòa nhà.',
    specs: ['system_type', 'loops', 'zones', 'power_output_w', 'certification'],
  },
  {
    code: 'AVC', slug: 'video-conference-av', name: 'Video Conference & AV',
    description: 'Thiết bị hội nghị truyền hình, camera, micro và màn hình tương tác.',
    specs: ['av_device_type', 'camera_resolution', 'field_of_view_deg', 'zoom', 'microphone_pickup_m', 'speaker_power_w', 'screen_size_inch', 'display', 'connectivity', 'platform_certification', 'operating_system', 'cpu', 'memory', 'storage', 'network_interface', 'io_ports', 'battery', 'talk_time_hours', 'wireless_range_m', 'power_supply', 'dimensions_mm', 'weight_kg'],
  },
  {
    code: 'MNE', slug: 'me-electrical-equipment', name: 'M&E & Electrical Equipment',
    description: 'Thiết bị đóng cắt, bảo vệ, biến tần và điều khiển cho hệ thống điện.',
    specs: ['rated_current_a', 'voltage', 'number_of_poles', 'breaking_capacity_ka', 'protection_curve', 'mounting_type'],
  },
  {
    code: 'CAB', slug: 'network-cable-fiber-accessories', name: 'Network Cable, Fiber & Accessories',
    description: 'Cáp đồng, cáp quang, patch panel, module và phụ kiện đấu nối.',
    specs: ['cable_category', 'shielding', 'jacket', 'length_m', 'connector', 'number_of_ports'],
  },
  {
    code: 'INT', slug: 'office-interior-furniture', name: 'Office Interior & Furniture',
    description: 'Bàn, ghế, tủ và nội thất văn phòng.',
    specs: ['furniture_type', 'seat_count', 'furniture_length_mm', 'furniture_width_mm', 'furniture_height_mm', 'dimensions_mm', 'material', 'frame_material', 'color', 'custom_size', 'adjustable', 'max_load_kg', 'manufacturer_warranty'],
  },
  {
    code: 'OFF', slug: 'computer-printer-office-equipment', name: 'Computer, Printer & Office Equipment',
    description: 'Máy tính, laptop, màn hình, máy in và thiết bị văn phòng.',
    specs: ['office_device_type', 'cpu_family', 'cpu', 'ram_capacity_gb', 'memory', 'ssd_capacity_gb', 'storage', 'gpu', 'screen_size_inch', 'display', 'refresh_rate_hz', 'operating_system', 'form_factor', 'print_technology', 'print_color', 'print_functions', 'print_speed_ppm', 'auto_duplex', 'max_paper_size', 'scan_speed_ppm', 'brightness_lumens', 'shred_sheets', 'waste_bin_l', 'connectivity', 'io_ports', 'network_interface', 'battery', 'power_supply', 'dimensions_mm', 'weight_kg'],
  },
]
