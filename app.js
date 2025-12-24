// ===============================
// YusVote — localStorage Version
// ===============================

class YusVote {
    constructor() {
        this.init();
    }

    init() {
        this.currentPoll = null;
        this.isCreating = false;

        this.initDOM();
        this.initEventListeners();
        this.initAuth();
        this.loadFromHash();
        this.initStats();

        // Show welcome notification
        setTimeout(() => {
            this.showNotification('مرحباً بك في YusVote!', 'success');
        }, 100);
    }

    initDOM() {
        // Cache DOM elements
        this.elements = {
            // Creator Section
            creatorCard: document.getElementById('creator'),
            pollTitle: document.getElementById('poll-title'),
            pollDesc: document.getElementById('poll-desc'),
            optionType: document.getElementById('option-type'),
            optionsList: document.getElementById('options-list'),
            newOption: document.getElementById('new-option'),
            addOptionBtn: document.getElementById('add-option'),
            endTime: document.getElementById('end-time'),
            pollPin: document.getElementById('poll-pin'),
            createBtn: document.getElementById('create'),
            clearFormBtn: document.getElementById('clear-form'),

            // Share Section
            shareArea: document.getElementById('share-area'),
            shareLink: document.getElementById('share-link'),
            qrImg: document.getElementById('qr-img'),
            copyLinkBtn: document.getElementById('copy-link'),
            whatsappBtn: document.getElementById('whatsapp'),
            telegramBtn: document.getElementById('telegram'),
            twitterBtn: document.getElementById('twitter'),
            downloadQrBtn: document.getElementById('download-qr'),

            // Voter Section
            voterCard: document.getElementById('voter'),
            vTitle: document.getElementById('v-title'),
            vDesc: document.getElementById('v-desc'),
            vOptions: document.getElementById('v-options'),
            voteBtn: document.getElementById('vote-btn'),
            vStatus: document.getElementById('v-status'),
            pollTimer: document.getElementById('poll-timer'),
            timeRemaining: document.getElementById('time-remaining'),
            countdown: document.getElementById('countdown'),

            // Results
            resultsBox: document.getElementById('results'),
            resultsList: document.getElementById('results-list'),
            viewResultsPageBtn: document.getElementById('view-results-page'),
            refreshResultsBtn: document.getElementById('refresh-results'),

            // Stats
            statsSection: document.getElementById('stats'),
            totalPolls: document.getElementById('total-polls'),
            totalVotes: document.getElementById('total-votes'),
            activePolls: document.getElementById('active-polls'),

            // PIN Modal
            pinModal: document.getElementById('pin-modal'),
            pinInput: document.getElementById('pin-input'),
            pinSubmit: document.getElementById('pin-submit'),
            pinCancel: document.getElementById('pin-cancel'),
            pinError: document.getElementById('pin-error'),

            // Loading
            loadingSpinner: document.getElementById('loading-spinner'),

            // Auth Elements
            loginBtn: document.getElementById('login-btn'),
            logoutBtn: document.getElementById('logout-btn'),
            userInfo: document.getElementById('user-info'),
            userAvatar: document.getElementById('user-avatar'),
            userName: document.getElementById('user-name'),

            // Premium Auth Modal
            authModal: document.getElementById('auth-modal'),
            authTitle: document.getElementById('auth-title'),
            tabLogin: document.getElementById('tab-login'),
            tabSignup: document.getElementById('tab-signup'),
            authEmail: document.getElementById('auth-email'),
            authPassword: document.getElementById('auth-password'),
            authName: document.getElementById('auth-name'),
            authError: document.getElementById('auth-error'),
            authSubmitBtn: document.getElementById('auth-submit-btn'),
            authCloseBtn: document.getElementById('auth-close-btn'),
            passwordGroup: document.getElementById('password-group'),
            forgotPasswordLink: document.getElementById('forgot-password-link'),
            signupFields: document.getElementById('signup-only-fields'),
            guestLoginBtn: document.getElementById('guest-login-btn'),
            authDivider: document.getElementById('auth-divider'),
            authBackBtn: document.getElementById('auth-back-btn'),
            passwordHints: document.getElementById('password-hints'),
            hintLowercase: document.querySelector('#password-hints li:nth-child(1)'),
            hintNumber: document.querySelector('#password-hints li:nth-child(2)'),
            hintSpecial: document.querySelector('#password-hints li:nth-child(3)')
        };

        this.options = [];
    }

    initEventListeners() {
        // Creator
        this.elements.addOptionBtn.addEventListener('click', () => this.addOption());
        this.elements.newOption.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addOption();
        });
        this.elements.createBtn.addEventListener('click', () => this.createPoll());
        this.elements.clearFormBtn.addEventListener('click', () => this.clearForm());

        // Share
        this.elements.copyLinkBtn.addEventListener('click', () => this.copyLink());
        this.elements.whatsappBtn.addEventListener('click', () => this.shareOnWhatsApp());
        this.elements.telegramBtn.addEventListener('click', () => this.shareOnTelegram());
        this.elements.twitterBtn.addEventListener('click', () => this.shareOnTwitter());
        this.elements.downloadQrBtn.addEventListener('click', () => this.downloadQR());

        // Voting
        this.elements.voteBtn.addEventListener('click', () => this.showPinModal());

        // PIN Modal
        this.elements.pinSubmit.addEventListener('click', () => this.submitVote());
        this.elements.pinCancel.addEventListener('click', () => this.hidePinModal());
        this.elements.pinInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.submitVote();
        });

        // Results
        this.elements.viewResultsPageBtn.addEventListener('click', () => this.openResultsPage());
        this.elements.refreshResultsBtn.addEventListener('click', () => this.refreshResults());

        // Auth Listeners
        this.elements.loginBtn.addEventListener('click', () => this.showAuthModal('login'));
        this.elements.logoutBtn.addEventListener('click', () => this.logout());

        // Password Real-time Validation
        this.elements.authPassword.addEventListener('input', () => this.validatePasswordUI());

        // Reset step if email changes
        this.elements.authEmail.addEventListener('input', () => {
            if (this.authMode === 'login' && this.authStep === 2) {
                this.authStep = 1;
                this.elements.passwordGroup.classList.add('hidden');
                this.elements.forgotPasswordLink.classList.add('hidden');
                this.elements.authSubmitBtn.querySelector('span').textContent = 'التالي';
            }
        });

        this.elements.tabLogin.addEventListener('click', () => this.toggleAuthTab('login'));
        this.elements.tabSignup.addEventListener('click', () => this.toggleAuthTab('signup'));
        this.elements.authCloseBtn.addEventListener('click', () => this.hideAuthModal());
        this.elements.authSubmitBtn.addEventListener('click', () => this.handleAuthSubmit());
        this.elements.authBackBtn.addEventListener('click', () => this.goBackToStep1());
        this.elements.forgotPasswordLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.toggleAuthTab('reset');
        });
        if (this.elements.guestLoginBtn) {
            this.elements.guestLoginBtn.addEventListener('click', () => this.loginAnonymously());
        }

        // Global Events
        window.addEventListener('hashchange', () => this.loadFromHash());
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('remove-option')) {
                this.removeOption(parseInt(e.target.dataset.index));
            }
        });
    }

    // ==================== AUTH SYSTEM (localStorage) ====================
    initAuth() {
        const user = this.getCurrentUser();
        if (user) {
            this.currentUser = user;
            this.elements.loginBtn.classList.add('hidden');
            this.elements.userInfo.classList.remove('hidden');

            const avatar = user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || 'U')}&background=00eaff&color=000`;

            this.elements.userAvatar.src = avatar;
            this.elements.userName.textContent = user.displayName || user.email?.split('@')[0];
        } else {
            this.currentUser = null;
            this.elements.loginBtn.classList.remove('hidden');
            this.elements.userInfo.classList.add('hidden');
        }
    }

    getCurrentUser() {
        const userJson = localStorage.getItem('yusvote_current_user');
        return userJson ? JSON.parse(userJson) : null;
    }

    setCurrentUser(user) {
        if (user) {
            localStorage.setItem('yusvote_current_user', JSON.stringify(user));
        } else {
            localStorage.removeItem('yusvote_current_user');
        }
    }

    showAuthModal(mode = 'login') {
        this.authMode = mode;
        this.toggleAuthTab(mode);
        this.elements.authModal.classList.remove('hidden');
    }

    hideAuthModal() {
        this.elements.authModal.classList.add('hidden');
        this.elements.authError.classList.add('hidden');
    }

    toggleAuthTab(mode) {
        this.authMode = mode;
        this.authStep = 1;
        this.elements.authError.classList.add('hidden');

        // UI Reset
        this.elements.tabLogin.classList.remove('active');
        this.elements.tabSignup.classList.remove('active');
        this.elements.signupFields.classList.add('hidden');
        this.elements.passwordGroup.classList.add('hidden');
        if (this.elements.passwordHints) this.elements.passwordHints.classList.add('hidden');
        this.elements.forgotPasswordLink.classList.add('hidden');

        if (this.elements.guestLoginBtn) this.elements.guestLoginBtn.classList.remove('hidden');
        if (this.elements.authDivider) this.elements.authDivider.classList.remove('hidden');
        if (this.elements.authBackBtn) this.elements.authBackBtn.classList.add('hidden');

        if (mode === 'login') {
            this.elements.tabLogin.classList.add('active');
            this.elements.authTitle.textContent = 'تسجيل الدخول';
            this.elements.authSubmitBtn.querySelector('span').textContent = 'التالي';
        } else if (mode === 'signup') {
            this.elements.tabSignup.classList.add('active');
            this.elements.authTitle.textContent = 'إنشاء حساب جديد';
            this.elements.signupFields.classList.remove('hidden');
            this.elements.authSubmitBtn.querySelector('span').textContent = 'التالي';
        } else if (mode === 'reset') {
            this.elements.authTitle.textContent = 'استعادة كلمة السر';
            this.elements.authSubmitBtn.querySelector('span').textContent = 'إرسال الرابط';
            if (this.elements.guestLoginBtn) this.elements.guestLoginBtn.classList.add('hidden');
            if (this.elements.authDivider) this.elements.authDivider.classList.add('hidden');
        }
    }

    proceedToPasswordStep() {
        this.authStep = 2;
        this.elements.authError.classList.add('hidden');
        this.elements.passwordGroup.classList.remove('hidden');

        if (this.authMode === 'login') {
            this.elements.forgotPasswordLink.classList.remove('hidden');
            this.elements.authSubmitBtn.querySelector('span').textContent = 'دخول';
        } else {
            this.elements.signupFields.classList.add('hidden');
            if (this.elements.passwordHints) this.elements.passwordHints.classList.remove('hidden');
            this.elements.authSubmitBtn.querySelector('span').textContent = 'إنشاء الحساب';
        }

        if (this.elements.authBackBtn) this.elements.authBackBtn.classList.remove('hidden');
    }

    goBackToStep1() {
        this.authStep = 1;
        this.elements.authError.classList.add('hidden');
        this.elements.passwordGroup.classList.add('hidden');
        if (this.elements.passwordHints) this.elements.passwordHints.classList.add('hidden');
        if (this.elements.authBackBtn) this.elements.authBackBtn.classList.add('hidden');

        if (this.authMode === 'login') {
            this.elements.authSubmitBtn.querySelector('span').textContent = 'التالي';
            this.elements.forgotPasswordLink.classList.add('hidden');
        } else {
            this.elements.signupFields.classList.remove('hidden');
            this.elements.authSubmitBtn.querySelector('span').textContent = 'التالي';
        }
    }

    validatePasswordUI() {
        if (this.authMode !== 'signup') return;
        const pass = this.elements.authPassword.value;

        const hasLowercase = /[a-z]/.test(pass);
        const hasNumber = /[0-9]/.test(pass);
        const hasSpecial = /[!@#$%^&*(),.?":{}|<>_]/.test(pass);

        if (this.elements.hintLowercase) this.elements.hintLowercase.classList.toggle('valid', hasLowercase);
        if (this.elements.hintNumber) this.elements.hintNumber.classList.toggle('valid', hasNumber);
        if (this.elements.hintSpecial) this.elements.hintSpecial.classList.toggle('valid', hasSpecial);
    }

    handleAuthSubmit() {
        const email = this.elements.authEmail.value.trim();
        const password = this.elements.authPassword.value;
        const name = this.elements.authName.value.trim();

        if (!email) {
            this.showAuthError('يرجى إدخال البريد الإلكتروني');
            return;
        }

        if (this.authMode === 'signup' && this.authStep === 1 && !name) {
            this.showAuthError('يرجى إدخال الاسم الكامل');
            return;
        }

        // STEP 1: Check name uniqueness for signup
        if (this.authMode === 'signup' && this.authStep === 1) {
            const users = this.getAllUsers();
            const nameExists = users.some(u => u.displayName === name);
            if (nameExists) {
                this.showAuthError('عذراً، هذا الاسم مستخدم بالفعل. يرجى اختيار اسم آخر.');
                return;
            }
            this.proceedToPasswordStep();
            return;
        }

        // STEP 1: Email check for login
        if (this.authMode === 'login' && this.authStep === 1) {
            const users = this.getAllUsers();
            const userExists = users.some(u => u.email === email);
            if (!userExists) {
                this.showAuthError('لم نجد هذا الإيميل في السجلات.');
                return;
            }
            this.proceedToPasswordStep();
            return;
        }

        // STEP 2: Actual Auth
        if (this.authMode !== 'reset' && !password) {
            this.showAuthError('يرجى إدخال كلمة السر');
            return;
        }

        // Password validation for signup
        if (this.authMode === 'signup') {
            const hasLowercase = /[a-z]/.test(password);
            const hasNumber = /[0-9]/.test(password);
            const hasSpecial = /[!@#$%^&*(),.?":{}|<>_]/.test(password);

            if (!hasLowercase || !hasNumber || !hasSpecial) {
                let errorMsg = 'يجب أن تحتوي كلمة السر على: ';
                const errors = [];
                if (!hasLowercase) errors.push('حرف صغير (a-z)');
                if (!hasNumber) errors.push('رقم (0-9)');
                if (!hasSpecial) errors.push('رمز خاص (!@#...)');

                this.showAuthError(errorMsg + errors.join(' و '));
                return;
            }
        }

        this.showLoading(true);
        try {
            if (this.authMode === 'signup') {
                const users = this.getAllUsers();
                const emailExists = users.some(u => u.email === email);
                if (emailExists) {
                    this.showAuthError('هذا البريد مسجل بالفعل، يرجى تسجيل الدخول بدلاً من ذلك.');
                    return;
                }

                const newUser = {
                    uid: 'user_' + Date.now(),
                    email: email,
                    displayName: name,
                    photoURL: null,
                    password: password // In production, hash this!
                };

                users.push(newUser);
                localStorage.setItem('yusvote_users', JSON.stringify(users));
                this.setCurrentUser(newUser);
                this.currentUser = newUser;
                this.initAuth();
                this.showNotification('تم إنشاء الحساب بنجاح', 'success');
                this.hideAuthModal();
            } else if (this.authMode === 'login') {
                const users = this.getAllUsers();
                const user = users.find(u => u.email === email && u.password === password);
                if (!user) {
                    this.showAuthError('كلمة السر غير صحيحة.');
                    return;
                }

                this.setCurrentUser(user);
                this.currentUser = user;
                this.initAuth();
                this.showNotification('مرحباً بعودتك!', 'success');
                this.hideAuthModal();
            } else if (this.authMode === 'reset') {
                this.showNotification('تم إرسال رابط الاستعادة (محاكاة)', 'success');
                this.toggleAuthTab('login');
            }
        } catch (error) {
            console.error("Auth error:", error);
            this.showAuthError('حدث خطأ أثناء المعالجة');
        } finally {
            this.showLoading(false);
        }
    }

    getAllUsers() {
        const usersJson = localStorage.getItem('yusvote_users');
        return usersJson ? JSON.parse(usersJson) : [];
    }

    loginAnonymously() {
        const guestUser = {
            uid: 'guest_' + Date.now(),
            email: null,
            displayName: 'زائر',
            photoURL: null,
            isAnonymous: true
        };

        this.setCurrentUser(guestUser);
        this.currentUser = guestUser;
        this.initAuth();
        this.showNotification('تم الدخول كزائر بنجاح', 'success');
        this.hideAuthModal();
    }

    showAuthError(msg) {
        this.elements.authError.textContent = msg;
        this.elements.authError.classList.remove('hidden');
    }

    logout() {
        this.setCurrentUser(null);
        this.currentUser = null;
        this.initAuth();
        this.showNotification('تم تسجيل الخروج', 'info');
    }

    // ==================== NOTIFICATIONS ====================
    showNotification(message, type = 'success') {
        const container = document.getElementById('notification-container');
        const notif = document.createElement('div');
        notif.className = `notification ${type}`;
        notif.textContent = message;

        container.appendChild(notif);

        setTimeout(() => notif.classList.add('show'), 10);

        setTimeout(() => {
            notif.classList.remove('show');
            setTimeout(() => notif.remove(), 300);
        }, 3000);
    }

    showLoading(show) {
        this.elements.loadingSpinner.style.display = show ? 'block' : 'none';
    }

    // ==================== OPTIONS MANAGEMENT ====================
    addOption() {
        const value = this.elements.newOption.value.trim();
        if (!value) return;

        this.options.push(value);
        this.elements.newOption.value = '';
        this.renderOptions();
        this.elements.newOption.focus();
    }

    removeOption(index) {
        this.options.splice(index, 1);
        this.renderOptions();
    }

    renderOptions() {
        this.elements.optionsList.innerHTML = '';

        this.options.forEach((option, index) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'option-item';
            optionElement.innerHTML = `
                <span class="option-number">${index + 1}</span>
                <input type="text" value="${option}" class="option-input" 
                       onchange="yusVote.updateOption(${index}, this.value)">
                <button type="button" class="remove-option small ghost" data-index="${index}">
                    <i class="fas fa-times"></i>
                </button>
            `;
            this.elements.optionsList.appendChild(optionElement);
        });

        if (this.options.length === 0) {
            const emptyStateDiv = document.createElement('div');
            emptyStateDiv.className = 'empty-state';
            emptyStateDiv.innerHTML = `
                <i class="fas fa-list-ul"></i>
                <span>لا توجد خيارات مضافة بعد</span>
            `;
            this.elements.optionsList.appendChild(emptyStateDiv);
        }
    }

    updateOption(index, value) {
        this.options[index] = value.trim();
    }

    // ==================== POLL CREATION ====================
    createPoll() {
        if (this.isCreating) return;

        const title = this.elements.pollTitle.value.trim();
        if (!title) {
            this.showNotification('يرجى إدخال سؤال التصويت', 'error');
            return;
        }

        if (this.options.length === 0) {
            this.showNotification('يرجى إضافة خيار واحد على الأقل', 'error');
            return;
        }

        this.isCreating = true;
        this.showLoading(true);

        try {
            const pollData = {
                id: this.generatePollId(),
                title: title,
                description: this.elements.pollDesc.value.trim(),
                type: this.elements.optionType.value,
                options: this.options.map((label, index) => ({
                    id: index,
                    label: label,
                    votes: 0
                })),
                settings: {
                    pin: this.elements.pollPin.value.trim() || null,
                    endTime: this.elements.endTime.value ? new Date(this.elements.endTime.value).toISOString() : null,
                    allowMultipleVotes: false,
                    showResults: true
                },
                createdAt: new Date().toISOString(),
                votedUsers: [],
                totalVotes: 0
            };

            this.savePoll(pollData);
            this.showShareSection(pollData);
            this.showNotification('تم إنشاء التصويت بنجاح!', 'success');
            this.updateStats();

        } catch (error) {
            console.error('Error creating poll:', error);
            this.showNotification('حدث خطأ أثناء إنشاء التصويت', 'error');
        } finally {
            this.isCreating = false;
            this.showLoading(false);
        }
    }

    generatePollId() {
        return 'poll_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    savePoll(poll) {
        const polls = this.getAllPolls();
        polls[poll.id] = poll;
        localStorage.setItem('yusvote_polls', JSON.stringify(polls));
        localStorage.setItem('yusvote_last_poll', poll.id);
    }

    getAllPolls() {
        const pollsJson = localStorage.getItem('yusvote_polls');
        return pollsJson ? JSON.parse(pollsJson) : {};
    }

    showShareSection(poll) {
        const url = `${window.location.origin}${window.location.pathname}#poll=${poll.id}`;

        this.elements.shareLink.textContent = url;
        this.elements.shareArea.classList.remove('hidden');

        this.generateQRCode(url);
        this.elements.shareArea.scrollIntoView({ behavior: 'smooth' });
    }

    generateQRCode(url) {
        this.elements.qrImg.src = '';
        this.elements.qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&format=png&data=${encodeURIComponent(url)}&margin=10`;

        this.elements.qrImg.onerror = () => {
            this.generateLocalQRCode(url);
        };
    }

    generateLocalQRCode(url) {
        if (typeof QRCode === 'undefined') {
            console.error('QRCode library not found');
            return;
        }

        try {
            const div = document.createElement('div');
            new QRCode(div, {
                text: url,
                width: 200,
                height: 200,
                colorDark: "#000000",
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.H
            });

            const canvas = div.querySelector('canvas');
            if (canvas) {
                this.elements.qrImg.src = canvas.toDataURL();
                this.elements.qrImg.onerror = null;
            } else {
                const img = div.querySelector('img');
                if (img) {
                    this.elements.qrImg.src = img.src;
                    this.elements.qrImg.onerror = null;
                }
            }
        } catch (e) {
            console.error('Local QR generation failed:', e);
        }
    }

    // ==================== POLL LOADING ====================
    loadFromHash() {
        const hash = window.location.hash;
        if (!hash.startsWith('#poll=')) {
            this.showCreator();
            return;
        }

        const pollId = hash.replace('#poll=', '');
        this.loadPoll(pollId);
    }

    loadPoll(pollId) {
        this.showLoading(true);
        try {
            const polls = this.getAllPolls();
            const poll = polls[pollId];

            if (!poll) {
                this.showNotification('التصويت غير موجود!', 'error');
                this.showCreator();
                return;
            }

            this.currentPoll = poll;
            this.showVoter();
            this.updatePollDisplay();

        } catch (error) {
            console.error("Error loading poll:", error);
            this.showNotification('خطأ في تحميل البيانات', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    showCreator() {
        this.elements.creatorCard.classList.remove('hidden');
        this.elements.voterCard.classList.add('hidden');
        this.elements.statsSection.classList.remove('hidden');
    }

    showVoter() {
        this.elements.creatorCard.classList.add('hidden');
        this.elements.voterCard.classList.remove('hidden');
        this.elements.statsSection.classList.add('hidden');
    }

    updatePollDisplay() {
        if (!this.currentPoll) return;

        this.elements.vTitle.textContent = this.currentPoll.title;
        this.elements.vDesc.textContent = this.currentPoll.description || '';

        this.renderVotingOptions();
        this.updateTimer();
        this.checkVotingStatus();
    }

    renderVotingOptions() {
        this.elements.vOptions.innerHTML = '';

        this.currentPoll.options.forEach((option, index) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'voting-option';
            optionElement.innerHTML = `
                <input type="radio" name="voteOption" id="option_${index}" value="${index}" class="vote-radio">
                <label for="option_${index}" class="vote-label">
                    <span class="option-prefix">${this.getOptionPrefix(index)}</span>
                    <span class="option-text">${option.label}</span>
                </label>
            `;
            this.elements.vOptions.appendChild(optionElement);
        });
    }

    getOptionPrefix(index) {
        const type = this.currentPoll.type;
        switch (type) {
            case 'number': return `${index + 1}.`;
            case 'letter': return `${String.fromCharCode(65 + index)}.`;
            case 'emoji':
                const emojis = ['👍', '❤️', '⭐', '🔥', '🚀', '💡', '🎯', '🏆'];
                return emojis[index] || '•';
            default: return '•';
        }
    }

    // ==================== VOTING SYSTEM ====================
    showPinModal() {
        const selectedOption = document.querySelector('input[name="voteOption"]:checked');
        if (!selectedOption) {
            this.showNotification('يرجى اختيار خيار', 'error');
            return;
        }

        this.selectedOptionIndex = parseInt(selectedOption.value);

        if (this.currentPoll.settings.pin) {
            this.elements.pinModal.classList.remove('hidden');
            this.elements.pinInput.focus();
        } else {
            this.submitVote();
        }
    }

    hidePinModal() {
        this.elements.pinModal.classList.add('hidden');
        this.elements.pinInput.value = '';
        this.elements.pinError.classList.add('hidden');
    }

    submitVote() {
        if (this.currentPoll.settings.pin) {
            const enteredPin = this.elements.pinInput.value.trim();
            if (enteredPin !== this.currentPoll.settings.pin) {
                this.elements.pinError.classList.remove('hidden');
                return;
            }
            this.hidePinModal();
        }

        if (this.hasUserVoted()) {
            this.showNotification('لقد قمت بالتصويت مسبقاً!', 'warning');
            this.showResults();
            return;
        }

        this.recordVote();
    }

    hasUserVoted() {
        const voterId = this.getVoterId();
        return this.currentPoll.votedUsers.includes(voterId);
    }

    getVoterId() {
        let voterId = localStorage.getItem('yusvote_voter_id');
        if (!voterId) {
            voterId = 'voter_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('yusvote_voter_id', voterId);
        }
        return voterId;
    }

    recordVote() {
        const voterId = this.getVoterId();

        try {
            const polls = this.getAllPolls();
            const poll = polls[this.currentPoll.id];

            if (poll.votedUsers.includes(voterId)) {
                this.showNotification('لقد قمت بالتصويت مسبقاً!', 'warning');
                return;
            }

            poll.options[this.selectedOptionIndex].votes++;
            poll.totalVotes++;
            poll.votedUsers.push(voterId);

            this.savePoll(poll);
            this.currentPoll = poll;

            this.showNotification('تم التصويت بنجاح!', 'success');
            this.showResults();
            this.updateStats();

        } catch (error) {
            console.error("Vote failed:", error);
            this.showNotification('فشل التصويت', 'error');
        }
    }

    // ==================== RESULTS SYSTEM ====================
    showResults() {
        this.elements.resultsBox.classList.remove('hidden');
        this.renderResults();
    }

    renderResults() {
        this.elements.resultsList.innerHTML = '';

        const totalVotes = this.currentPoll.totalVotes;

        this.currentPoll.options.forEach((option, index) => {
            const percentage = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
            const votesText = option.votes === 1 ? 'صوت' : 'أصوات';

            const resultElement = document.createElement('div');
            resultElement.className = 'result-item';
            resultElement.innerHTML = `
                <div class="result-header">
                    <span class="result-label">${this.getOptionPrefix(index)} ${option.label}</span>
                    <span class="result-stats">${option.votes} ${votesText} (${percentage}%)</span>
                </div>
                <div class="result-bar">
                    <div class="result-fill" style="width: ${percentage}%"></div>
                </div>
            `;
            this.elements.resultsList.appendChild(resultElement);
        });

        const summaryElement = document.createElement('div');
        summaryElement.className = 'results-summary';
        summaryElement.innerHTML = `
            <div class="total-votes">
                <i class="fas fa-users"></i>
                <span>مجموع الأصوات:</span>
                <strong>${totalVotes}</strong>
            </div>
        `;
        this.elements.resultsList.appendChild(summaryElement);
    }

    refreshResults() {
        const polls = this.getAllPolls();
        this.currentPoll = polls[this.currentPoll.id];
        this.renderResults();
        this.showNotification('تم تحديث النتائج', 'info');
    }

    // ==================== TIMER SYSTEM ====================
    updateTimer() {
        if (!this.currentPoll.settings.endTime) {
            this.elements.pollTimer.classList.add('hidden');
            return;
        }

        const endTime = new Date(this.currentPoll.settings.endTime);
        const now = new Date();

        if (now >= endTime) {
            this.elements.pollTimer.innerHTML = `<span>انتهى التصويت</span>`;
            this.elements.voteBtn.disabled = true;
            this.showResults();
            return;
        }

        this.elements.pollTimer.classList.remove('hidden');
        this.startCountdown(endTime);
    }

    startCountdown(endTime) {
        const updateCountdown = () => {
            const now = new Date();
            const timeLeft = endTime - now;

            if (timeLeft <= 0) {
                clearInterval(this.countdownInterval);
                this.updateTimer();
                return;
            }

            const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
            const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

            this.elements.countdown.textContent = `${days}ي ${hours}س ${minutes}د ${seconds}ث`;
        };

        updateCountdown();
        this.countdownInterval = setInterval(updateCountdown, 1000);
    }

    // ==================== SHARING SYSTEM ====================
    copyLink() {
        navigator.clipboard.writeText(this.elements.shareLink.textContent)
            .then(() => this.showNotification('تم نسخ الرابط!', 'success'))
            .catch(err => console.error('Copy failed:', err));
    }

    shareOnWhatsApp() {
        const url = encodeURIComponent(this.elements.shareLink.textContent);
        const text = encodeURIComponent(this.currentPoll?.title || 'شاهد هذا التصويت!');
        window.open(`https://wa.me/?text=${text}%20${url}`, '_blank');
    }

    shareOnTelegram() {
        const url = encodeURIComponent(this.elements.shareLink.textContent);
        const text = encodeURIComponent(this.currentPoll?.title || 'شاهد هذا التصويت!');
        window.open(`https://t.me/share/url?url=${url}&text=${text}`, '_blank');
    }

    shareOnTwitter() {
        const url = encodeURIComponent(this.elements.shareLink.textContent);
        const text = encodeURIComponent(this.currentPoll?.title || 'شاهد هذا التصويت!');
        window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
    }

    downloadQR() {
        const link = document.createElement('a');
        link.download = `yusvote_qr_${this.currentPoll?.id || 'poll'}.png`;
        link.href = this.elements.qrImg.src;
        link.click();
    }

    // ==================== UTILITIES ====================
    clearForm() {
        this.elements.pollTitle.value = '';
        this.elements.pollDesc.value = '';
        this.elements.newOption.value = '';
        this.elements.endTime.value = '';
        this.elements.pollPin.value = '';
        this.options = [];
        this.renderOptions();
        this.elements.shareArea.classList.add('hidden');

        this.showNotification('تم مسح النموذج', 'info');
    }

    openResultsPage() {
        if (!this.currentPoll) return;
        window.open(`results.html?poll=${this.currentPoll.id}`, '_blank');
    }

    checkVotingStatus() {
        if (this.hasUserVoted() || this.isPollEnded(this.currentPoll)) {
            this.showResults();
            this.elements.voteBtn.disabled = true;
        }
    }

    isPollEnded(poll) {
        if (!poll.settings.endTime) return false;
        return new Date() >= new Date(poll.settings.endTime);
    }

    // ==================== STATISTICS ====================
    initStats() {
        this.updateStats();
        setInterval(() => this.updateStats(), 5000);
    }

    updateStats() {
        try {
            const polls = this.getAllPolls();
            const pollArray = Object.values(polls);

            this.elements.totalPolls.textContent = pollArray.length;
            this.elements.totalVotes.textContent = pollArray.reduce((sum, poll) => sum + poll.totalVotes, 0);
            this.elements.activePolls.textContent = pollArray.filter(poll => !this.isPollEnded(poll)).length;
        } catch (error) {
            console.error("Error updating stats:", error);
        }
    }
}

// Initialize
const yusVote = new YusVote();