// Lightweight i18n — no external libraries
export type Lang = 'VI' | 'EN';

const dict: Record<Lang, Record<string, string>> = {
    VI: {
        // Common
        'common.apply': 'Áp dụng',
        'common.save': 'Lưu',
        'common.cancel': 'Hủy',
        'common.edit': 'Chỉnh sửa',
        'common.search': 'Tìm kiếm',
        'common.all': 'Tất cả',
        'common.empty': 'Không có dữ liệu.',
        'common.language': 'Ngôn ngữ',
        'common.back': 'Quay lại',
        'common.delete': 'Xóa',
        'common.confirm': 'Xác nhận',
        'common.close': 'Đóng',
        'common.loading': 'Đang tải...',
        'common.month': 'Tháng',

        // Login
        'login.welcome': 'Chào mừng trở lại',
        'login.subtitle': 'Đăng nhập vào tài khoản',
        'login.email': 'Email',
        'login.password': 'Mật khẩu',
        'login.signIn': 'Đăng nhập',
        'login.demoCredentials': 'Tài khoản Demo',
        'login.emailPlaceholder': 'email@company.com',
        'login.noAccount': 'Không tìm thấy tài khoản với email này',
        'login.wrongPassword': 'Mật khẩu không đúng',
        'login.enterEmail': 'Vui lòng nhập email',
        'login.enterPassword': 'Vui lòng nhập mật khẩu',

        // Navigation
        'nav.home': 'Trang chủ',
        'nav.today': 'Hôm nay',
        'nav.customers': 'Khách hàng',
        'nav.plan': 'Kế hoạch',
        'nav.more': 'Thêm',
        'nav.search': 'Tìm kiếm',

        // More menu
        'more.profile': 'Hồ sơ',
        'more.settings': 'Cài đặt',
        'more.trip': 'Chuyến đi',
        'more.form': 'Phiếu Đăng Ký',
        'more.attendance': 'Bảng Chấm Công chi tiết',
        'more.request': 'Yêu cầu',
        'more.logout': 'Đăng xuất',
        'more.approvals': 'Phê duyệt (Approvals)',
        'more.monitor': 'Giám sát (Monitor)',

        // Request status
        'status.pending': 'Chờ xử lý',
        'status.processing': 'Đang xử lý',
        'status.done': 'Hoàn thành',
        'status.approved': 'Đã duyệt',
        'status.rejected': 'Từ chối',
        'status.draft': 'Nháp',
        'status.submitted': 'Đã gửi',

        // Plan
        'plan.approved': 'Đã Duyệt',
        'plan.pending': 'Chưa Duyệt',
        'plan.weeklyPlan': 'Kế hoạch tuần',
        'plan.createPlan': 'Tạo kế hoạch',

        // Filters
        'filter.from': 'Từ',
        'filter.to': 'Đến',
        'filter.province': 'Tỉnh',
        'filter.sale': 'Nhân viên',
        'filter.filter': 'Bộ lọc',
        'filter.thisMonth': 'Tháng này',
        'filter.last30Days': '30 ngày trước',
        'filter.thisWeek': 'Tuần này',

        // Charts / Dashboard
        'chart.revByDay': 'Doanh thu theo ngày',
        'chart.revBySale': 'Doanh thu theo nhân viên',
        'chart.revByProvince': 'Doanh thu theo tỉnh',
        'chart.tierBreakdown': 'Phân hạng Khách hàng',
        'chart.revenue': 'Doanh thu',
        'chart.achieved': 'Đạt được',
        'chart.target': 'Mục tiêu',

        // Dashboard metrics
        'dashboard.totalCustomers': 'Tổng khách hàng',
        'dashboard.careTasks': 'Nhiệm vụ chăm sóc',
        'dashboard.overdueTasks': 'Quá hạn',
        'dashboard.visitedThisMonth': 'Đã viếng tháng này',
        'dashboard.notifications': 'Thông báo',

        // Settings
        'settings.title': 'Cài đặt',
        'settings.language': 'Ngôn ngữ',
        'settings.darkMode': 'Chế độ tối',
        'settings.notifications': 'Thông báo',
        'settings.autoSync': 'Đồng bộ tự động',
        'settings.fontSize': 'Cỡ chữ',
        'settings.account': 'Tài khoản',
        'settings.general': 'Chung',
        'settings.appearance': 'Giao diện',

        // Profile dropdown
        'profile.phone': 'SĐT',
        'profile.email': 'Email',
        'profile.startDate': 'Ngày vào làm',
        'profile.department': 'Phòng ban',
        'profile.market': 'Thị trường',

        // Customer
        'customer.addNew': 'Thêm khách hàng',
        'customer.details': 'Chi tiết khách hàng',
        'customer.debt': 'Công nợ',
        'customer.revenue': 'Doanh thu quý',

        // Search
        'search.comingSoon': 'Chức năng tìm kiếm sắp ra mắt...',

        // Today / Route
        'today.title': 'Lộ trình hôm nay',
        'today.all': 'Tất cả',
        'today.visited': 'Đã viếng thăm',
        'today.pending': 'Chưa viếng thăm',
        'today.noCustomers': 'Không tìm thấy khách hàng nào',
        'today.noPlan': 'Bạn chưa có kế hoạch viếng thăm được duyệt cho ngày hôm nay. Vui lòng kiểm tra lại trong tab Kế hoạch.',

        // Customers
        'customer.title': 'Khách hàng',
        'customer.search': 'Tìm khách hàng...',
        'customer.name': 'Tên khách hàng',
        'customer.phone': 'Điện thoại',
        'customer.address': 'Địa chỉ',
        'customer.district': 'Quận/Huyện',
        'customer.province': 'Tỉnh/Thành',
        'customer.tier': 'Hạng',
        'customer.add': 'Thêm KH mới',
        'customer.noResults': 'Không tìm thấy khách hàng.',

        // Tasks
        'tasks.title': 'Nhiệm vụ',
        'tasks.open': 'Mở',
        'tasks.overdue': 'Quá hạn',
        'tasks.done': 'Hoàn thành',
        'tasks.noTasks': 'Không có nhiệm vụ.',
        'tasks.priority': 'Ưu tiên',
        'tasks.due': 'Hạn',

        // Plan
        'plan.title': 'Kế hoạch viếng thăm',
        'plan.myPlans': 'Kế hoạch của tôi',
        'plan.createNew': 'Tạo KH mới',
        'plan.date': 'Ngày',
        'plan.district': 'Quận/Huyện',
        'plan.note': 'Ghi chú',
        'plan.status': 'Trạng thái',
        'plan.addCustomer': 'Thêm khách hàng',
        'plan.save': 'Lưu kế hoạch',
        'plan.remove': 'Xóa',
        'plan.noPlans': 'Chưa có kế hoạch nào.',
        'plan.customerList': 'Danh sách khách hàng',
        'plan.searchCustomer': 'Tìm khách hàng để thêm...',
        'plan.submit': 'Gửi duyệt',
        'plan.noCustomersInPlan': 'Chưa có khách hàng trong kế hoạch.',
        'plan.cannotEditPast': 'Không thể sửa kế hoạch ngày trước.',
        'plan.customerCount': 'Số KH',
        'plan.selectedCustomers': 'Khách hàng đã chọn',
        'validation.selectDate': 'Vui lòng chọn ngày',
        'validation.selectDistrict': 'Vui lòng chọn quận/huyện',
        'validation.selectCustomers': 'Vui lòng chọn ít nhất 1 khách hàng',

        // PhieuDangKy
        'phieu.title': 'Phiếu Cấp Phép',
        'phieu.create': 'Tạo phiếu mới',
        'phieu.type': 'Loại phiếu',
        'phieu.leaveType': 'Nghỉ phép',
        'phieu.lateEarly': 'Đi trễ/Về sớm',
        'phieu.businessTrip': 'Công tác',
        'phieu.fromDate': 'Từ ngày',
        'phieu.toDate': 'Đến ngày',
        'phieu.reason': 'Lý do',
        'phieu.noPhieu': 'Không có phiếu nào.',
        'phieu.createdAt': 'Ngày tạo',

        // BangChamCong
        'chamcong.title': 'Bảng Chấm Công',
        'chamcong.fullDay': 'Đủ công',
        'chamcong.halfDay': 'Nửa ngày',
        'chamcong.leave': 'Nghỉ phép',
        'chamcong.absent': 'Vắng',
        'chamcong.weekend': 'Cuối tuần',
        'chamcong.checkin': 'Vào',
        'chamcong.checkout': 'Ra',
        'chamcong.summary': 'Tổng kết',

        // Request
        'request.title': 'Yêu cầu hỗ trợ',
        'request.create': 'Tạo yêu cầu mới',
        'request.type': 'Loại yêu cầu',
        'request.customer': 'Khách hàng',
        'request.note': 'Ghi chú',
        'request.images': 'Hình ảnh',
        'request.noRequests': 'Chưa có yêu cầu nào.',
        'request.techSupport': 'Hỗ trợ kỹ thuật',
        'request.returnGoods': 'Đổi trả hàng',
        'request.complaint': 'Khiếu nại',
        'request.quotation': 'Yêu cầu báo giá',
        'request.other': 'Khác',
        'request.send': 'Gửi yêu cầu',
        'request.details': 'Chi tiết yêu cầu',
        'request.createdAt': 'Ngày tạo',
        'request.result': 'Kết quả xử lý',
        'request.selectCustomer': 'Chọn khách hàng',
        'request.enterDetails': 'Nhập chi tiết yêu cầu...',

        // Approvals (Sup)
        'approvals.title': 'Phê duyệt kế hoạch',
        'approvals.planTab': 'Kế hoạch',
        'approvals.priceTab': 'Xin giá',
        'approvals.approvedTab': 'Đã duyệt',
        'approvals.noData': 'Không có dữ liệu',
        'approvals.week': 'Tuần',
        'approvals.planDetail': 'Chi tiết kế hoạch',
        'approvals.visitPoints': 'Danh sách điểm viếng thăm',
        'approvals.noVisitPoints': 'Không có chi tiết điểm viếng thăm.',
        'approvals.customerCount': 'Số lượng KH',
        'approvals.moreCustomers': '...và {count} khách hàng khác',
        'approvals.approve': 'Duyệt',
        'approvals.reject': 'Từ chối',

        // Monitor (Sup)
        'monitor.title': 'Giám sát nhân viên',
        'monitor.selectSale': 'Chọn nhân viên',
        'monitor.results': 'Kết quả giám sát',
        'monitor.noMatch': 'Không có nhân viên nào phù hợp.',
        'monitor.allProvince': 'Tất cả Tỉnh',
        'monitor.allStaff': 'Tất cả Nhân viên',
        'monitor.route': 'Lịch trình',
        'monitor.date': 'Ngày',
        'monitor.area': 'Khu vực',
        'monitor.progress': 'Tiến độ',
        'monitor.customerList': 'Danh sách khách hàng',
        'monitor.noPlan': 'Không có kế hoạch viếng thăm vào ngày này.',

        // Sup Today
        'supToday.title': 'Lịch giám sát',
        'supToday.noSchedule': 'Chưa có lịch giám sát.',
        'supToday.helper': 'Danh sách này bao gồm tất cả khách hàng trong lộ trình của các nhân viên Sale mà bạn đã chọn giám sát trong ngày hôm nay.',

        // Sup Plan
        'supPlan.title': 'Quản lý kế hoạch',
        'supPlan.newPlan': 'Tạo lịch GS',
        'supPlan.allProvince': 'Tất cả Tỉnh',
        'supPlan.createdPlans': 'Kế hoạch đã tạo',
        'supPlan.noPlans': 'Không có kế hoạch nào được tìm thấy.',
        'supPlan.salesCount': '{count} nhân viên sale',
        'supPlan.warningTitle': 'Cảnh báo kế hoạch',
        'supPlan.warningDesc': 'Các kế hoạch giám sát chỉ được thực hiện trên các điểm bán đã được Sale đăng ký và phê duyệt.',
        'supPlan.createTitle': 'Tạo kế hoạch giám sát',
        'supPlan.dateLabel': 'Ngày giám sát',
        'supPlan.provinceLabel': 'Tỉnh/Thành',
        'supPlan.selectSales': 'Chọn nhân viên Sale',
        'supPlan.selectedSales': 'Đã chọn {count} nhân viên',
        'supPlan.chooseSales': '-- Chọn nhân viên --',
        'supPlan.noSalesInArea': 'Không có sale cho khu vực này',
        'supPlan.noteLabel': 'Ghi chú',
        'supPlan.notePlaceholder': 'Nhập nội dung giám sát...',
        'supPlan.savePlan': 'Lưu kế hoạch giám sát',
        'supPlan.detailTitle': 'Chi tiết kế hoạch',
        'supPlan.datePrefix': 'Ngày',
        'supPlan.pastWarning': 'Không thể chỉnh sửa kế hoạch trong quá khứ',
        'supPlan.coSupervisors': 'Nhân viên giám sát cùng',
        'supPlan.supervisionNote': 'Ghi chú giám sát',
        'supPlan.noNote': '(Không có ghi chú)',
        'supPlan.mergedRoute': 'Lộ trình khách hàng hợp nhất',
        'supPlan.noCustomers': 'Không có khách hàng nào trong kế hoạch ngày này.',
        'supPlan.saveChanges': 'Lưu thay đổi',

        // Sup Home
        'supHome.district': 'Quận/Huyện',
        'supHome.allSales': 'Tất cả Sale',
        'supHome.orders': 'Đơn hàng',
        'supHome.buyingCustomers': 'Khách hàng mua',
        'supHome.productGroups': 'Nhóm SP bán',
        'supHome.care': 'Chăm sóc',
        'supHome.visitUnit': 'lượt',
        'supHome.customerUnit': 'KH',
        'supHome.revenue': 'Doanh số',
        'supHome.day': 'Ngày',
        'supHome.month': 'Tháng',
        'supHome.noChart': 'Chưa có dữ liệu biểu đồ',

        // Sup More
        'supMore.helpCenter': 'Trung tâm hỗ trợ',
        'supMore.notifications': 'Thông báo',
        'supMore.systemSettings': 'Cài đặt hệ thống',
        // Trip Proposal
        'tripProposal.title': 'Đề xuất công tác',
        'tripProposal.create': 'Tạo đề xuất công tác',
        'tripProposal.detail': 'Chi tiết đề xuất',
        'tripProposal.pending': 'Chưa duyệt',
        'tripProposal.approved': 'Đã duyệt',
        'tripProposal.empty': 'Không có phiếu nào.',
        'tripProposal.reason': 'Lý do công tác',
        'tripProposal.address': 'Địa chỉ công tác',
        'tripProposal.workCondition': 'Điều kiện công tác',
        'tripProposal.conditionNormal': 'Thông thường',
        'tripProposal.conditionUrgent': 'Khẩn',
        'tripProposal.conditionSpecial': 'Đặc biệt',
        'tripProposal.transportFee': 'Phí di chuyển',
        'tripProposal.lodgingFee': 'Phí lưu trú',
        'tripProposal.allowanceFee': 'Công tác phí',
        'tripProposal.dateRequiredHint': 'Vui lòng nhập Từ ngày và Đến ngày để mở các trường còn lại.',
        // Delivery
        'delivery.menu': 'Tiến độ',
        'delivery.title': 'Tiến độ',
        'delivery.search': 'Tìm theo mã đơn, khách hàng, sale...',
        'delivery.empty': 'Không có đơn hàng phù hợp.',
        'delivery.notDelivered': 'Chưa giao',
        'delivery.partial': 'Giao dở dang',
        'delivery.delivered': 'Đã giao',
        'delivery.createdAt': 'Ngày tạo',
        'delivery.sale': 'Sale',
        'delivery.qty': 'Số lượng',
        'delivery.expectedDate': 'Ngày giao dự kiến',
        'delivery.overdue': 'Đơn đang trễ so với dự kiến',
        'delivery.overdueLine': 'Dòng hàng đang trễ leadtime',
        // Shared
        'shared.helpCenter': 'Trung tâm hỗ trợ',
        'shared.systemSettings': 'Cài đặt hệ thống',
    },

    EN: {
        // Common
        'common.apply': 'Apply',
        'common.save': 'Save',
        'common.cancel': 'Cancel',
        'common.edit': 'Edit',
        'common.search': 'Search',
        'common.all': 'All',
        'common.empty': 'No data available.',
        'common.language': 'Language',
        'common.back': 'Back',
        'common.delete': 'Delete',
        'common.confirm': 'Confirm',
        'common.close': 'Close',
        'common.loading': 'Loading...',
        'common.month': 'Month',

        // Login
        'login.welcome': 'Welcome back',
        'login.subtitle': 'Sign in to your account',
        'login.email': 'Email',
        'login.password': 'Password',
        'login.signIn': 'Sign In',
        'login.demoCredentials': 'Demo Credentials',
        'login.emailPlaceholder': 'you@company.com',
        'login.noAccount': 'No account found with this email',
        'login.wrongPassword': 'Incorrect password',
        'login.enterEmail': 'Please enter your email address',
        'login.enterPassword': 'Please enter your password',

        // Navigation
        'nav.home': 'Home',
        'nav.today': 'Today',
        'nav.customers': 'Customers',
        'nav.plan': 'Plan',
        'nav.more': 'More',
        'nav.search': 'Search',

        // More menu
        'more.profile': 'Profile',
        'more.settings': 'Settings',
        'more.trip': 'Trip',
        'more.form': 'Registration Form',
        'more.attendance': 'Attendance Details',
        'more.request': 'Request',
        'more.logout': 'Logout',
        'more.approvals': 'Approvals',
        'more.monitor': 'Monitor',

        // Request status
        'status.pending': 'Pending',
        'status.processing': 'Processing',
        'status.done': 'Done',
        'status.approved': 'Approved',
        'status.rejected': 'Rejected',
        'status.draft': 'Draft',
        'status.submitted': 'Submitted',

        // Plan
        'plan.approved': 'Approved',
        'plan.pending': 'Pending',
        'plan.weeklyPlan': 'Weekly Plan',
        'plan.createPlan': 'Create Plan',

        // Filters
        'filter.from': 'From',
        'filter.to': 'To',
        'filter.province': 'Province',
        'filter.sale': 'Sales Rep',
        'filter.filter': 'Filter',
        'filter.thisMonth': 'This Month',
        'filter.last30Days': 'Last 30 Days',
        'filter.thisWeek': 'This Week',

        // Charts / Dashboard
        'chart.revByDay': 'Revenue by Day',
        'chart.revBySale': 'Revenue by Sales Rep',
        'chart.revByProvince': 'Revenue by Province',
        'chart.tierBreakdown': 'Customer Tier Breakdown',
        'chart.revenue': 'Revenue',
        'chart.achieved': 'Achieved',
        'chart.target': 'Target',

        // Dashboard metrics
        'dashboard.totalCustomers': 'Total Customers',
        'dashboard.careTasks': 'Care Tasks',
        'dashboard.overdueTasks': 'Overdue',
        'dashboard.visitedThisMonth': 'Visited This Month',
        'dashboard.notifications': 'Notifications',

        // Settings
        'settings.title': 'Settings',
        'settings.language': 'Language',
        'settings.darkMode': 'Dark Mode',
        'settings.notifications': 'Notifications',
        'settings.autoSync': 'Auto Sync',
        'settings.fontSize': 'Font Size',
        'settings.account': 'Account',
        'settings.general': 'General',
        'settings.appearance': 'Appearance',

        // Profile dropdown
        'profile.phone': 'Phone',
        'profile.email': 'Email',
        'profile.startDate': 'Start Date',
        'profile.department': 'Department',
        'profile.market': 'Market',

        // Customer
        'customer.addNew': 'Add Customer',
        'customer.details': 'Customer Details',
        'customer.debt': 'AR Debt',
        'customer.revenue': 'Quarterly Revenue',

        // Search
        'search.comingSoon': 'Search functionality coming soon...',

        // Today / Route
        'today.title': 'Today\'s Route',
        'today.all': 'All',
        'today.visited': 'Visited',
        'today.pending': 'Pending',
        'today.noCustomers': 'No customers found',
        'today.noPlan': 'You don\'t have an approved visit plan for today. Please check the Plan tab.',

        // Customers
        'customer.title': 'Customers',
        'customer.search': 'Search customers...',
        'customer.name': 'Customer Name',
        'customer.phone': 'Phone',
        'customer.address': 'Address',
        'customer.district': 'District',
        'customer.province': 'Province',
        'customer.tier': 'Tier',
        'customer.add': 'Add New Customer',
        'customer.noResults': 'No customers found.',

        // Tasks
        'tasks.title': 'Tasks',
        'tasks.open': 'Open',
        'tasks.overdue': 'Overdue',
        'tasks.done': 'Done',
        'tasks.noTasks': 'No tasks found.',
        'tasks.priority': 'Priority',
        'tasks.due': 'Due',

        // Plan
        'plan.title': 'Visit Plans',
        'plan.myPlans': 'My Plans',
        'plan.createNew': 'Create New Plan',
        'plan.date': 'Date',
        'plan.district': 'District',
        'plan.note': 'Note',
        'plan.status': 'Status',
        'plan.addCustomer': 'Add Customer',
        'plan.save': 'Save Plan',
        'plan.remove': 'Remove',
        'plan.noPlans': 'No plans yet.',
        'plan.customerList': 'Customer List',
        'plan.searchCustomer': 'Search customers to add...',
        'plan.submit': 'Submit',
        'plan.noCustomersInPlan': 'No customers in this plan yet.',
        'plan.cannotEditPast': 'Past-day plans cannot be edited.',
        'plan.customerCount': 'Customers',
        'plan.selectedCustomers': 'Selected Customers',
        'validation.selectDate': 'Please select a date',
        'validation.selectDistrict': 'Please select a district',
        'validation.selectCustomers': 'Please select at least one customer',

        // PhieuDangKy
        'phieu.title': 'Leave Permits',
        'phieu.create': 'New Permit',
        'phieu.type': 'Permit Type',
        'phieu.leaveType': 'Leave',
        'phieu.lateEarly': 'Late/Early',
        'phieu.businessTrip': 'Business Trip',
        'phieu.fromDate': 'From Date',
        'phieu.toDate': 'To Date',
        'phieu.reason': 'Reason',
        'phieu.noPhieu': 'No permits found.',
        'phieu.createdAt': 'Created At',

        // BangChamCong
        'chamcong.title': 'Attendance Sheet',
        'chamcong.fullDay': 'Full Day',
        'chamcong.halfDay': 'Half Day',
        'chamcong.leave': 'Leave',
        'chamcong.absent': 'Absent',
        'chamcong.weekend': 'Weekend',
        'chamcong.checkin': 'In',
        'chamcong.checkout': 'Out',
        'chamcong.summary': 'Summary',

        // Request
        'request.title': 'Support Requests',
        'request.create': 'New Request',
        'request.type': 'Request Type',
        'request.customer': 'Customer',
        'request.note': 'Note',
        'request.images': 'Images',
        'request.noRequests': 'No requests yet.',
        'request.techSupport': 'Tech Support',
        'request.returnGoods': 'Returns',
        'request.complaint': 'Complaint',
        'request.quotation': 'Quote Request',
        'request.other': 'Other',
        'request.send': 'Submit Request',
        'request.details': 'Request Details',
        'request.createdAt': 'Created At',
        'request.result': 'Resolution',
        'request.selectCustomer': 'Select Customer',
        'request.enterDetails': 'Enter request details...',

        // Approvals (Sup)
        'approvals.title': 'Plan Approvals',
        'approvals.planTab': 'Plans',
        'approvals.priceTab': 'Price Requests',
        'approvals.approvedTab': 'Approved',
        'approvals.noData': 'No data',
        'approvals.week': 'Week',
        'approvals.planDetail': 'Plan Details',
        'approvals.visitPoints': 'Visit Points',
        'approvals.noVisitPoints': 'No visit point details.',
        'approvals.customerCount': 'Customers',
        'approvals.moreCustomers': '...and {count} more customers',
        'approvals.approve': 'Approve',
        'approvals.reject': 'Reject',

        // Monitor (Sup)
        'monitor.title': 'Staff Monitoring',
        'monitor.selectSale': 'Select Sales Rep',
        'monitor.results': 'Monitoring Results',
        'monitor.noMatch': 'No matching staff found.',
        'monitor.allProvince': 'All Provinces',
        'monitor.allStaff': 'All Staff',
        'monitor.route': 'Route',
        'monitor.date': 'Date',
        'monitor.area': 'Area',
        'monitor.progress': 'Progress',
        'monitor.customerList': 'Customer List',
        'monitor.noPlan': 'No visit plan for this date.',

        // Sup Today
        'supToday.title': 'Supervision Schedule',
        'supToday.noSchedule': 'No supervision schedule.',
        'supToday.helper': 'This list includes all customers in routes of selected sales reps you supervise today.',

        // Sup Plan
        'supPlan.title': 'Plan Management',
        'supPlan.newPlan': 'New Schedule',
        'supPlan.allProvince': 'All Provinces',
        'supPlan.createdPlans': 'Created Plans',
        'supPlan.noPlans': 'No plans found.',
        'supPlan.salesCount': '{count} sales reps',
        'supPlan.warningTitle': 'Plan Warning',
        'supPlan.warningDesc': 'Supervision plans can only be executed for stores already registered and approved by Sales.',
        'supPlan.createTitle': 'Create Supervision Plan',
        'supPlan.dateLabel': 'Supervision Date',
        'supPlan.provinceLabel': 'Province',
        'supPlan.selectSales': 'Select Sales Reps',
        'supPlan.selectedSales': 'Selected {count} reps',
        'supPlan.chooseSales': '-- Select reps --',
        'supPlan.noSalesInArea': 'No sales reps in this area',
        'supPlan.noteLabel': 'Note',
        'supPlan.notePlaceholder': 'Enter supervision note...',
        'supPlan.savePlan': 'Save Supervision Plan',
        'supPlan.detailTitle': 'Plan Details',
        'supPlan.datePrefix': 'Date',
        'supPlan.pastWarning': 'Past plans cannot be edited',
        'supPlan.coSupervisors': 'Co-Supervisors',
        'supPlan.supervisionNote': 'Supervision Note',
        'supPlan.noNote': '(No note)',
        'supPlan.mergedRoute': 'Merged Customer Route',
        'supPlan.noCustomers': 'No customers in this day plan.',
        'supPlan.saveChanges': 'Save Changes',

        // Sup Home
        'supHome.district': 'District',
        'supHome.allSales': 'All Sales',
        'supHome.orders': 'Orders',
        'supHome.buyingCustomers': 'Buying Customers',
        'supHome.productGroups': 'Product Groups',
        'supHome.care': 'Care',
        'supHome.visitUnit': 'visits',
        'supHome.customerUnit': 'customers',
        'supHome.revenue': 'Revenue',
        'supHome.day': 'Day',
        'supHome.month': 'Month',
        'supHome.noChart': 'No chart data yet',

        // Sup More
        'supMore.helpCenter': 'Help Center',
        'supMore.notifications': 'Notifications',
        'supMore.systemSettings': 'System Settings',
        // Trip Proposal
        'tripProposal.title': 'Business Trip Proposal',
        'tripProposal.create': 'Create Business Trip Proposal',
        'tripProposal.detail': 'Proposal Details',
        'tripProposal.pending': 'Pending Approval',
        'tripProposal.approved': 'Approved',
        'tripProposal.empty': 'No proposals found.',
        'tripProposal.reason': 'Business Trip Reason',
        'tripProposal.address': 'Business Trip Address',
        'tripProposal.workCondition': 'Business Conditions',
        'tripProposal.conditionNormal': 'Normal',
        'tripProposal.conditionUrgent': 'Urgent',
        'tripProposal.conditionSpecial': 'Special',
        'tripProposal.transportFee': 'Transport Fee',
        'tripProposal.lodgingFee': 'Lodging Fee',
        'tripProposal.allowanceFee': 'Allowance',
        'tripProposal.dateRequiredHint': 'Please input From date and To date to enable the remaining fields.',
        // Delivery
        'delivery.menu': 'Delivery',
        'delivery.title': 'Delivery',
        'delivery.search': 'Search by order code, customer, sales...',
        'delivery.empty': 'No matching orders.',
        'delivery.notDelivered': 'Not Delivered',
        'delivery.partial': 'Partially Delivered',
        'delivery.delivered': 'Delivered',
        'delivery.createdAt': 'Created At',
        'delivery.sale': 'Sales',
        'delivery.qty': 'Quantity',
        'delivery.expectedDate': 'Expected Delivery Date',
        'delivery.overdue': 'Order is overdue against expected date',
        'delivery.overdueLine': 'Line item exceeds delivery lead time',
        // Shared
        'shared.helpCenter': 'Help Center',
        'shared.systemSettings': 'System Settings',
    },
};

/**
 * Translate a key. Fallback order: selected lang → VI → fallback → key.
 * Always returns a string, never an object.
 */
export function t(lang: Lang, key: string, fallback?: string): string {
    return dict[lang]?.[key] ?? dict['VI']?.[key] ?? fallback ?? key;
}

function normalizeText(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

type PlanStatusKind = 'approved' | 'submitted' | 'rejected' | 'draft' | 'unknown';

export function getPlanStatusKind(status: string): PlanStatusKind {
    const normalized = normalizeText(status || '');

    if (normalized === 'approved' || normalized === 'da duyet') {
        return 'approved';
    }
    if (normalized === 'submitted' || normalized === 'dang cho' || normalized === 'da gui') {
        return 'submitted';
    }
    if (normalized === 'rejected' || normalized === 'tu choi') {
        return 'rejected';
    }
    if (normalized === 'draft' || normalized === 'nhap' || normalized === 'chua duyet' || normalized === 'pending') {
        return 'draft';
    }

    return 'unknown';
}

export function translatePlanStatus(lang: Lang, status: string): string {
    const kind = getPlanStatusKind(status);
    if (kind === 'approved') {
        return t(lang, 'status.approved');
    }
    if (kind === 'submitted') {
        return t(lang, 'status.submitted');
    }
    if (kind === 'rejected') {
        return t(lang, 'status.rejected');
    }
    if (kind === 'draft') {
        return t(lang, 'status.draft');
    }

    return status || '';
}

export function isEditablePlanStatus(status: string): boolean {
    const kind = getPlanStatusKind(status);
    return kind === 'draft' || kind === 'rejected';
}

export function translateTransactionStatus(lang: Lang, status: string): string {
    const normalized = normalizeText(status || '');

    if (normalized === 'dang giao dich' || normalized === 'active') {
        return lang === 'EN' ? 'Active' : 'Đang giao dịch';
    }
    if (normalized === 'ngung giao dich' || normalized === 'suspended') {
        return lang === 'EN' ? 'Inactive' : 'Ngừng giao dịch';
    }
    if (normalized === 'moi' || normalized === 'new') {
        return lang === 'EN' ? 'New' : 'Mới';
    }

    return status || '';
}


