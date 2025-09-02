// Financial Freedom (FCF) App - Enhanced JavaScript
console.log('تم تحميل تطبيق Financial Freedom بنجاح مع ميزات محسنة!');

// متغيرات عامة
let userData = {
    fcfBalance: 1.00,
    usdBalance: 0.50,
    totalMined: 0.00,
    miningActive: false,
    miningStartTime: null,
    miningDuration: 3600000, // ساعة واحدة بالميلي ثانية
    stakedAmount: 0.00,
    earnedRewards: 0.0000,
    referralEarnings: 0.00,
    invitedFriends: 0,
    totalDeposits: 0.00,
    totalWithdrawals: 0.00,
    transactions: [],
    friends: [],
    settings: {
        darkMode: false,
        notifications: {
            mining: true,
            rewards: true,
            referrals: true
        },
        language: 'ar',
        twoFA: false
    },
    profile: {
        name: '',
        email: '',
        phone: ''
    }
};

// تحميل البيانات من التخزين المحلي
function loadUserData() {
    const savedData = localStorage.getItem('fcfUserData');
    if (savedData) {
        const parsed = JSON.parse(savedData);
        userData = { ...userData, ...parsed };
        
        // استعادة حالة التعدين إذا كان نشطاً
        if (userData.miningActive && userData.miningStartTime) {
            const elapsed = Date.now() - userData.miningStartTime;
            if (elapsed < userData.miningDuration) {
                startMiningTimer(userData.miningDuration - elapsed);
            } else {
                // انتهى وقت التعدين
                completeMining();
            }
        }
    }
    updateUI();
}

// حفظ البيانات في التخزين المحلي
function saveUserData() {
    localStorage.setItem('fcfUserData', JSON.stringify(userData));
}

// تحديث واجهة المستخدم
function updateUI() {
    // تحديث الرصيد في الهيدر
    document.getElementById('headerBalance').textContent = userData.fcfBalance.toFixed(2);
    
    // تحديث صفحة المحفظة
    const fcfBalanceElement = document.getElementById('fcfBalance');
    const usdBalanceElement = document.getElementById('usdBalance');
    if (fcfBalanceElement) fcfBalanceElement.textContent = `${userData.fcfBalance.toFixed(2)} FCF`;
    if (usdBalanceElement) usdBalanceElement.textContent = `$${userData.usdBalance.toFixed(2)}`;
    
    // تحديث الإحصائيات
    const totalMinedElement = document.getElementById('totalMined');
    if (totalMinedElement) totalMinedElement.textContent = userData.totalMined.toFixed(2);
    
    const totalMinedStatElement = document.getElementById('totalMinedStat');
    if (totalMinedStatElement) totalMinedStatElement.textContent = `${userData.totalMined.toFixed(2)} FCF`;
    
    // تحديث إحصائيات المحفظة
    const totalDepositsElement = document.getElementById('totalDeposits');
    const totalWithdrawalsElement = document.getElementById('totalWithdrawals');
    if (totalDepositsElement) totalDepositsElement.textContent = userData.totalDeposits.toFixed(2);
    if (totalWithdrawalsElement) totalWithdrawalsElement.textContent = userData.totalWithdrawals.toFixed(2);
    
    // تحديث إحصائيات الإحالة
    const referralEarningsElement = document.getElementById('referralEarnings');
    const invitedFriendsElement = document.getElementById('invitedFriends');
    if (referralEarningsElement) referralEarningsElement.textContent = userData.referralEarnings.toFixed(2);
    if (invitedFriendsElement) invitedFriendsElement.textContent = userData.invitedFriends;
    
    // تحديث إحصائيات الاستثمار
    const stakedAmountElement = document.getElementById('stakedAmount');
    const earnedRewardsElement = document.getElementById('earnedRewards');
    if (stakedAmountElement) stakedAmountElement.textContent = `${userData.stakedAmount.toFixed(2)} FCF`;
    if (earnedRewardsElement) earnedRewardsElement.textContent = `${userData.earnedRewards.toFixed(4)} FCF`;
    
    // تحديث قائمة المعاملات
    updateTransactionsList();
    
    // تحديث قائمة الأصدقاء
    updateFriendsList();
    
    // تحديث الإعدادات
    updateSettingsUI();
}

// التنقل بين الصفحات
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');
    
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetPage = item.getAttribute('data-page');
            
            // إزالة الفئة النشطة من جميع العناصر
            navItems.forEach(nav => nav.classList.remove('active'));
            pages.forEach(page => page.classList.remove('active'));
            
            // إضافة الفئة النشطة للعنصر المحدد
            item.classList.add('active');
            document.getElementById(targetPage).classList.add('active');
            
            // تأثير اهتزاز خفيف للهواتف
            if (navigator.vibrate) {
                navigator.vibrate(50);
            }
        });
    });
}

// وظائف التعدين
let miningInterval;
let miningTimer;

function initMining() {
    const miningBtn = document.getElementById('miningBtn');
    if (miningBtn) {
        miningBtn.addEventListener('click', toggleMining);
    }
}

function toggleMining() {
    if (userData.miningActive) {
        stopMining();
    } else {
        startMining();
    }
}

function startMining() {
    userData.miningActive = true;
    userData.miningStartTime = Date.now();
    
    const miningBtn = document.getElementById('miningBtn');
    miningBtn.innerHTML = '<i class="fas fa-stop"></i><span>إيقاف التعدين</span>';
    miningBtn.classList.add('active');
    
    startMiningTimer(userData.miningDuration);
    
    showToast('تم بدء التعدين بنجاح! 🎉', 'success');
    saveUserData();
}

function stopMining() {
    userData.miningActive = false;
    userData.miningStartTime = null;
    
    clearInterval(miningInterval);
    clearInterval(miningTimer);
    
    const miningBtn = document.getElementById('miningBtn');
    miningBtn.innerHTML = '<i class="fas fa-play"></i><span>بدء التعدين</span>';
    miningBtn.classList.remove('active');
    
    document.getElementById('miningTimer').textContent = '00:00';
    
    showToast('تم إيقاف التعدين', 'info');
    saveUserData();
}

function startMiningTimer(duration) {
    let timeLeft = duration;
    
    miningTimer = setInterval(() => {
        const minutes = Math.floor(timeLeft / 60000);
        const seconds = Math.floor((timeLeft % 60000) / 1000);
        
        document.getElementById('miningTimer').textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // تحديث شريط التقدم
        const progress = ((duration - timeLeft) / duration) * 360;
        const progressCircle = document.getElementById('progressCircle');
        if (progressCircle) {
            progressCircle.style.background = 
                `conic-gradient(var(--secondary-color) ${progress}deg, #1a2332 ${progress}deg)`;
        }
        
        timeLeft -= 1000;
        
        if (timeLeft < 0) {
            completeMining();
        }
    }, 1000);
    
    // إضافة FCF كل دقيقة
    miningInterval = setInterval(() => {
        const miningRate = 0.5 / 60; // 0.5 FCF per hour = 0.5/60 per minute
        userData.fcfBalance += miningRate;
        userData.totalMined += miningRate;
        userData.usdBalance = userData.fcfBalance * 0.5;
        
        updateUI();
        saveUserData();
    }, 60000); // كل دقيقة
}

function completeMining() {
    const minedAmount = 0.5;
    userData.fcfBalance += minedAmount;
    userData.totalMined += minedAmount;
    userData.usdBalance = userData.fcfBalance * 0.5;
    
    // إضافة معاملة جديدة
    addTransaction('تعدين مكتمل', minedAmount, 'mining');
    
    stopMining();
    showToast(`تم إكمال التعدين! حصلت على ${minedAmount} FCF 🎉`, 'success');
    
    // إشعار للمستخدم
    if (userData.settings.notifications.mining) {
        showNotification('تم إكمال التعدين!', `حصلت على ${minedAmount} FCF`);
    }
}

// وظائف النوافذ المنبثقة
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // تأثير اهتزاز خفيف
        if (navigator.vibrate) {
            navigator.vibrate(30);
        }
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

// إغلاق النوافذ عند النقر خارجها
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
});

// وظائف الاستثمار
function openStakeModal() {
    openModal('stakeModal');
    updateStakeModal();
}

function updateStakeModal() {
    const availableBalanceElement = document.getElementById('availableBalance');
    if (availableBalanceElement) {
        availableBalanceElement.textContent = `${userData.fcfBalance.toFixed(2)} FCF`;
    }
    
    const stakeAmountInput = document.getElementById('stakeAmount');
    if (stakeAmountInput) {
        stakeAmountInput.addEventListener('input', calculateProfits);
    }
}

function calculateProfits() {
    const amount = parseFloat(document.getElementById('stakeAmount').value) || 0;
    const annualRate = 0.12; // 12%
    
    const dailyProfit = (amount * annualRate) / 365;
    const monthlyProfit = (amount * annualRate) / 12;
    const yearlyProfit = amount * annualRate;
    
    document.getElementById('dailyProfit').textContent = `${dailyProfit.toFixed(4)} FCF`;
    document.getElementById('monthlyProfit').textContent = `${monthlyProfit.toFixed(4)} FCF`;
    document.getElementById('yearlyProfit').textContent = `${yearlyProfit.toFixed(4)} FCF`;
}

function confirmStake() {
    const amount = parseFloat(document.getElementById('stakeAmount').value);
    
    if (!amount || amount <= 0) {
        showToast('يرجى إدخال مبلغ صحيح', 'error');
        return;
    }
    
    if (amount > userData.fcfBalance) {
        showToast('الرصيد غير كافي', 'error');
        return;
    }
    
    userData.fcfBalance -= amount;
    userData.stakedAmount += amount;
    userData.usdBalance = userData.fcfBalance * 0.5;
    
    addTransaction('استثمار FCF', -amount, 'stake');
    
    closeModal('stakeModal');
    updateUI();
    saveUserData();
    
    showToast(`تم استثمار ${amount} FCF بنجاح! 🎉`, 'success');
    
    // بدء حساب الأرباح
    startStakingRewards();
}

function unstakeTokens() {
    if (userData.stakedAmount <= 0) {
        showToast('لا يوجد استثمار لسحبه', 'error');
        return;
    }
    
    const amount = userData.stakedAmount;
    userData.fcfBalance += amount;
    userData.stakedAmount = 0;
    userData.usdBalance = userData.fcfBalance * 0.5;
    
    addTransaction('سحب الاستثمار', amount, 'unstake');
    
    updateUI();
    saveUserData();
    
    showToast(`تم سحب ${amount} FCF من الاستثمار`, 'success');
}

function claimRewards() {
    if (userData.earnedRewards <= 0) {
        showToast('لا توجد أرباح لاستلامها', 'error');
        return;
    }
    
    const rewards = userData.earnedRewards;
    userData.fcfBalance += rewards;
    userData.earnedRewards = 0;
    userData.usdBalance = userData.fcfBalance * 0.5;
    
    addTransaction('أرباح الاستثمار', rewards, 'rewards');
    
    updateUI();
    saveUserData();
    
    showToast(`تم استلام ${rewards.toFixed(4)} FCF كأرباح! 🎉`, 'success');
}

// حساب أرباح الاستثمار
function startStakingRewards() {
    setInterval(() => {
        if (userData.stakedAmount > 0) {
            const dailyRate = 0.12 / 365; // 12% سنوياً / 365 يوم
            const dailyReward = userData.stakedAmount * dailyRate;
            const hourlyReward = dailyReward / 24;
            
            userData.earnedRewards += hourlyReward;
            updateUI();
            saveUserData();
        }
    }, 3600000); // كل ساعة
}

// وظائف المعاملات
function addTransaction(type, amount, category) {
    const transaction = {
        id: Date.now(),
        type: type,
        amount: amount,
        category: category,
        date: new Date().toLocaleDateString('ar-SA'),
        time: new Date().toLocaleTimeString('ar-SA')
    };
    
    userData.transactions.unshift(transaction);
    
    // الاحتفاظ بآخر 50 معاملة فقط
    if (userData.transactions.length > 50) {
        userData.transactions = userData.transactions.slice(0, 50);
    }
    
    updateTransactionsList();
}

function updateTransactionsList() {
    const transactionsList = document.getElementById('transactionsList');
    if (!transactionsList) return;
    
    if (userData.transactions.length === 0) {
        transactionsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-receipt"></i>
                <p>لا توجد معاملات بعد</p>
            </div>
        `;
        return;
    }
    
    transactionsList.innerHTML = userData.transactions.map(transaction => {
        const isPositive = transaction.amount > 0;
        const amountClass = isPositive ? 'var(--success-color)' : 'var(--warning-color)';
        const amountText = `${isPositive ? '+' : ''}${transaction.amount.toFixed(4)} FCF`;
        
        return `
            <div class="transaction-item" style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid rgba(255, 215, 0, 0.1);">
                <div>
                    <div style="color: var(--text-primary); font-weight: 600; margin-bottom: 4px;">${transaction.type}</div>
                    <div style="color: var(--text-secondary); font-size: 0.8rem;">${transaction.date}</div>
                </div>
                <div style="color: ${amountClass}; font-weight: 600;">${amountText}</div>
            </div>
        `;
    }).join('');
}

// وظائف الأصدقاء والإحالة
function updateFriendsList() {
    const friendsList = document.getElementById('friendsList');
    if (!friendsList) return;
    
    if (userData.friends.length === 0) {
        friendsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-user-friends"></i>
                <p>لم تتم أي إحالة بعد</p>
            </div>
        `;
        return;
    }
    
    friendsList.innerHTML = userData.friends.map(friend => `
        <div class="friend-item" style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid rgba(255, 215, 0, 0.1);">
            <div>
                <div style="color: var(--text-primary); font-weight: 600; margin-bottom: 4px;">${friend.name}</div>
                <div style="color: var(--text-secondary); font-size: 0.8rem;">انضم في ${friend.joinDate}</div>
            </div>
            <div style="color: var(--success-color); font-weight: 600;">+${friend.earnings.toFixed(2)} FCF</div>
        </div>
    `).join('');
}

// وظائف النسخ والمشاركة
function copyAddress() {
    const addressInput = document.querySelector('#depositModal .address-input');
    if (addressInput) {
        addressInput.select();
        document.execCommand('copy');
        showToast('تم نسخ العنوان بنجاح! 📋', 'success');
    }
}

function copyReferralLink() {
    const linkInput = document.querySelector('#inviteModal .address-input');
    if (linkInput) {
        linkInput.select();
        document.execCommand('copy');
        showToast('تم نسخ رابط الإحالة بنجاح! 📋', 'success');
    }
}

function shareToWhatsApp() {
    const referralLink = 'https://fcf-app.com/ref/USER123';
    const message = `🚀 انضم إلى تطبيق Financial Freedom واربح عملة FCF مجاناً!\n\n💰 ابدأ التعدين فوراً واحصل على مكافأة ترحيب\n🎁 استخدم رابط الإحالة الخاص بي: ${referralLink}`;
    
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
}

function shareToTelegram() {
    const referralLink = 'https://fcf-app.com/ref/USER123';
    const message = `🚀 انضم إلى تطبيق Financial Freedom واربح عملة FCF مجاناً!\n\n💰 ابدأ التعدين فوراً واحصل على مكافأة ترحيب\n🎁 استخدم رابط الإحالة الخاص بي: ${referralLink}`;
    
    const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(message)}`;
    window.open(telegramUrl, '_blank');
}

// وظائف الإعدادات
function updateSettingsUI() {
    // تحديث الوضع المظلم
    const darkModeToggle = document.getElementById('darkModeToggle');
    if (darkModeToggle) {
        darkModeToggle.className = userData.settings.darkMode ? 'fas fa-toggle-on' : 'fas fa-toggle-off';
    }
    
    // تحديث إعدادات الإشعارات
    const miningNotifications = document.getElementById('miningNotifications');
    const rewardsNotifications = document.getElementById('rewardsNotifications');
    const referralNotifications = document.getElementById('referralNotifications');
    
    if (miningNotifications) {
        miningNotifications.className = userData.settings.notifications.mining ? 'fas fa-toggle-on' : 'fas fa-toggle-off';
    }
    if (rewardsNotifications) {
        rewardsNotifications.className = userData.settings.notifications.rewards ? 'fas fa-toggle-on' : 'fas fa-toggle-off';
    }
    if (referralNotifications) {
        referralNotifications.className = userData.settings.notifications.referrals ? 'fas fa-toggle-on' : 'fas fa-toggle-off';
    }
    
    // تحديث المصادقة الثنائية
    const twoFAToggle = document.getElementById('twoFAToggle');
    if (twoFAToggle) {
        twoFAToggle.className = userData.settings.twoFA ? 'fas fa-toggle-on' : 'fas fa-toggle-off';
    }
}

function toggleDarkMode() {
    userData.settings.darkMode = !userData.settings.darkMode;
    
    if (userData.settings.darkMode) {
        document.body.classList.add('dark-mode');
        showToast('تم تفعيل الوضع المظلم 🌙', 'info');
    } else {
        document.body.classList.remove('dark-mode');
        showToast('تم إلغاء الوضع المظلم ☀️', 'info');
    }
    
    updateSettingsUI();
    saveUserData();
}

function toggleNotification(type) {
    userData.settings.notifications[type] = !userData.settings.notifications[type];
    updateSettingsUI();
    saveUserData();
    
    const status = userData.settings.notifications[type] ? 'تم تفعيل' : 'تم إلغاء';
    showToast(`${status} إشعارات ${type}`, 'info');
}

function toggleTwoFA() {
    userData.settings.twoFA = !userData.settings.twoFA;
    updateSettingsUI();
    saveUserData();
    
    const status = userData.settings.twoFA ? 'تم تفعيل' : 'تم إلغاء';
    showToast(`${status} المصادقة الثنائية`, 'info');
}

function changeLanguage(lang) {
    userData.settings.language = lang;
    saveUserData();
    
    if (lang === 'en') {
        showToast('Language changed to English', 'info');
        // هنا يمكن إضافة منطق تغيير اللغة
    } else {
        showToast('تم تغيير اللغة إلى العربية', 'info');
    }
}

// وظائف الدعم الفني
function openChat() {
    showToast('سيتم فتح الدردشة المباشرة قريباً...', 'info');
}

function sendEmail() {
    const email = 'support@fcf-app.com';
    const subject = 'طلب دعم فني - تطبيق FCF';
    const body = 'مرحباً،\n\nأحتاج إلى مساعدة في...\n\nشكراً لكم.';
    
    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
}

function viewFAQ() {
    showToast('سيتم فتح صفحة الأسئلة الشائعة قريباً...', 'info');
}

// وظائف الملف الشخصي
function saveProfile() {
    const name = document.getElementById('userName').value;
    const email = document.getElementById('userEmail').value;
    const phone = document.getElementById('userPhone').value;
    
    userData.profile = { name, email, phone };
    saveUserData();
    
    showToast('تم حفظ الملف الشخصي بنجاح! ✅', 'success');
}

// وظائف الأمان
function changePassword() {
    showToast('سيتم فتح صفحة تغيير كلمة المرور قريباً...', 'info');
}

function viewLoginHistory() {
    showToast('سيتم عرض سجل تسجيل الدخول قريباً...', 'info');
}

// نظام الإشعارات والتوست
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) {
        // إنشاء عنصر التوست إذا لم يكن موجوداً
        const toastElement = document.createElement('div');
        toastElement.id = 'toast';
        toastElement.className = 'toast';
        document.body.appendChild(toastElement);
    }
    
    const toastElement = document.getElementById('toast');
    toastElement.textContent = message;
    toastElement.className = `toast ${type} show`;
    
    // إخفاء التوست بعد 3 ثوانٍ
    setTimeout(() => {
        toastElement.classList.remove('show');
    }, 3000);
}

function showNotification(title, body) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
            body: body,
            icon: '/favicon.ico',
            badge: '/favicon.ico'
        });
    }
}

// طلب إذن الإشعارات
function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                showToast('تم تفعيل الإشعارات بنجاح! 🔔', 'success');
            }
        });
    }
}

// مكافآت يومية
function checkDailyReward() {
    const lastRewardDate = localStorage.getItem('lastRewardDate');
    const today = new Date().toDateString();
    
    if (lastRewardDate !== today) {
        // منح مكافأة يومية
        const dailyReward = 0.1;
        userData.fcfBalance += dailyReward;
        userData.usdBalance = userData.fcfBalance * 0.5;
        
        addTransaction('مكافأة يومية', dailyReward, 'daily');
        
        localStorage.setItem('lastRewardDate', today);
        saveUserData();
        updateUI();
        
        showToast(`🎉 مكافأة يومية! حصلت على ${dailyReward} FCF`, 'success');
        
        if (userData.settings.notifications.rewards) {
            showNotification('مكافأة يومية!', `حصلت على ${dailyReward} FCF`);
        }
    }
}

// إضافة أنماط CSS للتوست
function addToastStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .toast {
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--card-background);
            color: var(--text-primary);
            padding: 12px 20px;
            border-radius: 8px;
            border: 1px solid var(--secondary-color);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            transform: translateX(100%);
            transition: transform 0.3s ease;
            z-index: 10000;
            max-width: 300px;
            font-size: 0.9rem;
            backdrop-filter: blur(10px);
        }
        
        .toast.show {
            transform: translateX(0);
        }
        
        .toast.success {
            border-color: var(--success-color);
        }
        
        .toast.error {
            border-color: var(--warning-color);
        }
        
        .toast.info {
            border-color: var(--accent-color);
        }
        
        @media (max-width: 480px) {
            .toast {
                right: 10px;
                left: 10px;
                max-width: none;
            }
        }
    `;
    document.head.appendChild(style);
}

// تهيئة التطبيق
function initApp() {
    console.log('بدء تهيئة التطبيق...');
    
    // إضافة أنماط التوست
    addToastStyles();
    
    // تحميل بيانات المستخدم
    loadUserData();
    
    // تهيئة التنقل
    initNavigation();
    
    // تهيئة التعدين
    initMining();
    
    // بدء حساب أرباح الاستثمار
    startStakingRewards();
    
    // طلب إذن الإشعارات
    requestNotificationPermission();
    
    // فحص المكافأة اليومية
    checkDailyReward();
    
    // تحديث واجهة المستخدم
    updateUI();
    
    console.log('تم تهيئة التطبيق بنجاح!');
    showToast('مرحباً بك في Financial Freedom! 🚀', 'success');
}

// تشغيل التطبيق عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', initApp);

// حفظ البيانات عند إغلاق التطبيق
window.addEventListener('beforeunload', saveUserData);

// منع التحديد والسحب للهواتف
document.addEventListener('selectstart', e => e.preventDefault());
document.addEventListener('dragstart', e => e.preventDefault());

// منع القائمة السياقية على الهواتف
document.addEventListener('contextmenu', e => e.preventDefault());

// تحسين الأداء للهواتف
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => console.log('SW registered'))
            .catch(registrationError => console.log('SW registration failed'));
    });
}


// محاكاة أسعار العملات الحقيقية
let fcfPrice = 0.50;
let priceHistory = [];

function simulateRealTimePrice() {
    // محاكاة تغيير السعر بشكل واقعي
    const change = (Math.random() - 0.5) * 0.02; // تغيير بنسبة ±1%
    fcfPrice = Math.max(0.01, fcfPrice + change);
    
    // تحديث السعر في الواجهة
    const priceElements = document.querySelectorAll('.fcf-price');
    priceElements.forEach(element => {
        element.textContent = `$${fcfPrice.toFixed(2)}`;
    });
    
    // تحديث الرصيد بالدولار
    userData.usdBalance = userData.fcfBalance * fcfPrice;
    const usdBalanceElement = document.getElementById('usdBalance');
    if (usdBalanceElement) {
        usdBalanceElement.textContent = `$${userData.usdBalance.toFixed(2)}`;
    }
    
    // إضافة السعر لتاريخ الأسعار
    priceHistory.push({
        time: new Date(),
        price: fcfPrice
    });
    
    // الاحتفاظ بآخر 100 نقطة فقط
    if (priceHistory.length > 100) {
        priceHistory.shift();
    }
    
    // تحديث الرسم البياني
    updateBalanceChart();
    
    saveUserData();
}

// محاكاة أكثر واقعية للتعدين
function simulateRealisticMining() {
    if (!userData.miningActive) return;
    
    // محاكاة تقلبات في معدل التعدين
    const baseRate = 0.5 / 3600; // 0.5 FCF في الساعة
    const variation = (Math.random() - 0.5) * 0.1; // تقلب ±5%
    const currentRate = baseRate * (1 + variation);
    
    // إضافة كمية صغيرة للرصيد
    const minedAmount = currentRate;
    userData.fcfBalance += minedAmount;
    userData.totalMined += minedAmount;
    
    // تحديث الواجهة
    updateUI();
    updateDashboard();
    
    // إضافة تأثير بصري
    showMiningEffect(minedAmount);
}

// تحديث لوحة التحكم
function updateDashboard() {
    // تحديث الرصيد الإجمالي
    const totalBalanceElement = document.getElementById('totalBalance');
    const balanceUSDElement = document.getElementById('balanceUSD');
    
    if (totalBalanceElement) {
        totalBalanceElement.textContent = userData.fcfBalance.toFixed(2);
    }
    
    if (balanceUSDElement) {
        balanceUSDElement.textContent = (userData.fcfBalance * fcfPrice).toFixed(2);
    }
    
    // تحديث حالة التعدين
    const miningStatusElement = document.getElementById('miningStatus');
    const statusIndicator = miningStatusElement?.querySelector('.status-indicator');
    const statusText = miningStatusElement?.querySelector('.status-text');
    
    if (userData.miningActive) {
        if (statusText) statusText.textContent = 'نشط';
        if (statusIndicator) statusIndicator.classList.add('active');
    } else {
        if (statusText) statusText.textContent = 'متوقف';
        if (statusIndicator) statusIndicator.classList.remove('active');
    }
    
    // تحديث الأرباح اليومية
    const dailyEarningsElement = document.getElementById('dailyEarnings');
    if (dailyEarningsElement) {
        const dailyEarnings = calculateDailyEarnings();
        dailyEarningsElement.textContent = dailyEarnings.toFixed(2);
    }
    
    // تحديث إحصائيات الشبكة
    const referralCountElement = document.getElementById('referralCount');
    const referralEarningsElement = document.getElementById('referralEarnings');
    
    if (referralCountElement) {
        referralCountElement.textContent = userData.invitedFriends;
    }
    
    if (referralEarningsElement) {
        referralEarningsElement.textContent = userData.referralEarnings.toFixed(2);
    }
}

// حساب الأرباح اليومية
function calculateDailyEarnings() {
    const miningEarnings = userData.miningActive ? 12 : 0; // 0.5 * 24 ساعة
    const stakingEarnings = userData.stakedAmount * 0.12 / 365; // 12% سنوياً
    return miningEarnings + stakingEarnings;
}

// إظهار تأثير التعدين
function showMiningEffect(amount) {
    const miningCard = document.querySelector('.mining-card');
    if (!miningCard) return;
    
    const effect = document.createElement('div');
    effect.className = 'mining-effect';
    effect.textContent = `+${amount.toFixed(4)} FCF`;
    effect.style.cssText = `
        position: absolute;
        top: 50%;
        right: 20px;
        color: var(--success);
        font-weight: bold;
        font-size: 0.8rem;
        opacity: 0;
        transform: translateY(0);
        animation: miningPop 2s ease-out forwards;
        pointer-events: none;
        z-index: 10;
    `;
    
    miningCard.style.position = 'relative';
    miningCard.appendChild(effect);
    
    setTimeout(() => {
        if (effect.parentNode) {
            effect.parentNode.removeChild(effect);
        }
    }, 2000);
}

// إنشاء الرسم البياني للرصيد
function createBalanceChart() {
    const canvas = document.getElementById('balanceChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // مسح الكانفاس
    ctx.clearRect(0, 0, width, height);
    
    // إنشاء بيانات وهمية للرسم البياني
    const days = 7;
    const data = [];
    let baseBalance = userData.fcfBalance - 0.5; // البداية من رصيد أقل
    
    for (let i = 0; i < days; i++) {
        baseBalance += Math.random() * 0.2; // زيادة تدريجية
        data.push(baseBalance);
    }
    
    // إضافة الرصيد الحالي كآخر نقطة
    data[days - 1] = userData.fcfBalance;
    
    drawChart(ctx, data, width, height);
}

// رسم الرسم البياني
function drawChart(ctx, data, width, height) {
    const padding = 20;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    
    // العثور على القيم الدنيا والعليا
    const minValue = Math.min(...data);
    const maxValue = Math.max(...data);
    const range = maxValue - minValue || 1;
    
    // رسم الخطوط الشبكية
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.1)';
    ctx.lineWidth = 1;
    
    // خطوط أفقية
    for (let i = 0; i <= 4; i++) {
        const y = padding + (chartHeight / 4) * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();
    }
    
    // خطوط عمودية
    for (let i = 0; i <= 6; i++) {
        const x = padding + (chartWidth / 6) * i;
        ctx.beginPath();
        ctx.moveTo(x, padding);
        ctx.lineTo(x, height - padding);
        ctx.stroke();
    }
    
    // رسم منطقة تحت الخط
    ctx.beginPath();
    ctx.moveTo(padding, height - padding);
    
    data.forEach((value, index) => {
        const x = padding + (chartWidth / (data.length - 1)) * index;
        const y = height - padding - ((value - minValue) / range) * chartHeight;
        
        if (index === 0) {
            ctx.lineTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    
    ctx.lineTo(width - padding, height - padding);
    ctx.closePath();
    
    // تدرج للمنطقة
    const gradient = ctx.createLinearGradient(0, padding, 0, height - padding);
    gradient.addColorStop(0, 'rgba(255, 215, 0, 0.3)');
    gradient.addColorStop(1, 'rgba(255, 215, 0, 0.05)');
    
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // رسم الخط
    ctx.beginPath();
    data.forEach((value, index) => {
        const x = padding + (chartWidth / (data.length - 1)) * index;
        const y = height - padding - ((value - minValue) / range) * chartHeight;
        
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // رسم النقاط
    data.forEach((value, index) => {
        const x = padding + (chartWidth / (data.length - 1)) * index;
        const y = height - padding - ((value - minValue) / range) * chartHeight;
        
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#FFD700';
        ctx.fill();
        ctx.strokeStyle = '#0A192F';
        ctx.lineWidth = 2;
        ctx.stroke();
    });
}

// تحديث الرسم البياني
function updateBalanceChart() {
    createBalanceChart();
}

// نظام الإشعارات المحسن
function showAdvancedNotification(title, message, type = 'info', duration = 5000) {
    // إنشاء عنصر الإشعار
    const notification = document.createElement('div');
    notification.className = `advanced-notification ${type}`;
    
    // أيقونة حسب النوع
    let icon = 'fas fa-info-circle';
    switch (type) {
        case 'success': icon = 'fas fa-check-circle'; break;
        case 'warning': icon = 'fas fa-exclamation-triangle'; break;
        case 'error': icon = 'fas fa-times-circle'; break;
        case 'mining': icon = 'fas fa-pickaxe'; break;
        case 'reward': icon = 'fas fa-gift'; break;
    }
    
    notification.innerHTML = `
        <div class="notification-icon">
            <i class="${icon}"></i>
        </div>
        <div class="notification-content">
            <div class="notification-title">${title}</div>
            <div class="notification-message">${message}</div>
        </div>
        <button class="notification-close">
            <i class="fas fa-times"></i>
        </button>
        <div class="notification-progress"></div>
    `;
    
    // إضافة الأنماط
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, rgba(10, 25, 47, 0.95), rgba(0, 210, 255, 0.1));
        border: 1px solid rgba(255, 215, 0, 0.3);
        border-radius: 12px;
        padding: 15px;
        max-width: 350px;
        backdrop-filter: blur(10px);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        transform: translateX(400px);
        transition: all 0.3s ease;
        font-family: 'Cairo', sans-serif;
        direction: rtl;
    `;
    
    document.body.appendChild(notification);
    
    // تحريك الإشعار للداخل
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // شريط التقدم
    const progressBar = notification.querySelector('.notification-progress');
    progressBar.style.cssText = `
        position: absolute;
        bottom: 0;
        left: 0;
        height: 3px;
        background: var(--gold);
        width: 100%;
        transform-origin: right;
        animation: notificationProgress ${duration}ms linear forwards;
    `;
    
    // زر الإغلاق
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        removeNotification(notification);
    });
    
    // إزالة تلقائية
    setTimeout(() => {
        removeNotification(notification);
    }, duration);
    
    // تأثير الاهتزاز للهواتف
    if (navigator.vibrate && type === 'success') {
        navigator.vibrate([100, 50, 100]);
    }
}

// إزالة الإشعار
function removeNotification(notification) {
    notification.style.transform = 'translateX(400px)';
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 300);
}

// بدء المحاكاة
function startRealtimeSimulation() {
    // محاكاة تغيير الأسعار كل 5 ثوانٍ
    setInterval(simulateRealTimePrice, 5000);
    
    // محاكاة التعدين كل ثانية
    setInterval(simulateRealisticMining, 1000);
    
    // تحديث لوحة التحكم كل 3 ثوانٍ
    setInterval(updateDashboard, 3000);
    
    // إنشاء الرسم البياني عند التحميل
    setTimeout(createBalanceChart, 1000);
}

// إضافة أنماط CSS للتأثيرات الجديدة
function addAdvancedStyles() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes miningPop {
            0% {
                opacity: 0;
                transform: translateY(0) scale(0.8);
            }
            20% {
                opacity: 1;
                transform: translateY(-10px) scale(1.1);
            }
            100% {
                opacity: 0;
                transform: translateY(-30px) scale(0.9);
            }
        }
        
        @keyframes notificationProgress {
            from { transform: scaleX(1); }
            to { transform: scaleX(0); }
        }
        
        .advanced-notification {
            display: flex;
            align-items: flex-start;
            gap: 12px;
            position: relative;
        }
        
        .notification-icon {
            color: var(--gold);
            font-size: 1.2rem;
            margin-top: 2px;
        }
        
        .notification-content {
            flex: 1;
        }
        
        .notification-title {
            font-weight: 600;
            color: var(--text-primary);
            margin-bottom: 4px;
            font-size: 0.9rem;
        }
        
        .notification-message {
            color: var(--text-secondary);
            font-size: 0.8rem;
            line-height: 1.4;
        }
        
        .notification-close {
            background: none;
            border: none;
            color: var(--text-secondary);
            cursor: pointer;
            padding: 4px;
            border-radius: 4px;
            transition: all 0.2s ease;
        }
        
        .notification-close:hover {
            background: rgba(255, 255, 255, 0.1);
            color: var(--text-primary);
        }
        
        .advanced-notification.success .notification-icon {
            color: var(--success);
        }
        
        .advanced-notification.warning .notification-icon {
            color: #FFA500;
        }
        
        .advanced-notification.error .notification-icon {
            color: var(--error);
        }
        
        .advanced-notification.mining .notification-icon {
            color: var(--gold);
            animation: pulse 1.5s infinite;
        }
        
        .advanced-notification.reward .notification-icon {
            color: var(--success);
            animation: bounce 1s ease-in-out;
        }
        
        @keyframes bounce {
            0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
            40% { transform: translateY(-10px); }
            60% { transform: translateY(-5px); }
        }
    `;
    
    document.head.appendChild(style);
}

// تهيئة المحاكاة المتقدمة
function initAdvancedSimulation() {
    addAdvancedStyles();
    startRealtimeSimulation();
    
    // إشعار ترحيبي
    setTimeout(() => {
        showAdvancedNotification(
            'مرحباً بك!',
            'تم تحميل النظام المحسن بنجاح. استمتع بالميزات الجديدة!',
            'success'
        );
    }, 2000);
}


// تهيئة التطبيق عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    console.log('تم تحميل تطبيق Financial Freedom بنجاح مع الميزات المحسنة والمتقدمة!');
    
    // تحميل البيانات المحفوظة
    loadUserData();
    
    // تهيئة المحاكاة المتقدمة
    initAdvancedSimulation();
    
    // تهيئة الميزات المتقدمة
    initAdvancedFeatures();
    
    // تهيئة شريط التنقل
    initNavigation();
    
    // تهيئة الوضع المظلم
    initDarkMode();
    
    // تهيئة الإشعارات
    initNotifications();
    
    // تهيئة Service Worker
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js')
            .then(registration => console.log('SW registered'))
            .catch(error => console.log('SW registration failed'));
    }
    
    // مكافأة ترحيب للمستخدمين الجدد
    if (!localStorage.getItem('fcfWelcomeBonus')) {
        userData.fcfBalance += 0.5;
        localStorage.setItem('fcfWelcomeBonus', 'true');
        saveUserData();
        updateUI();
        
        setTimeout(() => {
            showAdvancedNotification(
                'مكافأة ترحيب!',
                'تم إضافة 0.5 FCF كمكافأة ترحيب لك!',
                'reward'
            );
        }, 3000);
    }
    
    // مكافأة يومية
    checkDailyBonus();
    
    // تحديث لوحة التحكم
    setTimeout(updateDashboard, 500);
});


// نظام المكافآت والجوائز
let rewardsData = {
    dailyReward: {
        amount: 0.1,
        lastClaimed: null,
        available: true
    },
    weeklyReward: {
        amount: 1.0,
        lastClaimed: null,
        available: false
    },
    streak: {
        days: 0,
        lastLogin: null,
        bonus: 0.05
    }
};

// نظام الإنجازات
let achievements = {
    welcome: { unlocked: true, claimed: true },
    firstMine: { unlocked: false, claimed: false },
    firstReferral: { unlocked: false, claimed: false },
    investor: { unlocked: false, claimed: false }
};

// إحصائيات متقدمة
let analytics = {
    totalEarnings: 0,
    miningHours: 0,
    growthRate: 12.5,
    loyaltyPoints: 150
};

// استلام المكافأة اليومية
function claimDailyReward() {
    const now = new Date();
    const today = now.toDateString();
    
    if (rewardsData.dailyReward.lastClaimed === today) {
        showAdvancedNotification(
            'تم الاستلام مسبقاً',
            'لقد استلمت المكافأة اليومية بالفعل. عد غداً!',
            'warning'
        );
        return;
    }
    
    // إضافة المكافأة
    userData.fcfBalance += rewardsData.dailyReward.amount;
    rewardsData.dailyReward.lastClaimed = today;
    
    // تحديث سلسلة الأيام
    updateStreak();
    
    // حفظ البيانات
    saveUserData();
    saveRewardsData();
    updateUI();
    
    // إشعار النجاح
    showAdvancedNotification(
        'تم استلام المكافأة!',
        `تم إضافة ${rewardsData.dailyReward.amount} FCF لحسابك`,
        'reward'
    );
    
    // تحديث الزر
    updateRewardButtons();
    
    // تأثير الاهتزاز
    if (navigator.vibrate) {
        navigator.vibrate([100, 50, 100, 50, 200]);
    }
}

// استلام المكافأة الأسبوعية
function claimWeeklyReward() {
    if (rewardsData.streak.days < 7) {
        showAdvancedNotification(
            'غير متاح',
            'تحتاج إلى 7 أيام متتالية لاستلام المكافأة الأسبوعية',
            'warning'
        );
        return;
    }
    
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    if (rewardsData.weeklyReward.lastClaimed && 
        new Date(rewardsData.weeklyReward.lastClaimed) > weekAgo) {
        showAdvancedNotification(
            'تم الاستلام مسبقاً',
            'لقد استلمت المكافأة الأسبوعية بالفعل هذا الأسبوع',
            'warning'
        );
        return;
    }
    
    // إضافة المكافأة
    userData.fcfBalance += rewardsData.weeklyReward.amount;
    rewardsData.weeklyReward.lastClaimed = now.toISOString();
    
    // حفظ البيانات
    saveUserData();
    saveRewardsData();
    updateUI();
    
    // إشعار النجاح
    showAdvancedNotification(
        'مكافأة أسبوعية!',
        `تم إضافة ${rewardsData.weeklyReward.amount} FCF لحسابك`,
        'reward'
    );
    
    // تحديث الزر
    updateRewardButtons();
}

// تحديث سلسلة الأيام
function updateStreak() {
    const now = new Date();
    const today = now.toDateString();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000).toDateString();
    
    if (!rewardsData.streak.lastLogin) {
        // أول تسجيل دخول
        rewardsData.streak.days = 1;
    } else if (rewardsData.streak.lastLogin === yesterday) {
        // تسجيل دخول متتالي
        rewardsData.streak.days++;
    } else if (rewardsData.streak.lastLogin !== today) {
        // انقطعت السلسلة
        rewardsData.streak.days = 1;
    }
    
    rewardsData.streak.lastLogin = today;
    
    // تحديث الواجهة
    const streakElement = document.getElementById('streakDays');
    if (streakElement) {
        streakElement.textContent = rewardsData.streak.days;
    }
    
    // مكافأة السلسلة
    if (rewardsData.streak.days > 1) {
        const bonus = rewardsData.streak.bonus * rewardsData.streak.days;
        userData.fcfBalance += bonus;
        
        showAdvancedNotification(
            'مكافأة السلسلة!',
            `${rewardsData.streak.days} أيام متتالية! +${bonus.toFixed(3)} FCF`,
            'success'
        );
    }
}

// تحديث أزرار المكافآت
function updateRewardButtons() {
    const dailyBtn = document.getElementById('dailyRewardBtn');
    const weeklyBtn = document.getElementById('weeklyRewardBtn');
    
    const today = new Date().toDateString();
    
    // زر المكافأة اليومية
    if (dailyBtn) {
        if (rewardsData.dailyReward.lastClaimed === today) {
            dailyBtn.disabled = true;
            dailyBtn.innerHTML = '<i class="fas fa-check"></i> تم الاستلام';
            dailyBtn.classList.remove('available');
        } else {
            dailyBtn.disabled = false;
            dailyBtn.innerHTML = '<i class="fas fa-gift"></i> استلام';
            dailyBtn.classList.add('available');
        }
    }
    
    // زر المكافأة الأسبوعية
    if (weeklyBtn) {
        if (rewardsData.streak.days >= 7) {
            weeklyBtn.disabled = false;
            weeklyBtn.classList.add('available');
        } else {
            weeklyBtn.disabled = true;
            weeklyBtn.classList.remove('available');
        }
    }
}

// فتح الإنجازات
function unlockAchievement(achievementId) {
    if (achievements[achievementId] && !achievements[achievementId].unlocked) {
        achievements[achievementId].unlocked = true;
        
        const element = document.getElementById(achievementId + 'Achievement');
        if (element) {
            element.classList.add('unlocked', 'just-unlocked');
            
            setTimeout(() => {
                element.classList.remove('just-unlocked');
            }, 800);
        }
        
        // مكافأة الإنجاز
        let reward = 0;
        let title = '';
        
        switch (achievementId) {
            case 'firstMine':
                reward = 0.2;
                title = 'إنجاز: أول تعدين!';
                break;
            case 'firstReferral':
                reward = 0.3;
                title = 'إنجاز: أول إحالة!';
                break;
            case 'investor':
                reward = 0.5;
                title = 'إنجاز: المستثمر!';
                break;
        }
        
        if (reward > 0) {
            userData.fcfBalance += reward;
            saveUserData();
            updateUI();
            
            showAdvancedNotification(
                title,
                `تم فتح إنجاز جديد! +${reward} FCF`,
                'reward'
            );
        }
        
        saveAchievements();
    }
}

// تحديث الإحصائيات
function updateAnalytics() {
    analytics.totalEarnings = userData.fcfBalance + userData.totalWithdrawals;
    analytics.miningHours = Math.floor(userData.totalMined / 0.5);
    
    // تحديث الواجهة
    const totalEarningsElement = document.getElementById('totalEarnings');
    const miningHoursElement = document.getElementById('miningHours');
    const growthRateElement = document.getElementById('growthRate');
    const loyaltyPointsElement = document.getElementById('loyaltyPoints');
    
    if (totalEarningsElement) {
        totalEarningsElement.textContent = `${analytics.totalEarnings.toFixed(2)} FCF`;
    }
    
    if (miningHoursElement) {
        miningHoursElement.textContent = analytics.miningHours;
    }
    
    if (growthRateElement) {
        growthRateElement.textContent = `+${analytics.growthRate}%`;
    }
    
    if (loyaltyPointsElement) {
        loyaltyPointsElement.textContent = analytics.loyaltyPoints;
    }
}

// رسم الرسم البياني للأداء
function createPerformanceChart() {
    const canvas = document.getElementById('performanceChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // مسح الكانفاس
    ctx.clearRect(0, 0, width, height);
    
    // بيانات وهمية للأسبوع الماضي
    const data = [0.8, 1.2, 0.9, 1.5, 1.1, 1.8, 2.1];
    const labels = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
    
    drawPerformanceChart(ctx, data, labels, width, height);
}

// رسم رسم الأداء
function drawPerformanceChart(ctx, data, labels, width, height) {
    const padding = 30;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    
    const maxValue = Math.max(...data);
    const minValue = Math.min(...data);
    const range = maxValue - minValue || 1;
    
    // رسم الأعمدة
    const barWidth = chartWidth / data.length * 0.6;
    const barSpacing = chartWidth / data.length;
    
    data.forEach((value, index) => {
        const barHeight = ((value - minValue) / range) * chartHeight;
        const x = padding + index * barSpacing + (barSpacing - barWidth) / 2;
        const y = height - padding - barHeight;
        
        // تدرج للعمود
        const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
        gradient.addColorStop(0, '#FFD700');
        gradient.addColorStop(1, '#00D2FF');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // النص
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '10px Cairo';
        ctx.textAlign = 'center';
        ctx.fillText(value.toFixed(1), x + barWidth / 2, y - 5);
    });
}

// حفظ بيانات المكافآت
function saveRewardsData() {
    localStorage.setItem('fcfRewardsData', JSON.stringify(rewardsData));
}

// تحميل بيانات المكافآت
function loadRewardsData() {
    const saved = localStorage.getItem('fcfRewardsData');
    if (saved) {
        rewardsData = { ...rewardsData, ...JSON.parse(saved) };
    }
}

// حفظ الإنجازات
function saveAchievements() {
    localStorage.setItem('fcfAchievements', JSON.stringify(achievements));
}

// تحميل الإنجازات
function loadAchievements() {
    const saved = localStorage.getItem('fcfAchievements');
    if (saved) {
        achievements = { ...achievements, ...JSON.parse(saved) };
    }
}

// تهيئة النظام المتقدم
function initAdvancedFeatures() {
    loadRewardsData();
    loadAchievements();
    
    // تحديث سلسلة الأيام عند التحميل
    updateStreak();
    
    // تحديث أزرار المكافآت
    updateRewardButtons();
    
    // تحديث الإحصائيات
    updateAnalytics();
    
    // إنشاء رسم الأداء
    setTimeout(createPerformanceChart, 1000);
    
    // تحديث دوري للإحصائيات
    setInterval(updateAnalytics, 10000);
}

// تحديث دالة بدء التعدين لتشمل الإنجازات
const originalStartMining = startMining;
function startMining() {
    originalStartMining();
    
    // فتح إنجاز أول تعدين
    if (!achievements.firstMine.unlocked) {
        setTimeout(() => {
            unlockAchievement('firstMine');
        }, 2000);
    }
}

// تحديث دالة الاستثمار لتشمل الإنجازات
const originalConfirmStake = confirmStake;
function confirmStake() {
    originalConfirmStake();
    
    // فتح إنجاز المستثمر
    if (!achievements.investor.unlocked) {
        setTimeout(() => {
            unlockAchievement('investor');
        }, 1000);
    }
}

