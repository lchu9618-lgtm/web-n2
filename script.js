// ================= HỆ THỐNG TÀI KHOẢN & PHÂN QUYỀN (4 VAI TRÒ) =================
const defaultUsersList = [
    {
        id: 1,
        name: "Quản trị viên",
        email: "admin@plvn.vn",
        password: "123456",
        role: "admin",
        favClub: "Arsenal",
        phone: "0901 234 567",
        bio: "Quản trị hệ thống nội dung & dữ liệu EPL News VN."
    },
    {
        id: 2,
        name: "Biên tập viên",
        email: "editor@plvn.vn",
        password: "123456",
        role: "editor",
        favClub: "Man City",
        phone: "0902 345 678",
        bio: "Phụ trách tin nóng, nhận định chiến thuật Premier League."
    },
    {
        id: 3,
        name: "Thành viên VIP",
        email: "vip@plvn.vn",
        password: "123456",
        role: "vip",
        favClub: "Liverpool",
        phone: "0903 456 789",
        bio: "Độc giả VIP theo dõi phân tích chuyên sâu Ngoại Hạng Anh."
    },
    {
        id: 4,
        name: "Văn Long",
        email: "user@plvn.vn",
        password: "123456",
        role: "user",
        favClub: "Arsenal",
        phone: "0988 123 456",
        bio: "Người hâm mộ bóng đá Ngoại Hạng Anh."
    }
];

const roleMetaMap = {
    admin: { label: "Admin", badge: "ADMIN", bg: "#ff2882", color: "#ffffff" },
    editor: { label: "Biên tập viên", badge: "EDITOR", bg: "#0096c7", color: "#ffffff" },
    vip: { label: "Thành viên VIP", badge: "VIP", bg: "#fcbf49", color: "#240028" },
    user: { label: "Độc giả thường", badge: "USER", bg: "#00ff87", color: "#37003c" }
};

let usersList = JSON.parse(localStorage.getItem('epl_users_list')) || defaultUsersList;
let currentUser = JSON.parse(localStorage.getItem('epl_current_user'));
if (currentUser === undefined) {
    currentUser = usersList[3];
    localStorage.setItem('epl_current_user', JSON.stringify(currentUser));
}

function saveUsersState() {
    localStorage.setItem('epl_users_list', JSON.stringify(usersList));
    localStorage.setItem('epl_current_user', JSON.stringify(currentUser));
}

function canAccessCms() {
    return currentUser && (currentUser.role === 'admin' || currentUser.role === 'editor');
}

function canReadVip() {
    return currentUser && ['admin', 'editor', 'vip'].includes(currentUser.role);
}

// Tự động chèn Modal Đăng nhập & Phân quyền vào mọi trang
function injectAuthModal() {
    if (document.getElementById('authModal')) return;

    const modalHtml = `
        <div class="modal" id="authModal" onclick="if(event.target===this) closeAuthModal()">
            <div class="modal-content auth-modal-box">
                <div class="auth-header">
                    <div class="auth-header-left">
                        <div class="auth-pl-badge">PL</div>
                        <div>
                            <h3>Tài Khoản Premier League VN</h3>
                            <p>Hệ thống xác thực & phân quyền thành viên</p>
                        </div>
                    </div>
                    <button type="button" class="auth-close-btn" onclick="closeAuthModal()">&times;</button>
                </div>

                <div class="auth-tabs">
                    <button type="button" class="auth-tab-btn active" id="authTabLoginBtn" onclick="switchAuthTab('login')">Đăng nhập</button>
                    <button type="button" class="auth-tab-btn" id="authTabRegisterBtn" onclick="switchAuthTab('register')">Đăng ký tài khoản mới</button>
                </div>

                <div class="auth-body">
                    <div id="authCurrentSessionBox"></div>

                    <form class="profile-form" id="authLoginForm" onsubmit="handleLoginSubmit(event)">
                        <div class="form-group">
                            <label for="authLoginEmail">Email đăng nhập</label>
                            <input type="email" id="authLoginEmail" placeholder="VD: admin@plvn.vn" required>
                        </div>
                        <div class="form-group">
                            <label for="authLoginPassword">Mật khẩu</label>
                            <input type="password" id="authLoginPassword" placeholder="Nhập mật khẩu (mặc định: 123456)" required>
                        </div>
                        <div id="authLoginError" class="auth-error"></div>
                        <button type="submit" class="auth-submit-btn">Đăng nhập ngay</button>
                    </form>

                    <form class="profile-form" id="authRegisterForm" style="display:none;" onsubmit="handleRegisterSubmit(event)">
                        <div class="form-group">
                            <label for="authRegName">Họ và tên hiển thị *</label>
                            <input type="text" id="authRegName" placeholder="VD: Nguyễn Văn A" required>
                        </div>
                        <div class="form-group">
                            <label for="authRegEmail">Email đăng ký *</label>
                            <input type="email" id="authRegEmail" placeholder="VD: nguyenvana@gmail.com" required>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="authRegPassword">Mật khẩu *</label>
                                <input type="password" id="authRegPassword" placeholder="Tối thiểu 6 ký tự" minlength="4" required>
                            </div>
                            <div class="form-group">
                                <label for="authRegClub">CLB yêu thích</label>
                                <select id="authRegClub">
                                    <option value="Arsenal">Arsenal</option>
                                    <option value="Man City">Manchester City</option>
                                    <option value="Liverpool">Liverpool</option>
                                    <option value="Chelsea">Chelsea</option>
                                    <option value="Man Utd">Manchester United</option>
                                    <option value="Tottenham">Tottenham</option>
                                </select>
                            </div>
                        </div>
                        <div id="authRegError" class="auth-error"></div>
                        <button type="submit" class="auth-submit-btn">Tạo tài khoản độc giả</button>
                    </form>

                    <div class="quick-login-divider">⚡ ĐĂNG NHẬP NHANH TRẢI NGHIỆM PHÂN QUYỀN (1 CHẠM)</div>
                    <div class="quick-role-grid">
                        <button type="button" class="role-card-btn role-admin" onclick="quickLoginRole('admin')">
                            <div class="role-card-top">
                                <span>1. Quản trị viên (Admin)</span>
                                <span class="role-tag">Full Quyền</span>
                            </div>
                            <div class="role-card-desc">CMS, sửa/xóa mọi bài, ghim Hero, đổi tỷ số, phân quyền user</div>
                        </button>

                        <button type="button" class="role-card-btn role-editor" onclick="quickLoginRole('editor')">
                            <div class="role-card-top">
                                <span>2. Biên tập viên (Editor)</span>
                                <span class="role-tag">Biên tập</span>
                            </div>
                            <div class="role-card-desc">Đăng bài, chỉ sửa/xóa bài của mình, duyệt bình luận</div>
                        </button>

                        <button type="button" class="role-card-btn role-vip" onclick="quickLoginRole('vip')">
                            <div class="role-card-top">
                                <span>3. Thành viên VIP</span>
                                <span class="role-tag">VIP</span>
                            </div>
                            <div class="role-card-desc">Đọc bài phân tích VIP độc quyền, lưu bài, huy hiệu VIP</div>
                        </button>

                        <button type="button" class="role-card-btn role-user" onclick="quickLoginRole('user')">
                            <div class="role-card-top">
                                <span>4. Độc giả thường</span>
                                <span class="role-tag">User</span>
                            </div>
                            <div class="role-card-desc">Đọc tin thường, lưu bài, bình luận (bị khóa bài VIP)</div>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

function renderAuthCurrentSession() {
    const box = document.getElementById('authCurrentSessionBox');
    if (!box) return;

    if (!currentUser) {
        box.innerHTML = '';
        return;
    }

    const rInfo = roleMetaMap[currentUser.role] || roleMetaMap.user;
    box.innerHTML = `
        <div class="auth-current-banner">
            <div>
                <div style="font-size:12px; color:#666;">Đang đăng nhập:</div>
                <div style="font-weight:800; color:var(--pl-purple); font-size:14px;">
                    ${currentUser.name}
                    <span class="nav-role-pill" style="background:${rInfo.bg}; color:${rInfo.color}; margin-left:4px;">${rInfo.badge}</span>
                </div>
                <div style="font-size:12px; color:#777;">${currentUser.email}</div>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <a href="nguoidung.html" class="btn-admin-sm" style="text-decoration:none;">Hồ sơ</a>
                ${canAccessCms() ? `<a href="quantri.html" class="btn-admin-sm" style="background:var(--pl-pink); color:#fff; text-decoration:none;">Vào CMS</a>` : ''}
                <button type="button" class="btn-admin-del" onclick="logoutAccount()">Đăng xuất</button>
            </div>
        </div>
    `;
}

function openAuthModal() {
    injectAuthModal();
    renderAuthCurrentSession();
    switchAuthTab('login');
    const modal = document.getElementById('authModal');
    if (modal) modal.style.display = 'flex';
}

function closeAuthModal() {
    const modal = document.getElementById('authModal');
    if (modal) modal.style.display = 'none';
}

function switchAuthTab(tab) {
    const loginForm = document.getElementById('authLoginForm');
    const regForm = document.getElementById('authRegisterForm');
    const loginBtn = document.getElementById('authTabLoginBtn');
    const regBtn = document.getElementById('authTabRegisterBtn');
    if (!loginForm || !regForm) return;

    document.getElementById('authLoginError').style.display = 'none';
    document.getElementById('authRegError').style.display = 'none';

    if (tab === 'login') {
        loginForm.style.display = 'flex';
        regForm.style.display = 'none';
        loginBtn.classList.add('active');
        regBtn.classList.remove('active');
    } else {
        loginForm.style.display = 'none';
        regForm.style.display = 'flex';
        loginBtn.classList.remove('active');
        regBtn.classList.add('active');
    }
}

function applyUserSession(userObj) {
    currentUser = userObj;
    saveUsersState();
    syncNavbarUser();
    initProfilePage();
    initAdminPage();
    closeAuthModal();
}

function handleLoginSubmit(e) {
    e.preventDefault();
    const email = document.getElementById('authLoginEmail').value.trim().toLowerCase();
    const password = document.getElementById('authLoginPassword').value.trim();
    const errEl = document.getElementById('authLoginError');

    const matched = usersList.find(u => u.email.toLowerCase() === email && u.password === password);
    if (!matched) {
        errEl.innerText = "Email hoặc mật khẩu không chính xác! (Mật khẩu mặc định: 123456)";
        errEl.style.display = 'block';
        return;
    }

    applyUserSession(matched);
}

function handleRegisterSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('authRegName').value.trim();
    const email = document.getElementById('authRegEmail').value.trim().toLowerCase();
    const password = document.getElementById('authRegPassword').value.trim();
    const favClub = document.getElementById('authRegClub').value;
    const errEl = document.getElementById('authRegError');

    if (usersList.some(u => u.email.toLowerCase() === email)) {
        errEl.innerText = "Email này đã được đăng ký. Vui lòng dùng email khác!";
        errEl.style.display = 'block';
        return;
    }

    const newUser = {
        id: Date.now(),
        name,
        email,
        password,
        role: "user",
        favClub,
        phone: "",
        bio: "Thành viên mới tại EPL News VN."
    };

    usersList.push(newUser);
    applyUserSession(newUser);
}

function quickLoginRole(roleKey) {
    const account = usersList.find(u => u.role === roleKey) || defaultUsersList.find(u => u.role === roleKey);
    if (account) {
        applyUserSession(account);
    }
}

function logoutAccount() {
    currentUser = null;
    localStorage.setItem('epl_current_user', JSON.stringify(null));
    syncNavbarUser();
    initAdminPage();
    renderAuthCurrentSession();
}

// ================= DỮ LIỆU BÀI VIẾT MẶC ĐỊNH =================
const newsData = [
    {
        id: 0,
        cat: "Tin nóng",
        club: "Arsenal",
        image: "anh/anh1.jpg",
        video: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
        isVip: false,
        authorEmail: "admin@plvn.vn",
        title: "Arsenal hạ gục Liverpool tại Emirates, chính thức phả hơi nóng vào ngôi đầu của Man City",
        excerpt: "Bàn thắng muộn của Bukayo Saka giúp Pháo thủ giành trọn 3 điểm quý giá trong trận cầu 6 điểm.",
        meta: "Quản trị viên • 2 giờ trước",
        content: "<p>Trận đại chiến tại sân vận động Emirates đã diễn ra với tốc độ nghẹt thở ngay từ tiếng còi khai cuộc. Arsenal chủ động kiểm soát thế trận nhờ sự cơ động của tuyến giữa với Martin Odegaard và Declan Rice.</p><br><p>Sau khi hai đội hòa nhau 1-1 trong hiệp một, bước ngoặt đã đến ở phút 84 khi Bukayo Saka thực hiện cú cứa lòng hiểm hóc ấn định chiến thắng 2-1 cho đội chủ nhà. Kết quả này giúp Arsenal thu hẹp khoảng cách với đội đầu bảng Manchester City xuống còn đúng 2 điểm.</p>",
        comments: [
            { author: "Minh Hoàng (Fan Pháo Thủ)", text: "Trận này tuyến giữa Arsenal đá quá nhiệt, Saka dứt điểm lạnh lùng thật!" },
            { author: "Tuấn Kiệt", text: "Cuộc đua vô địch năm nay tam mã cực kỳ hấp dẫn." }
        ]
    },
    {
        id: 1,
        cat: "Nhận định",
        club: "Man City",
        image: "anh/anh2.jpg",
        video: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
        isVip: true,
        authorEmail: "editor@plvn.vn",
        title: "[Phân tích VIP] Giải mã hệ thống chuyển trạng thái giúp Erling Haaland cán mốc 15 bàn sau 12 vòng",
        excerpt: "Bản đồ nhiệt và dữ liệu xG độc quyền cho thấy cách Pep Guardiola tối ưu hóa khoảng trống cho Haaland.",
        meta: "Biên tập viên • 4 giờ trước",
        content: "<p>Với cú hat-trick mới nhất vào lưới Brighton, Erling Haaland tiếp tục dẫn đầu danh sách Vua phá lưới Ngoại Hạng Anh với 15 pha lập công sau 12 trận. Trung bình cứ 68 phút thi đấu, tiền đạo của Man City lại điền tên mình lên bảng tỷ số.</p><br><p><b>Góc nhìn chiến thuật chuyên sâu:</b> Thay vì lùi sâu làm tường như giai đoạn đầu mùa, Haaland được yêu cầu ghim chặt giữa hai trung vệ đối phương để mở hành lang trong (half-space) cho Phil Foden và Bernardo Silva băng lên dứt điểm tuyến hai.</p>",
        comments: [
            { author: "Quốc Bảo", text: "Bài phân tích dữ liệu xG rất chi tiết và dễ hiểu!" }
        ]
    },
    {
        id: 2,
        cat: "Tin nóng",
        club: "Man Utd",
        image: "anh/anh3.jpg",
        video: "",
        isVip: false,
        authorEmail: "editor@plvn.vn",
        title: "Man Utd hồi sinh mạnh mẽ dưới sơ đồ 3-4-2-1, hàng thủ giữ sạch lưới 3 trận liên tiếp",
        excerpt: "Sự chắc chắn nơi tuyến dưới đang trở thành bệ phóng giúp Quỷ đỏ áp sát nhóm dự Champions League.",
        meta: "Biên tập viên • 6 giờ trước",
        content: "<p>Chiến thắng thuyết phục 2-0 trước Aston Villa đánh dấu trận giữ sạch lưới thứ 3 liên tiếp của Manchester United tại giải quốc nội. Khả năng pressing tầm cao và chuyển trạng thái nhanh giúp đội chủ sân Old Trafford kiểm soát hoàn toàn cuộc chơi.</p>",
        comments: []
    },
    {
        id: 3,
        cat: "Hậu trường",
        club: "Chelsea",
        image: "anh/anh4.jpg",
        video: "",
        isVip: true,
        authorEmail: "admin@plvn.vn",
        title: "[Hồ sơ mật VIP] Chi tiết điều khoản giải phóng 70 triệu bảng trong thương vụ mục tiêu của Chelsea",
        excerpt: "Tiết lộ cấu trúc thanh toán và mức lương đề xuất trong bản hợp đồng 6 năm mà The Blues chuẩn bị kích hoạt.",
        meta: "Quản trị viên • 8 giờ trước",
        content: "<p>Thị trường chuyển nhượng mùa Đông hứa hẹn sẽ vô cùng sôi động khi cả Chelsea, Liverpool và Arsenal đều cử tuyển trạch viên theo dõi sát sao màn trình diễn của ngôi sao tuyến giữa đang tỏa sáng tại Bồ Đào Nha.</p><br><p>Theo nguồn tin nội bộ từ London, Chelsea sẵn sàng kích hoạt điều khoản trả góp thành 3 đợt kèm phụ phí theo thành tích vô địch Champions League để vượt mặt các đối thủ cạnh tranh trực tiếp.</p>",
        comments: []
    },
    {
        id: 4,
        cat: "Chấn thương",
        club: "Liverpool",
        image: "anh/anh5.jpg",
        video: "",
        isVip: false,
        authorEmail: "admin@plvn.vn",
        title: "Liverpool cập nhật tình hình thể lực của các trụ cột trước đại chiến với Man City",
        excerpt: "HLV Arne Slot tự tin toàn đội sẽ có lực lượng mạnh nhất cho trận thư hùng tại Anfield tuần tới.",
        meta: "Quản trị viên • 10 giờ trước",
        content: "<p>Bộ phận y tế của Liverpool xác nhận không có ca chấn thương nghiêm trọng nào sau chuyến làm khách tại London. Toàn đội sẽ trở lại tập luyện vào thứ Ba để chuẩn bị cho cuộc tiếp đón Manchester City.</p>",
        comments: []
    },
    {
        id: 5,
        cat: "Nhận định",
        club: "Tottenham",
        image: "anh/anh6.jpg",
        video: "",
        isVip: false,
        authorEmail: "editor@plvn.vn",
        title: "Nhận định Tottenham vs West Ham: Đại chiến Derby London rực lửa bàn thắng",
        excerpt: "Cả hai đội bóng thủ đô đều sở hữu lối chơi tấn công cởi mở và sẵn sàng đôi công.",
        meta: "Biên tập viên • 12 giờ trước",
        content: "<p>Tottenham đang có phong độ ghi bàn ấn tượng trên sân nhà với trung bình 2.6 bàn/trận. Trong khi đó, West Ham luôn cực kỳ nguy hiểm ở các tình huống phản công nhanh và bóng bổng.</p>",
        comments: []
    }
];

// ================= DỮ LIỆU LỊCH THI ĐẤU MẶC ĐỊNH =================
const schedules = {
    v12: [
        {
            date: "Thứ Bảy, 21/11/2026",
            matches: [
                { home: "Arsenal", away: "Liverpool", result: "2 - 1", played: true, stadium: "Emirates Stadium" },
                { home: "Man City", away: "Brighton", result: "3 - 0", played: true, stadium: "Etihad Stadium" },
                { home: "Chelsea", away: "Newcastle", result: "1 - 1", played: true, stadium: "Stamford Bridge" },
                { home: "Man Utd", away: "Aston Villa", result: "2 - 0", played: true, stadium: "Old Trafford" }
            ]
        },
        {
            date: "Chủ Nhật, 22/11/2026",
            matches: [
                { home: "Tottenham", away: "West Ham", result: "22:30", played: false, stadium: "Tottenham Hotspur" },
                { home: "Everton", away: "Brentford", result: "23:30", played: false, stadium: "Goodison Park" }
            ]
        }
    ],
    v13: [
        {
            date: "Thứ Bảy, 28/11/2026",
            matches: [
                { home: "West Ham", away: "Arsenal", result: "19:30", played: false, stadium: "London Stadium" },
                { home: "Brighton", away: "Southampton", result: "22:00", played: false, stadium: "Amex Stadium" },
                { home: "Newcastle", away: "Crystal Palace", result: "22:00", played: false, stadium: "St James' Park" }
            ]
        },
        {
            date: "Chủ Nhật, 29/11/2026",
            matches: [
                { home: "Man Utd", away: "Chelsea", result: "21:00", played: false, stadium: "Old Trafford" },
                { home: "Liverpool", away: "Man City", result: "23:30", played: false, stadium: "Anfield" }
            ]
        }
    ]
};

// ================= DỮ LIẾT CHI TIẾT TRẬN ĐẤU =================
const matchDetailsData = {
    "Arsenal-Liverpool": {
        round: "Vòng 12 • Premier League",
        date: "Thứ Bảy, 21/11/2026",
        stadium: "Emirates Stadium (London)",
        referee: "Michael Oliver",
        homeEvents: ["⚽ Bukayo Saka (19', 84')", "🟨 Declan Rice (52')"],
        awayEvents: ["⚽ Mohamed Salah (38')", "🟨 Virgil van Dijk (67')"],
        stats: { possession: [54, 46], shots: [15, 11], onTarget: [6, 4], corners: [7, 5] }
    },
    "Man City-Brighton": {
        round: "Vòng 12 • Premier League",
        date: "Thứ Bảy, 21/11/2026",
        stadium: "Etihad Stadium (Manchester)",
        referee: "Anthony Taylor",
        homeEvents: ["⚽ Erling Haaland (12', 49', 76')"],
        awayEvents: ["🟨 Carlos Baleba (41')"],
        stats: { possession: [66, 34], shots: [21, 7], onTarget: [9, 2], corners: [10, 3] }
    },
    "Chelsea-Newcastle": {
        round: "Vòng 12 • Premier League",
        date: "Thứ Bảy, 21/11/2026",
        stadium: "Stamford Bridge (London)",
        referee: "Simon Hooper",
        homeEvents: ["⚽ Cole Palmer (27')"],
        awayEvents: ["⚽ Alexander Isak (61')"],
        stats: { possession: [58, 42], shots: [14, 12], onTarget: [5, 5], corners: [6, 6] }
    },
    "Man Utd-Aston Villa": {
        round: "Vòng 12 • Premier League",
        date: "Thứ Bảy, 21/11/2026",
        stadium: "Old Trafford (Manchester)",
        referee: "Chris Kavanagh",
        homeEvents: ["⚽ Bruno Fernandes (33')", "⚽ Rasmus Højlund (71')"],
        awayEvents: ["🟨 Amadou Onana (59')"],
        stats: { possession: [52, 48], shots: [13, 10], onTarget: [6, 3], corners: [5, 4] }
    },
    "Tottenham-West Ham": {
        round: "Vòng 12 • Premier League",
        date: "Chủ Nhật, 22/11/2026",
        stadium: "Tottenham Hotspur Stadium (London)",
        referee: "Stuart Attwell",
        homeEvents: [],
        awayEvents: [],
        stats: null
    }
};

// Đồng bộ dữ liệu đã lưu từ Admin CMS (nếu có)
const storedNews = JSON.parse(localStorage.getItem('epl_admin_news'));
if (storedNews && Array.isArray(storedNews)) {
    newsData.length = 0;
    newsData.push(...storedNews);
}

const storedSchedules = JSON.parse(localStorage.getItem('epl_admin_schedules'));
if (storedSchedules) {
    Object.assign(schedules, storedSchedules);
}

// ================= DỮ LIỆU 20 CLB, LOGO (ESPN CDN + BACKUP) & BẢNG XẾP HẠNG =================
const clubLogosMap = {
    MCI: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/382.png", backup: "https://crests.football-data.org/65.png" },
    ARS: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/359.png", backup: "https://crests.football-data.org/57.png" },
    LIV: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/364.png", backup: "https://crests.football-data.org/64.png" },
    CHE: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/363.png", backup: "https://crests.football-data.org/61.png" },
    MUN: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/360.png", backup: "https://crests.football-data.org/66.png" },
    AVL: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/362.png", backup: "https://crests.football-data.org/58.png" },
    TOT: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/367.png", backup: "https://crests.football-data.org/73.png" },
    BHA: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/331.png", backup: "https://crests.football-data.org/397.png" },
    NEW: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/361.png", backup: "https://crests.football-data.org/67.png" },
    FUL: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/370.png", backup: "https://crests.football-data.org/63.png" },
    BRE: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/337.png", backup: "https://crests.football-data.org/402.png" },
    BOU: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/349.png", backup: "https://crests.football-data.org/1044.png" },
    NFO: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/393.png", backup: "https://crests.football-data.org/351.png" },
    WHU: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/371.png", backup: "https://crests.football-data.org/563.png" },
    EVE: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/368.png", backup: "https://crests.football-data.org/62.png" },
    LEI: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/375.png", backup: "https://crests.football-data.org/338.png" },
    CRY: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/384.png", backup: "https://crests.football-data.org/354.png" },
    IPS: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/373.png", backup: "https://crests.football-data.org/349.png" },
    WOL: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/380.png", backup: "https://crests.football-data.org/76.png" },
    SOU: { primary: "https://a.espncdn.com/i/teamlogos/soccer/500/376.png", backup: "https://crests.football-data.org/340.png" }
};

const clubsData = [
    { pos: 1, code: "MCI", name: "Manchester City", short: "Man City", nick: "The Citizens", stadium: "Etihad Stadium (53,400)", coach: "Pep Guardiola", color: "#6CABDD", p: 12, w: 10, d: 1, l: 1, gf: 30, ga: 11, form: ["W","W","W","D","W"], zone: "ucl" },
    { pos: 2, code: "ARS", name: "Arsenal", short: "Arsenal", nick: "The Gunners", stadium: "Emirates (60,704)", coach: "Mikel Arteta", color: "#EF0107", p: 12, w: 9, d: 2, l: 1, gf: 26, ga: 10, form: ["W","D","W","W","W"], zone: "ucl" },
    { pos: 3, code: "LIV", name: "Liverpool", short: "Liverpool", nick: "The Reds", stadium: "Anfield (61,276)", coach: "Arne Slot", color: "#C8102E", p: 12, w: 9, d: 1, l: 2, gf: 25, ga: 10, form: ["W","W","L","W","L"], zone: "ucl" },
    { pos: 4, code: "CHE", name: "Chelsea", short: "Chelsea", nick: "The Blues", stadium: "Stamford Bridge (40,343)", coach: "Enzo Maresca", color: "#034694", p: 12, w: 7, d: 2, l: 3, gf: 23, ga: 14, form: ["D","W","W","L","D"], zone: "ucl" },
    { pos: 5, code: "MUN", name: "Manchester United", short: "Man Utd", nick: "The Red Devils", stadium: "Old Trafford (74,310)", coach: "Ruben Amorim", color: "#DA291C", p: 12, w: 6, d: 3, l: 3, gf: 18, ga: 13, form: ["W","D","W","W","W"], zone: "uel" },
    { pos: 6, code: "AVL", name: "Aston Villa", short: "Aston Villa", nick: "The Villans", stadium: "Villa Park (42,657)", coach: "Unai Emery", color: "#670E36", p: 12, w: 6, d: 2, l: 4, gf: 19, ga: 15, form: ["W","L","D","W","L"], zone: "" },
    { pos: 7, code: "TOT", name: "Tottenham Hotspur", short: "Tottenham", nick: "Spurs", stadium: "Tottenham Hotspur (62,850)", coach: "Ange Postecoglou", color: "#132257", p: 11, w: 6, d: 1, l: 4, gf: 22, ga: 14, form: ["L","W","W","L","W"], zone: "" },
    { pos: 8, code: "BHA", name: "Brighton", short: "Brighton", nick: "The Seagulls", stadium: "Amex Stadium (31,876)", coach: "Fabian Hürzeler", color: "#0057B8", p: 12, w: 5, d: 4, l: 3, gf: 19, ga: 18, form: ["D","W","D","L","L"], zone: "" },
    { pos: 9, code: "NEW", name: "Newcastle United", short: "Newcastle", nick: "The Magpies", stadium: "St James' Park (52,305)", coach: "Eddie Howe", color: "#241F20", p: 12, w: 5, d: 3, l: 4, gf: 15, ga: 14, form: ["L","D","W","W","D"], zone: "" },
    { pos: 10, code: "FUL", name: "Fulham", short: "Fulham", nick: "The Cottagers", stadium: "Craven Cottage (24,500)", coach: "Marco Silva", color: "#111111", p: 12, w: 5, d: 3, l: 4, gf: 17, ga: 16, form: ["W","L","D","W","D"], zone: "" },
    { pos: 11, code: "BRE", name: "Brentford", short: "Brentford", nick: "The Bees", stadium: "Gtech Community (17,250)", coach: "Thomas Frank", color: "#E30613", p: 11, w: 5, d: 1, l: 5, gf: 20, ga: 20, form: ["W","L","W","L","W"], zone: "" },
    { pos: 12, code: "BOU", name: "Bournemouth", short: "Bournemouth", nick: "The Cherries", stadium: "Vitality (11,307)", coach: "Andoni Iraola", color: "#DA291C", p: 12, w: 4, d: 3, l: 5, gf: 15, ga: 17, form: ["L","W","D","W","L"], zone: "" },
    { pos: 13, code: "NFO", name: "Nottingham Forest", short: "Nottm Forest", nick: "The Tricky Trees", stadium: "City Ground (30,404)", coach: "Nuno Espírito Santo", color: "#DD0000", p: 12, w: 4, d: 3, l: 5, gf: 13, ga: 15, form: ["D","L","W","L","D"], zone: "" },
    { pos: 14, code: "WHU", name: "West Ham United", short: "West Ham", nick: "The Hammers", stadium: "London Stadium (62,500)", coach: "Julen Lopetegui", color: "#7A263A", p: 11, w: 4, d: 2, l: 5, gf: 14, ga: 18, form: ["L","W","L","D","W"], zone: "" },
    { pos: 15, code: "EVE", name: "Everton", short: "Everton", nick: "The Toffees", stadium: "Goodison Park (39,414)", coach: "Sean Dyche", color: "#003399", p: 11, w: 3, d: 3, l: 5, gf: 11, ga: 16, form: ["D","W","D","L","W"], zone: "" },
    { pos: 16, code: "LEI", name: "Leicester City", short: "Leicester", nick: "The Foxes", stadium: "King Power (32,262)", coach: "Steve Cooper", color: "#003090", p: 12, w: 2, d: 4, l: 6, gf: 14, ga: 22, form: ["L","D","L","W","L"], zone: "" },
    { pos: 17, code: "CRY", name: "Crystal Palace", short: "Crystal Palace", nick: "The Eagles", stadium: "Selhurst Park (25,486)", coach: "Oliver Glasner", color: "#1B458F", p: 12, w: 2, d: 4, l: 6, gf: 10, ga: 18, form: ["D","L","W","D","L"], zone: "" },
    { pos: 18, code: "IPS", name: "Ipswich Town", short: "Ipswich", nick: "The Tractor Boys", stadium: "Portman Road (29,673)", coach: "Kieran McKenna", color: "#0044AA", p: 12, w: 1, d: 5, l: 6, gf: 12, ga: 23, form: ["L","D","L","D","W"], zone: "rel" },
    { pos: 19, code: "WOL", name: "Wolverhampton", short: "Wolves", nick: "Wolves", stadium: "Molineux (31,750)", coach: "Gary O'Neil", color: "#FDB913", p: 12, w: 1, d: 3, l: 8, gf: 15, ga: 28, form: ["L","L","D","W","L"], zone: "rel" },
    { pos: 20, code: "SOU", name: "Southampton", short: "Southampton", nick: "The Saints", stadium: "St Mary's (32,384)", coach: "Russell Martin", color: "#D71920", p: 12, w: 1, d: 1, l: 10, gf: 8, ga: 26, form: ["L","L","W","L","L"], zone: "rel" }
];

function findClub(clubInput) {
    if (!clubInput) return null;
    if (typeof clubInput === 'object' && clubInput.code) return clubInput;
    const key = String(clubInput).trim().toLowerCase();
    return clubsData.find(c =>
        c.name.toLowerCase() === key ||
        c.short.toLowerCase() === key ||
        c.code.toLowerCase() === key
    ) || null;
}

function handleClubLogoError(imgEl, backupUrl) {
    if (backupUrl && !imgEl.dataset.triedBackup) {
        imgEl.dataset.triedBackup = "1";
        imgEl.src = backupUrl;
        return;
    }
    imgEl.style.display = 'none';
    if (imgEl.nextElementSibling) {
        imgEl.nextElementSibling.style.display = 'flex';
    }
}

function getClubLogoHtml(clubInput, size = 26) {
    const club = findClub(clubInput);
    if (!club) return '';
    const entry = clubLogosMap[club.code] || {};
    const primaryUrl = club.logo || entry.primary || '';
    const backupUrl = entry.backup || '';
    const fontSize = Math.max(9, Math.round(size * 0.34));

    return `
        <span class="club-logo-inline" style="width:${size}px; height:${size}px;">
            <img src="${primaryUrl}" alt="${club.short}"
                 onerror="handleClubLogoError(this, '${backupUrl}')">
            <span class="club-logo-fallback" style="display:none; background:${club.color}; font-size:${fontSize}px;">
                ${club.code}
            </span>
        </span>
    `;
}

// ================= DỮ LIỆU TUYỂN TRẠCH VIÊN MẶC ĐỊNH =================
const defaultScoutsData = [
    {
        id: 1,
        name: "Viktor Gyökeres",
        age: 28,
        position: "Tiền đạo",
        currentClub: "Sporting CP",
        image: "gyokeres.jpg",
        value: "75M £",
        rating: 91,
        stats: { pace: 87, tech: 85, phys: 92 },
        targets: "Arsenal, Man Utd, Chelsea",
        note: "Trung phong cắm toàn diện với khả năng tì đè, càn lướt và dứt điểm đa dạng trong vòng cấm."
    },
    {
        id: 2,
        name: "Martín Zubimendi",
        age: 27,
        position: "Tiền vệ",
        currentClub: "Real Sociedad",
        image: "zubimendi.jpg",
        value: "52M £",
        rating: 89,
        stats: { pace: 76, tech: 91, phys: 80 },
        targets: "Liverpool, Man City, Arsenal",
        note: "Tiền vệ mỏ neo điều tiết nhịp độ xuất sắc, thoát pressing thông minh và chuyền xuyên tuyến chuẩn xác."
    },
    {
        id: 3,
        name: "Jorrel Hato",
        age: 20,
        position: "Hậu vệ",
        currentClub: "Ajax",
        image: "hato.jpg",
        value: "40M £",
        rating: 86,
        stats: { pace: 84, tech: 83, phys: 82 },
        targets: "Arsenal, Liverpool, Chelsea",
        note: "Hậu vệ lệch trái đa năng, chơi điềm tĩnh, đọc tình huống tốt và triển khai bóng mượt mà từ tuyến dưới."
    },
    {
        id: 4,
        name: "Diogo Costa",
        age: 27,
        position: "Thủ môn",
        currentClub: "FC Porto",
        image: "costa.jpg",
        value: "45M £",
        rating: 88,
        stats: { pace: 72, tech: 86, phys: 85 },
        targets: "Man City, Man Utd",
        note: "Phản xạ xuất thần trên vạch vôi, bắt phạt đền ấn tượng và chơi chân tốt như một hậu vệ quét."
    }
];

const storedScouts = JSON.parse(localStorage.getItem('epl_scouts_data'));
let scoutsData = Array.isArray(storedScouts)
    ? storedScouts.map(item => {
        const def = defaultScoutsData.find(d => d.id === item.id);
        return { ...item, image: item.image || (def ? def.image : '') };
    })
    : defaultScoutsData;
let currentScoutPos = 'all';

let activeArticleId = 0;
let savedArticleIds = JSON.parse(localStorage.getItem('epl_saved_articles')) || [0, 1];

// ================= PHÁT VIDEO HIGHLIGHT & MODAL BÀI VIẾT (CÓ KHÓA VIP) =================
function getVideoEmbedHtml(videoUrl) {
    if (!videoUrl) return '';
    const url = videoUrl.trim();

    const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    if (ytMatch) {
        return `
            <div class="modal-video-title">▶ Video Highlight Trận Đấu</div>
            <iframe src="https://www.youtube.com/embed/${ytMatch[1]}" allowfullscreen></iframe>
        `;
    }

    return `
        <div class="modal-video-title">▶ Video Highlight Trận Đấu</div>
        <video controls preload="metadata">
            <source src="${url}" type="video/mp4">
            Trình duyệt của bạn không hỗ trợ phát video.
        </video>
    `;
}

function openArticle(id) {
    const art = newsData.find(item => item.id === id);
    const modal = document.getElementById('articleModal');
    if (!art || !modal) return;

    activeArticleId = id;
    document.getElementById('modalTag').innerHTML =
        `${art.cat} • ${art.club} ${art.isVip ? `<span class="vip-article-badge">👑 VIP</span>` : ''}`;
    document.getElementById('modalTitle').innerText = art.title;
    document.getElementById('modalMeta').innerText = art.meta;

    const coverImg = document.getElementById('modalCover');
    const videoBox = document.getElementById('modalVideoBox');
    const bodyEl = document.getElementById('modalBody');

    const lockedForUser = Boolean(art.isVip) && !canReadVip();

    if (lockedForUser) {
        if (videoBox) {
            videoBox.innerHTML = '';
            videoBox.style.display = 'none';
        }
        if (coverImg) {
            coverImg.src = art.image;
            coverImg.style.display = 'block';
        }
        bodyEl.innerHTML = `
            <p style="font-weight:600; color:#444;">${art.excerpt}</p>
            <div class="vip-lock-box">
                <div style="font-size:32px; margin-bottom:6px;">👑</div>
                <h4>Nội dung phân tích chuyên sâu dành riêng cho Thành viên VIP</h4>
                <p>Tài khoản hiện tại của bạn chưa có quyền đọc bài viết VIP. Hãy đăng nhập bằng tài khoản <b>Thành viên VIP</b>, <b>Biên tập viên</b> hoặc <b>Quản trị viên</b> để mở khóa toàn bộ nội dung và video độc quyền.</p>
                <button type="button" class="btn-save-profile" onclick="closeModal(); openAuthModal();">
                    🔐 Đăng nhập / Chuyển sang tài khoản VIP
                </button>
            </div>
        `;
    } else {
        if (art.video && videoBox) {
            if (coverImg) coverImg.style.display = 'none';
            videoBox.innerHTML = getVideoEmbedHtml(art.video);
            videoBox.style.display = 'block';
        } else {
            if (videoBox) {
                videoBox.innerHTML = '';
                videoBox.style.display = 'none';
            }
            if (coverImg) {
                coverImg.src = art.image;
                coverImg.style.display = 'block';
            }
        }
        bodyEl.innerHTML = art.content;
    }

    const commentNameInput = document.getElementById('commentName');
    if (commentNameInput && currentUser && !commentNameInput.value) {
        commentNameInput.value = currentUser.name;
    }

    updateBookmarkButton();
    renderComments(art);
    modal.style.display = 'flex';
}

function updateBookmarkButton() {
    const btn = document.getElementById('modalBookmarkBtn');
    if (!btn) return;
    const isSaved = savedArticleIds.includes(activeArticleId);
    btn.innerText = isSaved ? "✔ Đã lưu bài viết" : "🔖 Lưu bài viết";
    btn.classList.toggle('saved', isSaved);
}

function toggleSaveCurrentArticle() {
    if (savedArticleIds.includes(activeArticleId)) {
        savedArticleIds = savedArticleIds.filter(id => id !== activeArticleId);
    } else {
        savedArticleIds.push(activeArticleId);
    }
    localStorage.setItem('epl_saved_articles', JSON.stringify(savedArticleIds));
    updateBookmarkButton();
    renderSavedArticles();
}

function renderComments(art) {
    const listEl = document.getElementById('commentList');
    if (!listEl) return;
    if (art.comments.length === 0) {
        listEl.innerHTML = `<p style="font-size:13px; color:#777;">Chưa có bình luận nào. Hãy là người đầu tiên bình luận!</p>`;
        return;
    }
    listEl.innerHTML = art.comments.map(c => `
        <div class="comment-item">
            <div class="comment-author">${c.author}</div>
            <div style="font-size:14px; margin-top:4px;">${c.text}</div>
        </div>
    `).join('');
}

function addComment(e) {
    e.preventDefault();
    const nameInput = document.getElementById('commentName');
    const textInput = document.getElementById('commentText');
    if (!nameInput.value.trim() || !textInput.value.trim()) return;

    const art = newsData.find(item => item.id === activeArticleId);
    if (art) {
        art.comments.unshift({
            author: nameInput.value.trim(),
            text: textInput.value.trim()
        });
        localStorage.setItem('epl_admin_news', JSON.stringify(newsData));
        renderComments(art);
        renderHomeNews();
        renderAllNews(newsData);
        renderUserComments();
        textInput.value = '';
    }
}

function closeModal() {
    const modal = document.getElementById('articleModal');
    const videoBox = document.getElementById('modalVideoBox');
    if (videoBox) videoBox.innerHTML = '';
    if (modal) modal.style.display = 'none';
}

// ================= THANH TỶ SỐ & CHI TIẾT TRẬN ĐẤU =================
function renderHomeScoreTicker() {
    const tickerEl = document.getElementById('homeScoreTicker');
    if (!tickerEl || !schedules.v12) return;

    const allMatches = schedules.v12.flatMap(g => g.matches).slice(0, 5);
    tickerEl.innerHTML = allMatches.map(m => `
        <div class="score-pill" onclick="openMatchDetail('${m.home}', '${m.away}')">
            ${getClubLogoHtml(m.home, 18)}
            <span>${m.home}</span>
            <span style="background:var(--pl-purple); color:var(--pl-green); padding:3px 8px; border-radius:5px; font-weight:800;">${m.result}</span>
            <span>${m.away}</span>
            ${getClubLogoHtml(m.away, 18)}
            ${m.played ? `<b style="color:var(--pl-pink)">FT</b>` : ''}
        </div>
    `).join('');
}

function openMatchDetail(homeName, awayName) {
    const modal = document.getElementById('matchModal');
    const body = document.getElementById('matchModalBody');
    if (!modal || !body) return;

    let foundMatch = null;
    let foundDate = "Vòng 12 • Premier League";

    Object.values(schedules).forEach(groups => {
        groups.forEach(g => {
            const m = g.matches.find(item => item.home === homeName && item.away === awayName);
            if (m) {
                foundMatch = m;
                foundDate = g.date;
            }
        });
    });

    const match = foundMatch || { home: homeName, away: awayName, result: "VS", played: false, stadium: "Premier League" };
    const detail = matchDetailsData[`${homeName}-${awayName}`] || {
        round: "Premier League 2026/27",
        date: foundDate,
        stadium: match.stadium,
        referee: "Đang cập nhật",
        homeEvents: [],
        awayEvents: [],
        stats: null
    };

    const renderStatRow = (label, homeVal, awayVal, suffix = '') => {
        const total = (homeVal + awayVal) || 1;
        const homePct = Math.round((homeVal / total) * 100);
        const awayPct = 100 - homePct;
        return `
            <div class="match-stat-row">
                <div class="match-stat-labels">
                    <span>${homeVal}${suffix}</span>
                    <span style="color:var(--text-muted); font-weight:600;">${label}</span>
                    <span>${awayVal}${suffix}</span>
                </div>
                <div class="match-stat-bar">
                    <div class="match-stat-home" style="width:${homePct}%"></div>
                    <div class="match-stat-away" style="width:${awayPct}%"></div>
                </div>
            </div>
        `;
    };

    body.innerHTML = `
        <div class="match-detail-header">
            <div class="match-detail-round">${detail.round}</div>
            <div class="match-detail-scoreboard">
                <div class="match-detail-team">
                    ${getClubLogoHtml(match.home, 54)}
                    <span>${match.home}</span>
                </div>
                <div>
                    <div class="match-detail-score">${match.result}</div>
                    <span class="match-detail-status">${match.played ? 'KẾT THÚC (FT)' : 'SẮP DIỄN RA'}</span>
                </div>
                <div class="match-detail-team">
                    ${getClubLogoHtml(match.away, 54)}
                    <span>${match.away}</span>
                </div>
            </div>
        </div>

        <div class="match-detail-meta">
            <span>📅 ${detail.date}</span>
            <span>🏟️ ${match.stadium}</span>
            <span>🏁 Trọng tài: ${detail.referee}</span>
        </div>

        ${match.played && detail.stats ? `
            <div class="match-events-box">
                <div class="match-events-col">
                    <h5>Diễn biến ${match.home}</h5>
                    <ul>${detail.homeEvents.map(ev => `<li>${ev}</li>`).join('') || '<li>Không có sự kiện</li>'}</ul>
                </div>
                <div class="match-events-col">
                    <h5>Diễn biến ${match.away}</h5>
                    <ul>${detail.awayEvents.map(ev => `<li>${ev}</li>`).join('') || '<li>Không có sự kiện</li>'}</ul>
                </div>
            </div>

            <h4 style="color:var(--pl-purple); margin-bottom:12px; font-size:15px;">Thống kê chuyên môn</h4>
            ${renderStatRow('Kiểm soát bóng', detail.stats.possession[0], detail.stats.possession[1], '%')}
            ${renderStatRow('Tổng số cú sút', detail.stats.shots[0], detail.stats.shots[1])}
            ${renderStatRow('Sút trúng đích', detail.stats.onTarget[0], detail.stats.onTarget[1])}
            ${renderStatRow('Phạt góc', detail.stats.corners[0], detail.stats.corners[1])}
        ` : `
            <div style="text-align:center; padding:18px; background:var(--bg-light); border-radius:10px; color:var(--text-muted); font-size:14px;">
                Trận đấu chưa diễn ra. Thống kê trực tiếp và diễn biến bàn thắng sẽ được cập nhật ngay khi bóng lăn.
            </div>
        `}
    `;

    modal.style.display = 'flex';
}

function closeMatchModal() {
    const modal = document.getElementById('matchModal');
    if (modal) modal.style.display = 'none';
}

// ================= TRANG CHỦ =================
function renderHomeHero() {
    const heroImg = document.getElementById('heroImg');
    const heroBadge = document.getElementById('heroBadge');
    const heroTitle = document.getElementById('heroTitle');
    const heroMeta = document.getElementById('heroMeta');
    const heroCard = document.getElementById('heroCard');
    if (!heroCard || newsData.length === 0) return;

    const mainArt = newsData[0];
    heroCard.setAttribute('onclick', `openArticle(${mainArt.id})`);
    if (heroImg) heroImg.src = mainArt.image;
    if (heroBadge) heroBadge.innerText = (mainArt.video ? "▶ Video Highlight • " : "") + mainArt.cat + " • " + mainArt.club;
    if (heroTitle) heroTitle.innerText = mainArt.title;
    if (heroMeta) heroMeta.innerText = `${mainArt.meta} • ${mainArt.comments.length} bình luận`;
}

function renderHomeNews(clubFilter = 'all') {
    const grid = document.getElementById('homeNewsGrid');
    if (!grid) return;

    const filtered = clubFilter === 'all'
        ? newsData.slice(1, 5)
        : newsData.filter(item => item.club.toLowerCase() === clubFilter.toLowerCase());

    grid.innerHTML = filtered.map(art => `
        <article class="news-card" onclick="openArticle(${art.id})">
            <div class="news-thumb-img">
                <img src="${art.image}" alt="${art.title}">
                <span class="news-club-badge">${getClubLogoHtml(art.club, 16)}<span>${art.club}</span></span>
                ${art.video ? `<span class="video-pill-badge">▶ Video</span>` : ''}
            </div>
            <div class="news-body">
                <div>
                    <div class="news-tag">
                        ${art.cat}
                        ${art.isVip ? `<span class="vip-article-badge">👑 VIP</span>` : ''}
                    </div>
                    <h3 class="news-title">${art.title}</h3>
                    <p class="news-excerpt">${art.excerpt}</p>
                </div>
                <div class="news-footer">
                    <span>${art.meta}</span>
                    <span>💬 ${art.comments.length}</span>
                </div>
            </div>
        </article>
    `).join('');
}

function filterHomeByClub(club, btn) {
    document.querySelectorAll('.club-pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    renderHomeNews(club);
}

let isTableExpanded = false;

function renderMiniStandings() {
    const tbody = document.getElementById('miniStandingsBody');
    if (!tbody) return;
    const list = isTableExpanded ? clubsData : clubsData.slice(0, 6);
    tbody.innerHTML = list.map(c => {
        const gd = c.gf - c.ga;
        const pts = c.w * 3 + c.d;
        return `
            <tr class="${c.zone}">
                <td><b>${c.pos}</b></td>
                <td class="team">
                    <div class="club-cell-mini">
                        ${getClubLogoHtml(c, 22)}
                        <span>${c.short}</span>
                    </div>
                </td>
                <td>${c.p}</td>
                <td>${gd > 0 ? '+' + gd : gd}</td>
                <td><b>${pts}</b></td>
            </tr>
        `;
    }).join('');
}

function toggleMiniStandings() {
    isTableExpanded = !isTableExpanded;
    const btn = document.getElementById('toggleTableBtn');
    if (btn) {
        btn.innerText = isTableExpanded ? "Thu gọn về Top 6 ▲" : "Mở rộng đủ 20 đội ▼";
    }
    renderMiniStandings();
}

// ================= TRANG TIN TỨC =================
let currentCat = 'all';

function renderAllNews(list) {
    const container = document.getElementById('newsContainer');
    if (!container) return;
    container.innerHTML = list.map(item => `
        <article class="news-card" onclick="openArticle(${item.id})">
            <div class="news-thumb-img">
                <img src="${item.image}" alt="${item.title}">
                <span class="news-club-badge">${getClubLogoHtml(item.club, 16)}<span>${item.club}</span></span>
                ${item.video ? `<span class="video-pill-badge">▶ Video</span>` : ''}
            </div>
            <div class="news-body">
                <div>
                    <div class="news-tag">
                        ${item.cat}
                        ${item.isVip ? `<span class="vip-article-badge">👑 VIP</span>` : ''}
                    </div>
                    <h3 class="news-title">${item.title}</h3>
                    <p class="news-excerpt">${item.excerpt}</p>
                </div>
                <div class="news-footer">
                    <span>${item.meta}</span>
                    <span>💬 ${item.comments.length}</span>
                </div>
            </div>
        </article>
    `).join('');
}

function filterNews(cat, btn) {
    currentCat = cat;
    document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    searchNews();
}

function searchNews() {
    const input = document.getElementById('searchInput');
    const keyword = input ? input.value.toLowerCase() : '';
    const filtered = newsData.filter(item => {
        const matchCat =
            currentCat === 'all' ||
            (currentCat === 'video'
                ? Boolean(item.video)
                : currentCat === 'vip'
                    ? Boolean(item.isVip)
                    : item.cat === currentCat);
        const matchText = item.title.toLowerCase().includes(keyword) || item.club.toLowerCase().includes(keyword);
        return matchCat && matchText;
    });
    renderAllNews(filtered);
}

// ================= TRANG LỊCH THI ĐẤU =================
function switchRound(roundKey, btn) {
    document.querySelectorAll('.round-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderSchedule(roundKey);
}

function renderSchedule(roundKey) {
    const container = document.getElementById('scheduleContainer');
    if (!container) return;
    container.innerHTML = schedules[roundKey].map(group => `
        <div class="date-group">
            <div class="date-header">${group.date}</div>
            ${group.matches.map(m => `
                <div class="match-row">
                    <div class="team-home">
                        <span>${m.home}</span>
                        ${getClubLogoHtml(m.home, 28)}
                    </div>
                    <div class="${m.played ? 'score-box' : 'time-box'}">${m.result}</div>
                    <div class="team-away">
                        ${getClubLogoHtml(m.away, 28)}
                        <span>${m.away}</span>
                    </div>
                    <div class="stadium">${m.stadium}</div>
                </div>
            `).join('')}
        </div>
    `).join('');
}

// ================= TRANG BẢNG XẾP HẠNG =================
function renderStandings() {
    const tbody = document.getElementById('standingsBody');
    if (!tbody) return;
    tbody.innerHTML = clubsData.map(c => {
        const gd = c.gf - c.ga;
        const pts = c.w * 3 + c.d;
        const formHtml = c.form.map(f => `<span class="f-${f.toLowerCase()}">${f}</span>`).join('');
        return `
            <tr class="${c.zone}">
                <td><b>${c.pos}</b></td>
                <td class="club">
                    <div class="club-cell">
                        ${getClubLogoHtml(c, 28)}
                        <span>${c.name}</span>
                    </div>
                </td>
                <td>${c.p}</td>
                <td>${c.w}</td>
                <td>${c.d}</td>
                <td>${c.l}</td>
                <td>${c.gf}</td>
                <td>${c.ga}</td>
                <td>${gd > 0 ? '+' + gd : gd}</td>
                <td><b style="color:var(--pl-purple); font-size:15px;">${pts}</b></td>
                <td><div class="form-badges">${formHtml}</div></td>
            </tr>
        `;
    }).join('');
}

// ================= TRANG ĐỘI BÓNG =================
function renderClubs() {
    const grid = document.getElementById('clubsGrid');
    if (!grid) return;
    const sortedClubs = [...clubsData].sort((a, b) => a.name.localeCompare(b.name));
    grid.innerHTML = sortedClubs.map(t => `
        <div class="club-card" style="border-top-color: ${t.color}">
            <div class="club-top">
                <div class="club-crest-wrap">
                    ${getClubLogoHtml(t, 64)}
                </div>
                <div class="club-name">${t.name}</div>
                <div class="club-nick">${t.nick}</div>
            </div>
            <div class="club-info">
                <p><span>Sân nhà:</span> <b>${t.stadium}</b></p>
                <p><span>HLV trưởng:</span> <b>${t.coach}</b></p>
            </div>
        </div>
    `).join('');
}

// ================= TRANG TUYỂN TRẠCH VIÊN =================
function getScoutAvatarHtml(s) {
    const initials = s.name
        .split(' ')
        .filter(Boolean)
        .slice(-2)
        .map(w => w[0].toUpperCase())
        .join('') || 'PL';

    if (!s.image) {
        return `
            <div class="scout-avatar-wrap">
                <div class="scout-avatar-fallback">${initials}</div>
            </div>
        `;
    }

    return `
        <div class="scout-avatar-wrap">
            <img src="${s.image}" alt="${s.name}"
                 onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
            <div class="scout-avatar-fallback" style="display:none;">${initials}</div>
        </div>
    `;
}

function renderScouts(list) {
    const container = document.getElementById('scoutContainer');
    if (!container) return;

    if (list.length === 0) {
        container.innerHTML = `<p style="color:#777; font-size:14px;">Không tìm thấy hồ sơ cầu thủ phù hợp.</p>`;
        return;
    }

    container.innerHTML = list.map(s => `
        <div class="scout-card">
            <div>
                <div class="scout-header">
                    <div class="scout-player-left">
                        ${getScoutAvatarHtml(s)}
                        <div>
                            <span class="scout-pos">${s.position}</span>
                            <div class="scout-name">${s.name} (${s.age})</div>
                            <div class="scout-sub">CLB hiện tại: <b>${s.currentClub}</b></div>
                        </div>
                    </div>
                    <div class="scout-rating-box">
                        <b>${s.rating}</b>
                        <span>Tiềm năng</span>
                    </div>
                </div>

                <div class="scout-bars">
                    <div class="stat-bar-row">
                        <span>Tốc độ</span>
                        <div class="stat-track"><div class="stat-fill" style="width:${s.stats.pace}%"></div></div>
                        <span>${s.stats.pace}</span>
                    </div>
                    <div class="stat-bar-row">
                        <span>Kỹ thuật</span>
                        <div class="stat-track"><div class="stat-fill" style="width:${s.stats.tech}%"></div></div>
                        <span>${s.stats.tech}</span>
                    </div>
                    <div class="stat-bar-row">
                        <span>Thể chất</span>
                        <div class="stat-track"><div class="stat-fill" style="width:${s.stats.phys}%"></div></div>
                        <span>${s.stats.phys}</span>
                    </div>
                </div>

                <div class="scout-note">${s.note}</div>
            </div>

            <div>
                <div class="scout-footer">
                    <span class="scout-targets">👀 ${s.targets}</span>
                    <span class="fee-badge">${s.value}</span>
                </div>
                <div class="scout-actions">
                    <button type="button" class="btn-scout-edit" onclick="editScoutReport(${s.id})">✏️ Sửa</button>
                    <button type="button" class="btn-scout-del" onclick="deleteScoutReport(${s.id})">🗑️ Xóa</button>
                </div>
            </div>
        </div>
    `).join('');
}

function filterScouts(pos, btn) {
    currentScoutPos = pos;
    document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    searchScouts();
}

function searchScouts() {
    const input = document.getElementById('scoutSearchInput');
    const keyword = input ? input.value.toLowerCase() : '';
    const filtered = scoutsData.filter(s => {
        const matchPos = currentScoutPos === 'all' || s.position === currentScoutPos;
        const matchText =
            s.name.toLowerCase().includes(keyword) ||
            s.currentClub.toLowerCase().includes(keyword) ||
            s.targets.toLowerCase().includes(keyword);
        return matchPos && matchText;
    });
    renderScouts(filtered);
}

function editScoutReport(id) {
    const scout = scoutsData.find(s => s.id === id);
    if (!scout) return;

    document.getElementById('scoutEditId').value = scout.id;
    document.getElementById('scoutPlayerName').value = scout.name;
    document.getElementById('scoutPosition').value = scout.position;
    document.getElementById('scoutAge').value = scout.age;
    document.getElementById('scoutCurrentClub').value = scout.currentClub;
    document.getElementById('scoutValue').value = scout.value;
    document.getElementById('scoutTargetClubs').value = scout.targets;
    document.getElementById('scoutRating').value = scout.rating;
    document.getElementById('scoutImage').value = scout.image || '';
    document.getElementById('scoutNote').value = scout.note;

    const titleEl = document.getElementById('scoutFormTitle');
    const submitBtn = document.getElementById('scoutSubmitBtn');
    const cancelBtn = document.getElementById('scoutCancelBtn');

    if (titleEl) titleEl.innerText = 'Chỉnh sửa hồ sơ cầu thủ';
    if (submitBtn) submitBtn.innerText = '✔ Cập nhật hồ sơ';
    if (cancelBtn) cancelBtn.style.display = 'block';

    const formEl = document.getElementById('scoutForm');
    if (formEl) formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    document.getElementById('scoutPlayerName').focus();
}

function cancelEditScout() {
    const formEl = document.getElementById('scoutForm');
    if (formEl) formEl.reset();

    const editIdInput = document.getElementById('scoutEditId');
    if (editIdInput) editIdInput.value = '';

    const titleEl = document.getElementById('scoutFormTitle');
    const submitBtn = document.getElementById('scoutSubmitBtn');
    const cancelBtn = document.getElementById('scoutCancelBtn');

    if (titleEl) titleEl.innerText = 'Gửi báo cáo tuyển trạch';
    if (submitBtn) submitBtn.innerText = '+ Lưu báo cáo tuyển trạch';
    if (cancelBtn) cancelBtn.style.display = 'none';
}

function deleteScoutReport(id) {
    if (!confirm('Bạn có chắc chắn muốn xóa hồ sơ cầu thủ này?')) return;

    const editIdInput = document.getElementById('scoutEditId');
    if (editIdInput && Number(editIdInput.value) === id) {
        cancelEditScout();
    }

    scoutsData = scoutsData.filter(s => s.id !== id);
    localStorage.setItem('epl_scouts_data', JSON.stringify(scoutsData));
    searchScouts();
}

function addScoutReport(e) {
    e.preventDefault();
    const editIdVal = document.getElementById('scoutEditId') ? document.getElementById('scoutEditId').value : '';
    const ratingVal = parseInt(document.getElementById('scoutRating').value, 10);
    const imageInput = document.getElementById('scoutImage');

    const payload = {
        name: document.getElementById('scoutPlayerName').value.trim(),
        age: parseInt(document.getElementById('scoutAge').value, 10),
        position: document.getElementById('scoutPosition').value,
        currentClub: document.getElementById('scoutCurrentClub').value.trim(),
        image: imageInput ? imageInput.value.trim() : '',
        value: document.getElementById('scoutValue').value.trim(),
        rating: ratingVal,
        stats: {
            pace: Math.min(99, ratingVal - 2),
            tech: ratingVal,
            phys: Math.max(65, ratingVal - 4)
        },
        targets: document.getElementById('scoutTargetClubs').value.trim(),
        note: document.getElementById('scoutNote').value.trim()
    };

    const msg = document.getElementById('scoutSaveMsg');

    if (editIdVal) {
        const idx = scoutsData.findIndex(s => s.id === Number(editIdVal));
        if (idx !== -1) {
            scoutsData[idx] = { ...scoutsData[idx], ...payload };
        }
        cancelEditScout();
        if (msg) msg.innerText = '✔ Đã cập nhật hồ sơ cầu thủ!';
    } else {
        scoutsData.unshift({ id: Date.now(), ...payload });
        e.target.reset();
        if (msg) msg.innerText = '✔ Đã thêm cầu thủ vào danh sách!';
    }

    localStorage.setItem('epl_scouts_data', JSON.stringify(scoutsData));
    searchScouts();

    if (msg) {
        msg.style.display = 'block';
        setTimeout(() => { msg.style.display = 'none'; }, 2500);
    }
}

// ================= TÌM KIẾM TOÀN TRANG (GLOBAL SEARCH) =================
function initGlobalSearch() {
    const globalInput = document.getElementById('globalSearchInput');
    const dropdown = document.getElementById('searchDropdown');
    if (!globalInput || !dropdown) return;

    globalInput.addEventListener('input', function () {
        const keyword = this.value.trim().toLowerCase();
        if (!keyword) {
            dropdown.style.display = 'none';
            return;
        }

        const results = newsData.filter(item =>
            item.title.toLowerCase().includes(keyword) ||
            item.club.toLowerCase().includes(keyword) ||
            item.cat.toLowerCase().includes(keyword)
        );

        if (results.length === 0) {
            dropdown.innerHTML = `<div class="search-empty">Không tìm thấy bài viết phù hợp</div>`;
        } else {
            dropdown.innerHTML = results.map(item => `
                <div class="search-item" onclick="selectSearchResult(${item.id})">
                    <div class="search-item-meta">${item.club.toUpperCase()} • ${item.cat} ${item.isVip ? '• 👑 VIP' : ''}</div>
                    <div class="search-item-title">${item.title}</div>
                </div>
            `).join('');
        }
        dropdown.style.display = 'block';
    });

    globalInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') submitGlobalSearch();
    });

    document.addEventListener('click', function (e) {
        if (!e.target.closest('.nav-search')) dropdown.style.display = 'none';
    });
}

function selectSearchResult(id) {
    const dropdown = document.getElementById('searchDropdown');
    if (dropdown) dropdown.style.display = 'none';
    openArticle(id);
}

function submitGlobalSearch() {
    const globalInput = document.getElementById('globalSearchInput');
    if (!globalInput) return;
    const keyword = globalInput.value.trim();
    if (!keyword) return;

    const pageSearchInput = document.getElementById('searchInput');
    if (pageSearchInput) {
        pageSearchInput.value = keyword;
        searchNews();
        document.getElementById('searchDropdown').style.display = 'none';
    } else {
        window.location.href = `tintuc.html?q=${encodeURIComponent(keyword)}`;
    }
}

function applyUrlSearchQuery() {
    const params = new URLSearchParams(window.location.search);
    const query = params.get('q');
    const pageSearchInput = document.getElementById('searchInput');
    if (query && pageSearchInput) {
        pageSearchInput.value = query;
        searchNews();
    }
}

// ================= ĐỒNG BỘ NAVBAR & TRANG NGƯỜI DÙNG =================
function syncNavbarUser() {
    const nameEl = document.getElementById('navUserName');
    const avatarEl = document.getElementById('navUserAvatar');
    const roleEl = document.getElementById('navUserRoleBadge');
    const btnEl = document.getElementById('navUserBtn');
    const topAdminLink = document.getElementById('topAdminLink');

    if (topAdminLink) {
        topAdminLink.style.display = canAccessCms() ? 'inline-block' : 'none';
    }

    if (!nameEl || !avatarEl) return;

    if (window.location.pathname.includes('nguoidung.html') && btnEl) {
        btnEl.classList.add('active');
    }

    if (currentUser && currentUser.name) {
        nameEl.innerText = currentUser.name;
        const initials = currentUser.name
            .split(' ')
            .filter(Boolean)
            .slice(-2)
            .map(w => w[0].toUpperCase())
            .join('');
        avatarEl.innerText = initials || 'PL';

        if (roleEl) {
            const rInfo = roleMetaMap[currentUser.role] || roleMetaMap.user;
            roleEl.innerText = rInfo.badge;
            roleEl.style.background = rInfo.bg;
            roleEl.style.color = rInfo.color;
            roleEl.style.display = 'inline-block';
        }
    } else {
        nameEl.innerText = "Đăng nhập";
        avatarEl.innerText = "?";
        if (roleEl) roleEl.style.display = 'none';
    }
}

function initProfilePage() {
    const clubSelect = document.getElementById('inputFavClub');
    if (!clubSelect) return;

    clubSelect.innerHTML = clubsData
        .map(c => `<option value="${c.name}">${c.name}</option>`)
        .join('');

    if (currentUser) {
        document.getElementById('inputFullName').value = currentUser.name;
        document.getElementById('inputEmail').value = currentUser.email;
        document.getElementById('inputFavClub').value = currentUser.favClub || "Arsenal";
        document.getElementById('inputPhone').value = currentUser.phone || '';
        document.getElementById('inputBio').value = currentUser.bio || '';
        updateProfileCardUI(currentUser.name, currentUser.email, currentUser.favClub || "Arsenal");
    } else {
        clubSelect.value = "Arsenal";
    }

    renderSavedArticles();
    renderUserComments();
}

function updateProfileCardUI(name, email, favClub) {
    document.getElementById('displayName').innerText = name;
    document.getElementById('displayEmail').innerText = email;
    const roleLabel = currentUser ? (roleMetaMap[currentUser.role]?.label || "Độc giả") : "Khách";
    document.getElementById('displayFavClub').innerText = `${roleLabel} • CLB: ${favClub}`;

    const initials = name
        .split(' ')
        .filter(Boolean)
        .slice(-2)
        .map(w => w[0].toUpperCase())
        .join('');
    document.getElementById('displayAvatar').innerText = initials || 'PL';
}

function saveUserProfile(e) {
    e.preventDefault();
    if (!currentUser) {
        openAuthModal();
        return;
    }

    currentUser.name = document.getElementById('inputFullName').value.trim();
    currentUser.email = document.getElementById('inputEmail').value.trim();
    currentUser.favClub = document.getElementById('inputFavClub').value;
    currentUser.phone = document.getElementById('inputPhone').value.trim();
    currentUser.bio = document.getElementById('inputBio').value.trim();

    const idx = usersList.findIndex(u => u.id === currentUser.id);
    if (idx !== -1) usersList[idx] = { ...currentUser };

    saveUsersState();
    updateProfileCardUI(currentUser.name, currentUser.email, currentUser.favClub);
    syncNavbarUser();

    const msg = document.getElementById('saveStatusMsg');
    msg.style.display = 'inline';
    setTimeout(() => { msg.style.display = 'none'; }, 2500);
}

function switchProfileTab(tabName, btn) {
    document.querySelectorAll('.profile-tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.profile-tab-content').forEach(c => c.classList.remove('active'));

    btn.classList.add('active');
    const target = document.getElementById('tab-' + tabName);
    if (target) target.classList.add('active');
}

function renderSavedArticles() {
    const container = document.getElementById('savedArticlesList');
    const countEl = document.getElementById('statSavedCount');
    if (!container) return;

    const list = newsData.filter(art => savedArticleIds.includes(art.id));
    if (countEl) countEl.innerText = list.length;

    if (list.length === 0) {
        container.innerHTML = `<p style="color:#777; font-size:14px;">Bạn chưa lưu bài viết nào.</p>`;
        return;
    }

    container.innerHTML = list.map(art => `
        <div class="saved-item">
            <div class="saved-item-left" onclick="openArticle(${art.id})">
                <img src="${art.image}" alt="${art.title}">
                <div>
                    <span class="news-tag">${art.cat} • ${art.club}</span>
                    <h4 style="font-size:15px; color:var(--pl-purple); margin:3px 0;">${art.title}</h4>
                    <span style="font-size:12px; color:#888;">${art.meta}</span>
                </div>
            </div>
            <button class="btn-remove-saved" onclick="removeSavedArticle(${art.id})">Bỏ lưu</button>
        </div>
    `).join('');
}

function removeSavedArticle(id) {
    savedArticleIds = savedArticleIds.filter(itemId => itemId !== id);
    localStorage.setItem('epl_saved_articles', JSON.stringify(savedArticleIds));
    renderSavedArticles();
}

function renderUserComments() {
    const container = document.getElementById('userCommentsList');
    const countEl = document.getElementById('statCommentCount');
    if (!container) return;

    const allComments = [];
    newsData.forEach(art => {
        art.comments.forEach(c => {
            allComments.push({ articleId: art.id, articleTitle: art.title, author: c.author, text: c.text });
        });
    });

    if (countEl) countEl.innerText = allComments.length;

    if (allComments.length === 0) {
        container.innerHTML = `<p style="color:#777; font-size:14px;">Chưa có bình luận nào được ghi nhận.</p>`;
        return;
    }

    container.innerHTML = allComments.map(c => `
        <div class="comment-item" style="cursor:pointer;" onclick="openArticle(${c.articleId})">
            <div style="font-size:12px; color:var(--pl-pink); font-weight:700; margin-bottom:4px;">
                Bài viết: ${c.articleTitle}
            </div>
            <div class="comment-author">${c.author}</div>
            <div style="font-size:14px; margin-top:4px;">${c.text}</div>
        </div>
    `).join('');
}

// ================= TRANG QUẢN TRỊ (ADMIN CMS + PHÂN QUYỀN) =================
let currentAdminRound = 'v12';

function switchAdminTab(tabName, btn) {
    document.querySelectorAll('.admin-nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));

    if (btn) btn.classList.add('active');
    const target = document.getElementById('admin-tab-' + tabName);
    if (target) target.classList.add('active');
}

function initAdminPage() {
    const wrapper = document.getElementById('adminMainWrapper');
    const denied = document.getElementById('adminAccessDenied');
    if (!wrapper || !denied) return;

    if (!canAccessCms()) {
        wrapper.style.display = 'none';
        denied.style.display = 'block';
        return;
    }

    wrapper.style.display = 'grid';
    denied.style.display = 'none';

    const isAdmin = currentUser.role === 'admin';
    const roleLabelEl = document.getElementById('adminCurrentRoleLabel');
    if (roleLabelEl) {
        roleLabelEl.innerText = isAdmin
            ? "Quản trị viên (Admin - Toàn quyền)"
            : "Biên tập viên (Editor - Quản lý bài viết & bình luận)";
    }

    const menuMatches = document.getElementById('adminMenuMatches');
    const menuUsers = document.getElementById('adminMenuUsers');
    const menuReset = document.getElementById('adminMenuReset');
    if (menuMatches) menuMatches.style.display = isAdmin ? 'block' : 'none';
    if (menuUsers) menuUsers.style.display = isAdmin ? 'block' : 'none';
    if (menuReset) menuReset.style.display = isAdmin ? 'block' : 'none';

    const clubSelect = document.getElementById('adminNewsClub');
    if (clubSelect) {
        clubSelect.innerHTML = clubsData
            .map(c => `<option value="${c.short}">${c.name}</option>`)
            .join('');
    }

    renderAdminDashboard();
    renderAdminNewsTable();
    renderAdminMatches('v12');
    renderAdminCommentsTable();
    renderAdminUsersTable();
}

function renderAdminDashboard() {
    const statNews = document.getElementById('adminStatNews');
    const statMatches = document.getElementById('adminStatMatches');
    const statComments = document.getElementById('adminStatComments');
    const statUsers = document.getElementById('adminStatUsers');
    const recentBody = document.getElementById('adminRecentNewsBody');
    if (!statNews) return;

    let totalMatches = 0;
    Object.values(schedules).forEach(groups => {
        groups.forEach(g => { totalMatches += g.matches.length; });
    });

    let totalComments = 0;
    newsData.forEach(n => { totalComments += n.comments.length; });

    statNews.innerText = newsData.length;
    statMatches.innerText = totalMatches;
    statComments.innerText = totalComments;
    if (statUsers) statUsers.innerText = usersList.length;

    if (recentBody) {
        recentBody.innerHTML = newsData.slice(0, 5).map(n => `
            <tr>
                <td><b>#${n.id}</b></td>
                <td>
                    ${n.title}
                    ${n.isVip ? '<span class="vip-article-badge">👑 VIP</span>' : ''}
                    ${n.video ? '<span style="color:var(--pl-pink); font-weight:800; margin-left:4px;">[▶ Video]</span>' : ''}
                </td>
                <td><span class="badge">${n.cat}</span></td>
                <td><b>${n.club}</b></td>
                <td>${n.comments.length}</td>
            </tr>
        `).join('');
    }
}

function renderAdminNewsTable() {
    const tbody = document.getElementById('adminAllNewsBody');
    if (!tbody || !currentUser) return;

    const isAdmin = currentUser.role === 'admin';

    tbody.innerHTML = newsData.map((n, index) => {
        const canModify = isAdmin || (n.authorEmail && n.authorEmail.toLowerCase() === currentUser.email.toLowerCase());
        return `
            <tr>
                <td><img src="${n.image}" class="admin-thumb" alt=""></td>
                <td>
                    <b>${n.title}</b>
                    ${index === 0 ? '<span style="display:inline-block; margin-left:6px; background:var(--pl-green); color:var(--pl-purple); font-size:11px; font-weight:800; padding:1px 6px; border-radius:4px;">📌 HERO</span>' : ''}
                    ${n.isVip ? '<span class="vip-article-badge">👑 VIP</span>' : ''}
                    ${n.video ? '<span style="display:inline-block; margin-left:6px; background:var(--pl-pink); color:#fff; font-size:11px; padding:1px 6px; border-radius:4px;">▶ Video</span>' : ''}
                    <br><span style="font-size:12px; color:#777;">${n.meta}</span>
                </td>
                <td>${n.cat}</td>
                <td><b>${n.club}</b></td>
                <td>
                    <div style="display:flex; gap:6px; white-space:nowrap;">
                        ${isAdmin && index !== 0 ? `<button type="button" class="btn-admin-pin" onclick="adminPinHero(${n.id})" title="Đưa lên tin chính Trang chủ">📌 Ghim Hero</button>` : ''}
                        ${canModify
                            ? `
                                <button type="button" class="btn-admin-sm" onclick="adminEditNews(${n.id})">✏️ Sửa</button>
                                <button type="button" class="btn-admin-del" onclick="adminDeleteNews(${n.id})">🗑️ Xóa</button>
                              `
                            : `<span style="font-size:12px; color:#999;">Chỉ xem (Bài của Admin)</span>`
                        }
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function adminPinHero(id) {
    if (!currentUser || currentUser.role !== 'admin') return;
    const idx = newsData.findIndex(n => n.id === id);
    if (idx > 0) {
        const [item] = newsData.splice(idx, 1);
        newsData.unshift(item);
        localStorage.setItem('epl_admin_news', JSON.stringify(newsData));
        renderAdminDashboard();
        renderAdminNewsTable();
    }
}

function adminEditNews(id) {
    const art = newsData.find(n => n.id === id);
    if (!art) return;

    const plainContent = art.content
        .replace(/<\/p>\s*(<br\s*\/?>\s*)*<p>/gi, '\n\n')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .trim();

    document.getElementById('adminNewsEditId').value = art.id;
    document.getElementById('adminNewsTitle').value = art.title;
    document.getElementById('adminNewsClub').value = art.club;
    document.getElementById('adminNewsCat').value = art.cat;
    document.getElementById('adminNewsImage').value = art.image;
    const videoInput = document.getElementById('adminNewsVideo');
    if (videoInput) videoInput.value = art.video || '';
    const accessSelect = document.getElementById('adminNewsAccess');
    if (accessSelect) accessSelect.value = art.isVip ? 'true' : 'false';
    document.getElementById('adminNewsExcerpt').value = art.excerpt;
    document.getElementById('adminNewsContent').value = plainContent;

    const titleEl = document.getElementById('adminNewsFormTitle');
    const submitBtn = document.getElementById('adminNewsSubmitBtn');
    const cancelBtn = document.getElementById('adminNewsCancelBtn');

    if (titleEl) titleEl.innerText = 'Chỉnh sửa bài viết';
    if (submitBtn) submitBtn.innerText = '✔ Cập nhật bài viết';
    if (cancelBtn) cancelBtn.style.display = 'inline-block';

    const formEl = document.getElementById('adminNewsForm');
    if (formEl) formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    document.getElementById('adminNewsTitle').focus();
}

function cancelEditNews() {
    const formEl = document.getElementById('adminNewsForm');
    if (formEl) formEl.reset();

    const editIdInput = document.getElementById('adminNewsEditId');
    if (editIdInput) editIdInput.value = '';

    const titleEl = document.getElementById('adminNewsFormTitle');
    const submitBtn = document.getElementById('adminNewsSubmitBtn');
    const cancelBtn = document.getElementById('adminNewsCancelBtn');

    if (titleEl) titleEl.innerText = 'Đăng bài viết tin tức mới';
    if (submitBtn) submitBtn.innerText = '+ Xuất bản bài viết';
    if (cancelBtn) cancelBtn.style.display = 'none';
}

function adminAddNews(e) {
    e.preventDefault();
    const editIdInput = document.getElementById('adminNewsEditId');
    const editIdVal = editIdInput ? editIdInput.value : '';

    const title = document.getElementById('adminNewsTitle').value.trim();
    const club = document.getElementById('adminNewsClub').value;
    const cat = document.getElementById('adminNewsCat').value;
    const image = document.getElementById('adminNewsImage').value.trim();
    const video = document.getElementById('adminNewsVideo') ? document.getElementById('adminNewsVideo').value.trim() : '';
    const isVip = document.getElementById('adminNewsAccess') ? document.getElementById('adminNewsAccess').value === 'true' : false;
    const excerpt = document.getElementById('adminNewsExcerpt').value.trim();
    const rawContent = document.getElementById('adminNewsContent').value.trim();

    const formattedContent = rawContent
        .split(/\n+/)
        .map(p => `<p>${p.trim()}</p>`)
        .join('<br>');

    const msg = document.getElementById('adminNewsMsg');

    if (editIdVal !== '') {
        const idx = newsData.findIndex(n => n.id === Number(editIdVal));
        if (idx !== -1) {
            newsData[idx] = {
                ...newsData[idx],
                cat,
                club,
                image,
                video,
                isVip,
                title,
                excerpt,
                content: formattedContent
            };
        }
        cancelEditNews();
        if (msg) msg.innerText = '✔ Đã cập nhật bài viết thành công!';
    } else {
        const newId = newsData.length > 0 ? Math.max(...newsData.map(n => n.id)) + 1 : 0;
        const authorName = currentUser ? currentUser.name : "Quản trị viên";
        const authorEmail = currentUser ? currentUser.email : "admin@plvn.vn";
        newsData.unshift({
            id: newId,
            cat,
            club,
            image,
            video,
            isVip,
            authorEmail,
            title,
            excerpt,
            meta: `${authorName} • Vừa xong`,
            content: formattedContent,
            comments: []
        });
        e.target.reset();
        if (msg) msg.innerText = '✔ Đã đăng bài viết thành công!';
    }

    localStorage.setItem('epl_admin_news', JSON.stringify(newsData));
    renderAdminDashboard();
    renderAdminNewsTable();
    renderAdminCommentsTable();

    if (msg) {
        msg.style.display = 'inline';
        setTimeout(() => { msg.style.display = 'none'; }, 2500);
    }
}

function adminDeleteNews(id) {
    if (!confirm('Bạn có chắc chắn muốn xóa bài viết này?')) return;

    const editIdInput = document.getElementById('adminNewsEditId');
    if (editIdInput && editIdInput.value !== '' && Number(editIdInput.value) === id) {
        cancelEditNews();
    }

    const idx = newsData.findIndex(n => n.id === id);
    if (idx !== -1) {
        newsData.splice(idx, 1);
        localStorage.setItem('epl_admin_news', JSON.stringify(newsData));
        renderAdminDashboard();
        renderAdminNewsTable();
        renderAdminCommentsTable();
    }
}

function switchAdminRound(roundKey, btn) {
    currentAdminRound = roundKey;
    btn.parentElement.querySelectorAll('.round-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderAdminMatches(roundKey);
}

function renderAdminMatches(roundKey) {
    const container = document.getElementById('adminMatchesContainer');
    if (!container) return;

    container.innerHTML = schedules[roundKey].map((group, gIdx) => `
        <div style="margin-bottom: 20px;">
            <div class="date-header" style="border-radius: 6px; margin-bottom: 10px;">${group.date}</div>
            ${group.matches.map((m, mIdx) => `
                <div class="admin-match-edit">
                    <div style="display:flex; align-items:center; justify-content:flex-end; gap:8px; font-weight:700;">
                        <span>${m.home}</span>
                        ${getClubLogoHtml(m.home, 24)}
                    </div>
                    <input type="text" class="admin-score-input" id="score-${roundKey}-${gIdx}-${mIdx}" value="${m.result}">
                    <div style="display:flex; align-items:center; justify-content:flex-start; gap:8px; font-weight:700;">
                        ${getClubLogoHtml(m.away, 24)}
                        <span>${m.away}</span>
                    </div>
                    <select class="admin-score-input" id="played-${roundKey}-${gIdx}-${mIdx}">
                        <option value="true" ${m.played ? 'selected' : ''}>Đã kết thúc</option>
                        <option value="false" ${!m.played ? 'selected' : ''}>Sắp diễn ra</option>
                    </select>
                    <button class="btn-admin-sm" onclick="adminSaveMatch('${roundKey}', ${gIdx}, ${mIdx})">Lưu</button>
                </div>
            `).join('')}
        </div>
    `).join('');
}

function adminSaveMatch(roundKey, gIdx, mIdx) {
    const resultVal = document.getElementById(`score-${roundKey}-${gIdx}-${mIdx}`).value.trim();
    const playedVal = document.getElementById(`played-${roundKey}-${gIdx}-${mIdx}`).value === 'true';

    schedules[roundKey][gIdx].matches[mIdx].result = resultVal;
    schedules[roundKey][gIdx].matches[mIdx].played = playedVal;

    localStorage.setItem('epl_admin_schedules', JSON.stringify(schedules));
    alert('Đã cập nhật trận đấu thành công!');
}

function renderAdminCommentsTable() {
    const tbody = document.getElementById('adminCommentsBody');
    if (!tbody) return;

    const rows = [];
    newsData.forEach(art => {
        art.comments.forEach((c, cIdx) => {
            rows.push(`
                <tr>
                    <td><b>${c.author}</b></td>
                    <td>${c.text}</td>
                    <td style="font-size:13px; color:var(--pl-purple);">${art.title}</td>
                    <td><button class="btn-admin-del" onclick="adminDeleteComment(${art.id}, ${cIdx})">Xóa</button></td>
                </tr>
            `);
        });
    });

    tbody.innerHTML = rows.length > 0
        ? rows.join('')
        : `<tr><td colspan="4" style="text-align:center; color:#777;">Chưa có bình luận nào.</td></tr>`;
}

function adminDeleteComment(articleId, commentIndex) {
    const art = newsData.find(n => n.id === articleId);
    if (art) {
        art.comments.splice(commentIndex, 1);
        localStorage.setItem('epl_admin_news', JSON.stringify(newsData));
        renderAdminCommentsTable();
        renderAdminDashboard();
    }
}

function renderAdminUsersTable() {
    const tbody = document.getElementById('adminUsersBody');
    if (!tbody) return;

    tbody.innerHTML = usersList.map(u => {
        const rInfo = roleMetaMap[u.role] || roleMetaMap.user;
        return `
            <tr>
                <td><b>${u.name}</b></td>
                <td>${u.email}</td>
                <td>${u.favClub || 'Arsenal'}</td>
                <td><span class="nav-role-pill" style="background:${rInfo.bg}; color:${rInfo.color};">${rInfo.label}</span></td>
                <td>
                    <select class="admin-score-input" style="width:165px;" onchange="adminChangeUserRole(${u.id}, this.value)">
                        <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>1. Quản trị viên (Admin)</option>
                        <option value="editor" ${u.role === 'editor' ? 'selected' : ''}>2. Biên tập viên (Editor)</option>
                        <option value="vip" ${u.role === 'vip' ? 'selected' : ''}>3. Thành viên VIP</option>
                        <option value="user" ${u.role === 'user' ? 'selected' : ''}>4. Độc giả thường</option>
                    </select>
                </td>
            </tr>
        `;
    }).join('');
}

function initAdminPage() {
    const clubSelect = document.getElementById('adminNewsClub');
    if (clubSelect) {
        clubSelect.innerHTML = clubsData
            .map(c => `<option value="${c.short}">${c.name}</option>`)
            .join('');
    }

    const wrapper = document.getElementById('adminMainWrapper');
    const denied = document.getElementById('adminAccessDenied');
    if (!wrapper || !denied) {
        renderAdminDashboard();
        renderAdminNewsTable();
        renderAdminMatches('v12');
        renderAdminCommentsTable();
        renderAdminUsersTable();
        return;
    }

    if (!canAccessCms()) {
        wrapper.style.display = 'none';
        denied.style.display = 'block';
        return;
    }
}

function resetDefaultData() {
    if (!confirm('Khôi phục toàn bộ tin tức, lịch thi đấu, tuyển trạch và danh sách tài khoản về mặc định ban đầu?')) return;
    localStorage.removeItem('epl_admin_news');
    localStorage.removeItem('epl_admin_schedules');
    localStorage.removeItem('epl_scouts_data');
    localStorage.removeItem('epl_users_list');
    localStorage.removeItem('epl_current_user');
    location.reload();
}

// ================= KHỞI CHẠY KHI TẢI TRANG =================
document.addEventListener('DOMContentLoaded', () => {
    injectAuthModal();
    renderHomeScoreTicker();
    renderHomeHero();
    renderHomeNews();
    renderMiniStandings();
    renderAllNews(newsData);
    renderSchedule('v12');
    renderStandings();
    renderClubs();
    renderScouts(scoutsData);
    initGlobalSearch();
    applyUrlSearchQuery();
    syncNavbarUser();
    initProfilePage();
    initAdminPage();
});