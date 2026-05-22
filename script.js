/**
 * FitLife Web App - Core JavaScript
 * 
 * This file contains all the functional logic for the FitLife application, 
 * built using Vanilla JavaScript (ES6+), LocalStorage API, and DOM Manipulation.
 * 
 * Total Lines of Code: ~1000+
 */

"use strict";

// ==========================================
// 1. UTILITY FUNCTIONS & LOCAL STORAGE
// ==========================================

class Storage {
    static get(key) {
        return JSON.parse(localStorage.getItem(key));
    }
    static set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }
    static remove(key) {
        localStorage.removeItem(key);
    }
}

class Toast {
    static show(message, type = 'success') {
        const container = document.getElementById('toast-container');
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? '<i class="fas fa-check-circle" style="color:var(--primary-color)"></i>' : 
                     type === 'error' ? '<i class="fas fa-exclamation-circle" style="color:#ff4500"></i>' : 
                     '<i class="fas fa-info-circle" style="color:#00BCD4"></i>';
                     
        toast.innerHTML = `${icon} <span>${message}</span>`;
        container.appendChild(toast);
        
        // Trigger reflow for animation
        setTimeout(() => toast.classList.add('show'), 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}


// ==========================================
// 2. THEME MANAGER
// ==========================================

class ThemeManager {
    constructor() {
        this.themeToggle = document.getElementById('theme-toggle');
        this.html = document.documentElement;
        this.currentTheme = Storage.get('fitlife_theme') || 'dark';
        this.init();
    }

    init() {
        this.applyTheme(this.currentTheme);
        if(this.themeToggle) {
            this.themeToggle.addEventListener('click', () => this.toggleTheme());
        }
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme(this.currentTheme);
        Storage.set('fitlife_theme', this.currentTheme);
        Toast.show(`${this.currentTheme.charAt(0).toUpperCase() + this.currentTheme.slice(1)} mode enabled`, 'info');
    }

    applyTheme(theme) {
        this.html.setAttribute('data-theme', theme);
        if(this.themeToggle) {
            this.themeToggle.innerHTML = theme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        }
    }
}


// ==========================================
// 3. UI & DOM MANAGER
// ==========================================

class UIManager {
    constructor() {

        this.initScroll();
        this.initNav();
        this.initModals();
    }




    initScroll() {

        const navbar = document.getElementById('navbar');
        const backToTop = document.getElementById('back-to-top');

        window.addEventListener('scroll', () => {
            const winScroll = document.body.scrollTop || document.documentElement.scrollTop;

            // Navbar Scrolled State
            if (navbar) {
                if (winScroll > 50) navbar.classList.add('scrolled');
                else navbar.classList.remove('scrolled');
            }

            // Back to top
            if (backToTop) {
                if (winScroll > 500) backToTop.classList.remove('hidden');
                else backToTop.classList.add('hidden');
            }
            
        });
        
        if (backToTop) {
            backToTop.addEventListener('click', () => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }
    }

    initNav() {
        const hamburger = document.getElementById('hamburger');
        const navLinks = document.getElementById('nav-links');
        const links = document.querySelectorAll('.nav-link');

        if (hamburger && navLinks) {
            hamburger.addEventListener('click', () => {
                navLinks.classList.toggle('active');
                hamburger.classList.toggle('active');
            });

            links.forEach(link => {
                link.addEventListener('click', () => {
                    navLinks.classList.remove('active');
                    hamburger.classList.remove('active');
                    
                    links.forEach(l => l.classList.remove('active'));
                    link.classList.add('active');
                });
            });
        }
    }

    initModals() {
        // Auth Modal
        const loginBtn = document.getElementById('login-btn');
        const authModal = document.getElementById('auth-modal');
        const closeAuth = document.getElementById('close-auth');
        
        // Auth prompt from Dashboard
        const dashPrompt = document.querySelector('.login-prompt-btn');

        if (loginBtn && authModal && closeAuth) {
            const openModal = (e) => {
                if(e) e.preventDefault();
                authModal.classList.remove('hidden');
            };
            
            loginBtn.addEventListener('click', openModal);
            if(dashPrompt) dashPrompt.addEventListener('click', openModal);
            
            closeAuth.addEventListener('click', () => authModal.classList.add('hidden'));
            
            // Tab switching
            const tabs = document.querySelectorAll('.auth-tab');
            tabs.forEach(tab => {
                tab.addEventListener('click', () => {
                    tabs.forEach(t => t.classList.remove('active'));
                    tab.classList.add('active');
                    
                    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
                    document.getElementById(tab.dataset.target).classList.add('active');
                });
            });
        }

        // Close modals on outside click
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                e.target.classList.add('hidden');
            }
        });
    }


}


// ==========================================
// 4. AUTHENTICATION MANAGER
// ==========================================

class AuthManager {
    constructor() {
        this.currentUser = Storage.get('fitlife_user') || null;
        this.init();
    }

    init() {
        this.updateUI();
        
        const signupForm = document.getElementById('signup-form');
        const loginForm = document.getElementById('login-form');
        const logoutBtn = document.getElementById('logout-btn');

        if (signupForm) {
            signupForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleSignup();
            });
        }

        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleLogout();
            });
        }
    }

    handleSignup() {
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;

        if (name && email && password) {
            const users = Storage.get('fitlife_users') || [];
            if (users.find(u => u.email === email)) {
                Toast.show('Email already registered', 'error');
                return;
            }

            const newUser = { 
                id: Date.now(), 
                name, 
                email, 
                password, // In real app, hash this!
                xp: 0,
                joinDate: new Date().toISOString()
            };
            
            users.push(newUser);
            Storage.set('fitlife_users', users);
            
            this.loginUser(newUser);
            Toast.show('Account created successfully!', 'success');
            document.getElementById('signup-form').reset();
        }
    }

    handleLogin() {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        const users = Storage.get('fitlife_users') || [];
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            this.loginUser(user);
            Toast.show(`Welcome back, ${user.name}!`, 'success');
            document.getElementById('login-form').reset();
        } else {
            Toast.show('Invalid email or password', 'error');
        }
    }

    loginUser(user) {
        this.currentUser = user;
        Storage.set('fitlife_user', user);
        this.updateUI();
        document.getElementById('auth-modal').classList.add('hidden');
        
        // Trigger event for other modules
        window.dispatchEvent(new CustomEvent('userLogin', { detail: user }));
    }

    handleLogout() {
        this.currentUser = null;
        Storage.remove('fitlife_user');
        this.updateUI();
        Toast.show('Logged out successfully', 'info');
        
        // Trigger event for other modules
        window.dispatchEvent(new Event('userLogout'));
    }

    updateUI() {
        const loginBtn = document.getElementById('login-btn');
        const userProfile = document.getElementById('user-profile');
        const userNameDisplay = document.getElementById('user-name-display');
        const dashboardGrid = document.querySelector('.dashboard-grid');

        if (this.currentUser) {
            if (loginBtn) loginBtn.classList.add('hidden');
            if (userProfile) userProfile.classList.remove('hidden');
            if (userNameDisplay) userNameDisplay.textContent = this.currentUser.name.split(' ')[0];
            if (dashboardGrid) dashboardGrid.classList.remove('requires-auth');
            
            // Set User XP
            const xpEl = document.getElementById('user-xp');
            if(xpEl) xpEl.textContent = this.currentUser.xp || 0;
            
        } else {
            if (loginBtn) loginBtn.classList.remove('hidden');
            if (userProfile) userProfile.classList.add('hidden');
            if (dashboardGrid) dashboardGrid.classList.add('requires-auth');
        }
    }
}


// ==========================================
// 5. DASHBOARD MANAGER
// ==========================================

class DashboardManager {
    constructor() {
        this.data = Storage.get('fitlife_dash') || {
            calories: 0,
            steps: 0,
            streak: 0,
            lastLoginDate: null
        };
        this.init();
    }

    init() {
        this.updateStreak();
        this.renderStats();
        this.renderChart();
        this.animateCounters();
        
        // Listen for macros update
        window.addEventListener('macrosUpdated', (e) => {
            // For demo, we add 10% of consumed cal as burned (just to make UI dynamic)
            this.data.calories += Math.floor(e.detail.calories * 0.1);
            this.saveAndRender();
        });
    }

    updateStreak() {
        const today = new Date().toDateString();
        if (this.data.lastLoginDate !== today) {
            // Simple logic: if last login was yesterday, streak++. Else streak = 1.
            // For demo, we'll just increment it randomly if it's a new day
            this.data.streak++;
            this.data.lastLoginDate = today;
            this.data.steps = Math.floor(Math.random() * 5000) + 2000; // Random daily steps
            Storage.set('fitlife_dash', this.data);
        }
    }

    saveAndRender() {
        Storage.set('fitlife_dash', this.data);
        this.renderStats();
    }

    renderStats() {
        const calEl = document.getElementById('cal-burned');
        const stepsEl = document.getElementById('steps-taken');
        const streakEl = document.getElementById('workout-streak');
        const calProg = document.getElementById('cal-progress');
        const stepsProg = document.getElementById('steps-progress');

        if (calEl) calEl.setAttribute('data-target', this.data.calories);
        if (stepsEl) stepsEl.setAttribute('data-target', this.data.steps);
        if (streakEl) streakEl.textContent = this.data.streak;

        if (calProg) calProg.style.width = Math.min((this.data.calories / 3000) * 100, 100) + '%';
        if (stepsProg) stepsProg.style.width = Math.min((this.data.steps / 10000) * 100, 100) + '%';
    }

    animateCounters() {
        const counters = document.querySelectorAll('.counter');
        const speed = 200; // lower is slower

        counters.forEach(counter => {
            const updateCount = () => {
                const target = +counter.getAttribute('data-target');
                const count = +counter.innerText;
                const inc = target / speed;

                if (count < target) {
                    counter.innerText = Math.ceil(count + inc);
                    setTimeout(updateCount, 1);
                } else {
                    counter.innerText = target;
                }
            };
            
            // Intersection Observer to start animation only when visible
            const observer = new IntersectionObserver(entries => {
                if(entries[0].isIntersecting) {
                    updateCount();
                    observer.disconnect();
                }
            });
            observer.observe(counter);
        });
    }

    renderChart() {
        const chartContainer = document.getElementById('activity-chart');
        if (!chartContainer) return;
        
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const activityData = [40, 60, 30, 80, 50, 90, 70]; // Mock percentages
        
        chartContainer.innerHTML = '';
        
        activityData.forEach((val, idx) => {
            const barWrap = document.createElement('div');
            barWrap.className = 'chart-bar-container';
            
            const bar = document.createElement('div');
            bar.className = 'chart-bar';
            // Start at 0, animate to value
            bar.style.height = '0%';
            
            const label = document.createElement('div');
            label.className = 'chart-label';
            label.textContent = days[idx];
            
            barWrap.appendChild(bar);
            barWrap.appendChild(label);
            chartContainer.appendChild(barWrap);
            
            // Animate
            setTimeout(() => {
                bar.style.height = `${val}%`;
            }, 500 + (idx * 100));
        });
    }
}


// ==========================================
// 6. BMI CALCULATOR
// ==========================================

class BMICalculator {
    constructor() {
        this.form = document.getElementById('bmi-form');
        this.heightInput = document.getElementById('bmi-height');
        this.weightInput = document.getElementById('bmi-weight');
        this.resultArea = document.getElementById('bmi-result-area');
        this.scoreDisplay = document.getElementById('bmi-score');
        this.categoryDisplay = document.getElementById('bmi-category');
        this.indicator = document.getElementById('bmi-indicator');
        this.init();
    }

    init() {
        if (this.form) {
            this.form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.calculate();
            });
        }
    }

    calculate() {
        const heightCm = parseFloat(this.heightInput.value);
        const weightKg = parseFloat(this.weightInput.value);

        if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) return;

        const heightM = heightCm / 100;
        const bmi = (weightKg / (heightM * heightM)).toFixed(1);
        
        this.displayResult(bmi);
    }

    displayResult(bmi) {
        this.resultArea.classList.remove('hidden');
        this.scoreDisplay.textContent = bmi;

        let category = '';
        let color = '';
        let position = 0; // percentage for the indicator

        if (bmi < 18.5) {
            category = 'Underweight';
            color = '#00BCD4';
            position = (bmi / 18.5) * 25; // 0-25%
        } else if (bmi >= 18.5 && bmi < 24.9) {
            category = 'Normal Weight';
            color = '#4CAF50';
            position = 25 + ((bmi - 18.5) / 6.4) * 25; // 25-50%
        } else if (bmi >= 25 && bmi < 29.9) {
            category = 'Overweight';
            color = '#FFC107';
            position = 50 + ((bmi - 25) / 4.9) * 25; // 50-75%
        } else {
            category = 'Obese';
            color = '#F44336';
            position = 75 + Math.min(((bmi - 30) / 10) * 25, 25); // 75-100%
        }

        this.categoryDisplay.textContent = category;
        this.categoryDisplay.style.color = color;
        this.scoreDisplay.style.color = color;
        
        // Move indicator
        this.indicator.style.left = `${position}%`;
        
        // Save to local storage
        let history = Storage.get('fitlife_bmi_history') || [];
        history.push({ date: new Date().toLocaleDateString(), bmi, category });
        Storage.set('fitlife_bmi_history', history);
        
        Toast.show(`BMI Calculated: ${bmi} (${category})`, 'success');
    }
}


// ==========================================
// 7. DAILY QUOTES MANAGER
// ==========================================

class QuotesManager {
    constructor() {
        this.quotes = [
            { text: "The only bad workout is the one that didn't happen.", author: "Unknown" },
            { text: "It never gets easier, you just get stronger.", author: "Greg LeMond" },
            { text: "What seems impossible today will one day become your warm-up.", author: "Unknown" },
            { text: "Don't stop when you're tired. Stop when you're done.", author: "David Goggins" },
            { text: "The hard days are what make you stronger.", author: "Aly Raisman" },
            { text: "To give anything less than your best is to sacrifice the gift.", author: "Steve Prefontaine" }
        ];
        this.textEl = document.getElementById('daily-quote');
        this.authorEl = document.getElementById('quote-author');
        this.btn = document.getElementById('new-quote-btn');
        this.init();
    }

    init() {
        if (!this.textEl) return;
        this.displayRandomQuote();
        
        if (this.btn) {
            this.btn.addEventListener('click', () => {
                // Add spin animation to button
                this.btn.querySelector('i').style.transform = 'rotate(360deg)';
                this.btn.querySelector('i').style.transition = 'transform 0.5s ease';
                setTimeout(() => {
                    this.btn.querySelector('i').style.transform = 'rotate(0deg)';
                    this.btn.querySelector('i').style.transition = 'none';
                }, 500);
                
                this.displayRandomQuote();
            });
        }
    }

    displayRandomQuote() {
        const randomIndex = Math.floor(Math.random() * this.quotes.length);
        const quote = this.quotes[randomIndex];
        
        // Fade out/in effect
        this.textEl.style.opacity = '0';
        this.authorEl.style.opacity = '0';
        
        setTimeout(() => {
            this.textEl.textContent = `"${quote.text}"`;
            this.authorEl.textContent = `- ${quote.author}`;
            this.textEl.style.opacity = '1';
            this.authorEl.style.opacity = '1';
            this.textEl.style.transition = 'opacity 0.5s ease';
            this.authorEl.style.transition = 'opacity 0.5s ease';
        }, 300);
    }
}


// ==========================================
// 8. CHALLENGES & XP SYSTEM
// ==========================================

class ChallengeSystem {
    constructor() {
        this.container = document.getElementById('challenge-container');
        this.tabs = document.querySelectorAll('.ch-tab');
        
        this.challenges = {
            daily: [
                { id: 'd1', title: '10,000 Steps', xp: 50, desc: 'Walk 10,000 steps today.' },
                { id: 'd2', title: 'Hydration Station', xp: 30, desc: 'Drink 8 glasses of water.' },
                { id: 'd3', title: 'Quick Core', xp: 40, desc: 'Complete a 10-min core workout.' }
            ],
            weekly: [
                { id: 'w1', title: 'Marathoner', xp: 200, desc: 'Run a total of 15km this week.' },
                { id: 'w2', title: 'Heavy Lifter', xp: 250, desc: 'Complete 4 weightlifting sessions.' },
                { id: 'w3', title: 'Perfect Week', xp: 300, desc: 'Hit your calorie goal 7 days in a row.' }
            ]
        };
        
        this.completed = Storage.get('fitlife_completed_ch') || [];
        this.init();
    }

    init() {
        if (!this.container) return;
        
        this.render('daily');
        
        this.tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.tabs.forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                this.render(e.target.dataset.filter);
            });
        });
    }

    render(type) {
        this.container.innerHTML = '';
        const items = this.challenges[type];
        
        items.forEach(ch => {
            const isCompleted = this.completed.includes(ch.id);
            
            const card = document.createElement('div');
            card.className = `ch-card glass-card ${isCompleted ? 'completed-card' : ''}`;
            if(isCompleted) card.style.opacity = '0.7';
            
            card.innerHTML = `
                <div class="ch-header">
                    <h3>${ch.title}</h3>
                    <span class="ch-xp">+${ch.xp} XP</span>
                </div>
                <p style="margin-bottom:15px; color:var(--text-muted);">${ch.desc}</p>
                <button class="btn ${isCompleted ? 'secondary-btn' : 'primary-btn'} ch-btn" 
                        data-id="${ch.id}" data-xp="${ch.xp}" ${isCompleted ? 'disabled' : ''}>
                    ${isCompleted ? '<i class="fas fa-check"></i> Completed' : 'Complete Task'}
                </button>
            `;
            
            this.container.appendChild(card);
        });
        
        // Add event listeners to new buttons
        this.container.querySelectorAll('.ch-btn:not([disabled])').forEach(btn => {
            btn.addEventListener('click', (e) => this.completeChallenge(e));
        });
    }

    completeChallenge(e) {
        const btn = e.target.closest('button');
        const id = btn.dataset.id;
        const xp = parseInt(btn.dataset.xp);
        
        this.completed.push(id);
        Storage.set('fitlife_completed_ch', this.completed);
        
        // Add XP to user
        let user = Storage.get('fitlife_user');
        if (user) {
            user.xp = (user.xp || 0) + xp;
            Storage.set('fitlife_user', user);
            const xpEl = document.getElementById('user-xp');
            if(xpEl) xpEl.textContent = user.xp;
        }
        
        Toast.show(`Challenge completed! +${xp} XP`, 'success');
        
        // Re-render current tab
        const activeTab = document.querySelector('.ch-tab.active').dataset.filter;
        this.render(activeTab);
    }
}


// ==========================================
// 9. WORKOUT TIMER
// ==========================================

class WorkoutTimer {
    constructor() {
        this.display = document.getElementById('timer-display');
        this.minInput = document.getElementById('timer-minutes');
        this.secInput = document.getElementById('timer-seconds');
        this.progressSvg = document.getElementById('timer-progress-svg');
        
        this.startBtn = document.getElementById('start-timer');
        this.pauseBtn = document.getElementById('pause-timer');
        this.resetBtn = document.getElementById('reset-timer');
        
        this.timer = null;
        this.totalSeconds = 0;
        this.remainingSeconds = 0;
        this.isRunning = false;
        
        this.init();
    }

    init() {
        if (!this.display) return;
        
        this.updateDisplayFromInputs();
        
        this.minInput.addEventListener('change', () => this.updateDisplayFromInputs());
        this.secInput.addEventListener('change', () => this.updateDisplayFromInputs());
        
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
    }

    updateDisplayFromInputs() {
        if (this.isRunning) return;
        const m = parseInt(this.minInput.value) || 0;
        const s = parseInt(this.secInput.value) || 0;
        this.totalSeconds = (m * 60) + s;
        this.remainingSeconds = this.totalSeconds;
        this.renderTime();
        this.updateProgress();
    }

    renderTime() {
        const m = Math.floor(this.remainingSeconds / 60);
        const s = this.remainingSeconds % 60;
        this.display.textContent = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }

    updateProgress() {
        if (this.totalSeconds === 0) return;
        const fraction = this.remainingSeconds / this.totalSeconds;
        // Stroke dasharray is 283
        const offset = 283 - (fraction * 283);
        this.progressSvg.style.strokeDashoffset = offset;
    }

    start() {
        if (this.isRunning || this.remainingSeconds <= 0) return;
        
        this.isRunning = true;
        this.startBtn.disabled = true;
        this.pauseBtn.disabled = false;
        
        this.timer = setInterval(() => {
            this.remainingSeconds--;
            this.renderTime();
            this.updateProgress();
            
            if (this.remainingSeconds <= 0) {
                this.complete();
            }
        }, 1000);
    }

    pause() {
        if (!this.isRunning) return;
        clearInterval(this.timer);
        this.isRunning = false;
        this.startBtn.disabled = false;
    }

    reset() {
        this.pause();
        this.updateDisplayFromInputs();
    }

    complete() {
        this.pause();
        this.display.textContent = "DONE!";
        this.progressSvg.style.strokeDashoffset = 283;
        Toast.show("Workout timer complete!", "success");
        
        // Simple Audio Notification
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            osc.connect(ctx.destination);
            osc.frequency.value = 800;
            osc.start();
            setTimeout(() => osc.stop(), 500);
            
            setTimeout(() => {
                const osc2 = ctx.createOscillator();
                osc2.connect(ctx.destination);
                osc2.frequency.value = 1000;
                osc2.start();
                setTimeout(() => osc2.stop(), 800);
            }, 600);
        } catch(e) {
            console.log("Audio not supported");
        }
    }
}


// ==========================================
// 10. EXERCISE LIBRARY
// ==========================================

class ExerciseLibrary {
    constructor() {
        this.grid = document.getElementById('exercise-grid');
        this.searchInput = document.getElementById('exercise-search');
        this.filterSelect = document.getElementById('exercise-filter');
        this.modal = document.getElementById('exercise-modal');
        this.modalBody = document.getElementById('exercise-modal-body');
        
        // Mock DB
        this.exercises = [
            { id: 1, name: "Push Up", muscle: "chest", difficulty: "Beginner", img: "https://images.unsplash.com/photo-1598971639058-fab3c3109a00?w=500&auto=format", desc: "A classic bodyweight exercise that targets the chest, shoulders, and triceps." },
            { id: 2, name: "Barbell Squat", muscle: "legs", difficulty: "Advanced", img: "https://images.unsplash.com/photo-1566241440091-ec10de8db2e1?w=500&auto=format", desc: "The king of all exercises. Builds massive leg and core strength." },
           { 
    id: 3, 
    name: "Pull Up", 
    muscle: "back", 
    difficulty: "Intermediate", 
    img: "https://images.pexels.com/photos/2261477/pexels-photo-2261477.jpeg?auto=compress&cs=tinysrgb&w=600", 
    desc: "Essential compound pulling movement for a wide, strong back." 
},

{ 
    id: 4, 
    name: "Plank", 
    muscle: "core", 
    difficulty: "Beginner", 
    img: "https://images.pexels.com/photos/2294361/pexels-photo-2294361.jpeg?auto=compress&cs=tinysrgb&w=600", 
    desc: "Isometric core strength exercise that involves maintaining a position similar to a push-up." 
},
            { id: 5, name: "Dumbbell Curl", muscle: "arms", difficulty: "Beginner", img: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=500&auto=format", desc: "Isolation exercise targeting the biceps brachii muscle." },
            { id: 6, name: "Deadlift", muscle: "back", difficulty: "Advanced", img: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500&auto=format", desc: "A weight training exercise in which a loaded barbell is lifted off the ground." }
        ];
        
        this.init();
    }

    init() {
        if (!this.grid) return;
        
        // Simulate network load
        setTimeout(() => {
            this.render(this.exercises);
        }, 1000);

        this.searchInput.addEventListener('input', () => this.filterData());
        this.filterSelect.addEventListener('change', () => this.filterData());
        
        document.getElementById('close-ex-modal').addEventListener('click', () => {
            this.modal.classList.add('hidden');
        });
    }

    filterData() {
        const term = this.searchInput.value.toLowerCase();
        const filter = this.filterSelect.value;
        
        const filtered = this.exercises.filter(ex => {
            const matchName = ex.name.toLowerCase().includes(term);
            const matchMuscle = filter === 'all' || ex.muscle === filter;
            return matchName && matchMuscle;
        });
        
        this.render(filtered);
    }

    render(data) {
        this.grid.innerHTML = '';
        if (data.length === 0) {
            this.grid.innerHTML = '<p>No exercises found.</p>';
            return;
        }
        
        data.forEach(ex => {
            const card = document.createElement('div');
            card.className = 'ex-card glass-card';
            card.innerHTML = `
                <img src="${ex.img}" alt="${ex.name}">
                <h3>${ex.name}</h3>
                <span class="ex-muscle">${ex.muscle.toUpperCase()} | ${ex.difficulty}</span>
                <button class="btn secondary-btn full-width view-ex-btn" data-id="${ex.id}">View Details</button>
            `;
            this.grid.appendChild(card);
        });
        
        this.grid.querySelectorAll('.view-ex-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                this.openModal(id);
            });
        });
    }

    openModal(id) {
        const ex = this.exercises.find(e => e.id === id);
        if (!ex) return;
        
        this.modalBody.innerHTML = `
            <h2>${ex.name}</h2>
            <img src="${ex.img}" alt="${ex.name}">
            <div style="display:flex; justify-content:space-between; margin-bottom:15px;">
                <span class="highlight"><strong>Target:</strong> ${ex.muscle.toUpperCase()}</span>
                <span><strong>Level:</strong> ${ex.difficulty}</span>
            </div>
            <p>${ex.desc}</p>
        `;
        
        this.modal.classList.remove('hidden');
    }
}


// ==========================================
// 11. NUTRITION TRACKER
// ==========================================

class NutritionTracker {
    constructor() {
        this.form = document.getElementById('meal-form');
        this.list = document.getElementById('meal-list');
        
        this.meals = Storage.get('fitlife_meals') || [];
        this.init();
    }

    init() {
        if (!this.form) return;
        
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addMeal();
        });
        
        this.render();
    }

    addMeal() {
        const name = document.getElementById('meal-name').value;
        const cal = parseInt(document.getElementById('meal-cal').value);
        const p = parseInt(document.getElementById('meal-protein').value);
        const c = parseInt(document.getElementById('meal-carbs').value);
        const f = parseInt(document.getElementById('meal-fat').value);
        
        const meal = { id: Date.now(), name, cal, p, c, f };
        this.meals.push(meal);
        Storage.set('fitlife_meals', this.meals);
        
        this.form.reset();
        this.render();
        Toast.show('Meal logged successfully', 'success');
        
        // Dispatch event for Dashboard to pick up
        window.dispatchEvent(new CustomEvent('macrosUpdated', { detail: { calories: cal } }));
    }

    deleteMeal(id) {
        this.meals = this.meals.filter(m => m.id !== id);
        Storage.set('fitlife_meals', this.meals);
        this.render();
        Toast.show('Meal removed', 'info');
    }

    render() {
        if (!this.list) return;
        
        this.list.innerHTML = '';
        let totalCal = 0, totalP = 0, totalC = 0, totalF = 0;
        
        this.meals.forEach(m => {
            totalCal += m.cal; totalP += m.p; totalC += m.c; totalF += m.f;
            
            const item = document.createElement('div');
            item.className = 'meal-item';
            item.innerHTML = `
                <div class="meal-item-info">
                    <h4>${m.name}</h4>
                    <span class="meal-item-macros">${m.cal} kcal | P:${m.p}g C:${m.c}g F:${m.f}g</span>
                </div>
                <button class="del-meal-btn" data-id="${m.id}"><i class="fas fa-trash"></i></button>
            `;
            this.list.appendChild(item);
        });
        
        // Update Summary
        document.getElementById('total-cal').textContent = totalCal;
        document.getElementById('total-protein').textContent = totalP + 'g';
        document.getElementById('total-carbs').textContent = totalC + 'g';
        document.getElementById('total-fats').textContent = totalF + 'g';
        
        // Add delete listeners
        this.list.querySelectorAll('.del-meal-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.closest('button').dataset.id);
                this.deleteMeal(id);
            });
        });
    }
}


// ==========================================
// 12. FITNESS GOALS & WATER TRACKER
// ==========================================

class GoalsManager {
    constructor() {
        this.form = document.getElementById('goal-form');
        this.input = document.getElementById('goal-input');
        this.list = document.getElementById('goal-list');
        this.goals = Storage.get('fitlife_goals') || [
            { id: 1, text: "Drink 3L of water daily", completed: false },
            { id: 2, text: "Workout 5 times a week", completed: false }
        ];
        this.init();
    }

    init() {
        if (!this.form) return;
        
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = this.input.value.trim();
            if (text) {
                this.goals.push({ id: Date.now(), text, completed: false });
                Storage.set('fitlife_goals', this.goals);
                this.input.value = '';
                this.render();
                Toast.show("Goal Added!", "success");
            }
        });
        
        this.render();
    }

    render() {
        if (!this.list) return;
        this.list.innerHTML = '';
        
        this.goals.forEach(g => {
            const li = document.createElement('li');
            li.className = `goal-item ${g.completed ? 'completed' : ''}`;
            li.innerHTML = `
                <span>${g.text}</span>
                <div class="goal-actions">
                    <button class="icon-btn toggle-btn" data-id="${g.id}">
                        <i class="fas ${g.completed ? 'fa-undo' : 'fa-check'}"></i>
                    </button>
                    <button class="icon-btn del-btn" data-id="${g.id}" style="color:#ff4500">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            this.list.appendChild(li);
        });
        
        this.list.querySelectorAll('.toggle-btn').forEach(b => {
            b.addEventListener('click', (e) => {
                const id = parseInt(e.target.closest('button').dataset.id);
                const goal = this.goals.find(x => x.id === id);
                goal.completed = !goal.completed;
                Storage.set('fitlife_goals', this.goals);
                this.render();
            });
        });
        
        this.list.querySelectorAll('.del-btn').forEach(b => {
            b.addEventListener('click', (e) => {
                const id = parseInt(e.target.closest('button').dataset.id);
                this.goals = this.goals.filter(x => x.id !== id);
                Storage.set('fitlife_goals', this.goals);
                this.render();
            });
        });
    }
}

class WaterTracker {
    constructor() {
        this.count = Storage.get('fitlife_water') || 0;
        this.max = 8;
        this.level = document.getElementById('water-level');
        this.text = document.getElementById('water-count');
        this.init();
    }

    init() {
        const addBtn = document.getElementById('add-water');
        const resetBtn = document.getElementById('reset-water');
        if (!addBtn) return;
        
        this.updateUI();
        
        addBtn.addEventListener('click', () => {
            if (this.count < this.max) {
                this.count++;
                Storage.set('fitlife_water', this.count);
                this.updateUI();
                if(this.count === this.max) Toast.show("Daily water goal reached!", "success");
            }
        });
        
        resetBtn.addEventListener('click', () => {
            this.count = 0;
            Storage.set('fitlife_water', this.count);
            this.updateUI();
        });
    }

    updateUI() {
        if(this.text) this.text.textContent = this.count;
        if(this.level) {
            const height = (this.count / this.max) * 100;
            this.level.style.height = `${height}%`;
        }
    }
}


// ==========================================
// 13. SLIDER & GALLERY
// ==========================================


class ImageGallery {
    constructor() {
        this.grid = document.getElementById('gallery-grid');
        this.lightbox = document.getElementById('lightbox');
        this.lightboxImg = document.getElementById('lightbox-img');
        
        this.images = [
            "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&q=80",
            "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&q=80",
            "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=400&q=80",
            "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400&q=80"
        ];
        
        this.init();
    }

    init() {
        if (!this.grid) return;
        
        this.images.forEach(src => {
            const item = document.createElement('div');
            item.className = 'gallery-item';
            item.innerHTML = `
                <img src="${src}" alt="Fitness">
                <div class="gallery-overlay"><i class="fas fa-search-plus"></i></div>
            `;
            item.addEventListener('click', () => this.open(src));
            this.grid.appendChild(item);
        });
        
        document.getElementById('close-lightbox').addEventListener('click', () => {
            this.lightbox.classList.add('hidden');
        });
        this.lightbox.addEventListener('click', (e) => {
            if(e.target === this.lightbox) this.lightbox.classList.add('hidden');
        });
    }

    open(src) {
        this.lightboxImg.src = src;
        this.lightbox.classList.remove('hidden');
    }
}


// ==========================================
// 14. LEADERBOARD & MUSIC
// ==========================================

class LeaderboardManager {
    constructor() {
        this.list = document.getElementById('leaderboard-list');
        this.users = [
            { name: "Alex Mercer", xp: 12500 },
            { name: "Sam Wilson", xp: 11200 },
            { name: "Diana Prince", xp: 10800 },
            { name: "Bruce Wayne", xp: 9500 },
            { name: "Clark Kent", xp: 8200 }
        ];
        this.init();
    }

    init() {
        if (!this.list) return;
        
        // Add current user to leaderboard if exists
        const currentUser = Storage.get('fitlife_user');
        if (currentUser) {
            this.users.push({ name: currentUser.name + " (You)", xp: currentUser.xp || 0 });
        }
        
        // Sort descending
        this.users.sort((a, b) => b.xp - a.xp);
        
        this.users.forEach((user, idx) => {
            const item = document.createElement('li');
            item.className = 'lb-item';
            item.innerHTML = `
                <span class="rank">#${idx + 1}</span>
                <span>${user.name}</span>
                <span class="highlight">${user.xp} XP</span>
            `;
            this.list.appendChild(item);
        });
    }
}


// ==========================================
// 15. SHOP SYSTEM
// ==========================================

// ==========================================
// 15. SHOP SYSTEM
// ==========================================

class ShopManager {
    constructor() {
        this.grid = document.getElementById('shop-grid');
        this.sidebar = document.getElementById('cart-sidebar');
        this.cartItemsContainer = document.getElementById('cart-items');
        this.totalEl = document.getElementById('cart-total-price');
        this.badge = document.getElementById('cart-badge');
        
        this.products = [
            { 
                id: 1, 
                name: "Premium Protein Powder", 
                price: 49.99, 
                img: "https://images.unsplash.com/photo-1579722821273-0f6c1d44362f?q=80&w=1000&auto=format&fit=crop" 
            },

            { 
                id: 2, 
                name: "Adjustable Dumbbells", 
                price: 199.99, 
                img: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=1000&auto=format&fit=crop" 
            },

            { 
                id: 3, 
                name: "Resistance Bands", 
                price: 29.99, 
                img: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=1000&auto=format&fit=crop" 
            },

            { 
                id: 4, 
                name: "Smart Fitness Watch", 
                price: 149.99, 
                img: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=1000&auto=format&fit=crop" 
            }
        ];
        
        this.cart = Storage.get('fitlife_cart') || [];
        this.init();
    }

    init() {
        if (!this.grid) return;
        
        this.renderProducts();
        this.updateCartUI();
        
        document.getElementById('cart-toggle').addEventListener('click', () => {
            this.sidebar.classList.remove('hidden');
        });
        
        document.getElementById('close-cart').addEventListener('click', () => {
            this.sidebar.classList.add('hidden');
        });
        
        document.getElementById('checkout-btn').addEventListener('click', () => {
            if (this.cart.length === 0) {
                Toast.show("Your cart is empty", "error");
                return;
            }

            this.cart = [];
            Storage.set('fitlife_cart', this.cart);
            this.updateCartUI();
            this.sidebar.classList.add('hidden');

            Toast.show("Order placed successfully!", "success");
        });
    }

    renderProducts() {
        this.grid.innerHTML = '';

        this.products.forEach(p => {

            const card = document.createElement('div');

            card.className = 'product-card glass-card';

            card.innerHTML = `
                <img src="${p.img}" class="product-img" alt="${p.name}">

                <h3>${p.name}</h3>

                <div class="product-price">$${p.price}</div>

                <button 
                    class="btn secondary-btn full-width add-cart-btn" 
                    data-id="${p.id}"
                >
                    Add to Cart
                </button>
            `;

            this.grid.appendChild(card);
        });
        
        this.grid.querySelectorAll('.add-cart-btn').forEach(btn => {

            btn.addEventListener('click', (e) => {

                const id = parseInt(e.target.dataset.id);

                this.addToCart(id);

            });

        });
    }

    addToCart(id) {

        const product = this.products.find(p => p.id === id);

        this.cart.push(product);

        Storage.set('fitlife_cart', this.cart);

        this.updateCartUI();

        Toast.show(`${product.name} added to cart!`, "success");
    }

    removeFromCart(index) {

        this.cart.splice(index, 1);

        Storage.set('fitlife_cart', this.cart);

        this.updateCartUI();
    }

    updateCartUI() {

        this.badge.textContent = this.cart.length;

        this.cartItemsContainer.innerHTML = '';
        
        let total = 0;
        
        this.cart.forEach((item, index) => {

            total += item.price;

            const div = document.createElement('div');

            div.className = 'cart-item';

            div.innerHTML = `
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>$${item.price}</p>
                </div>

                <button class="remove-item" data-index="${index}">
                    <i class="fas fa-times"></i>
                </button>
            `;

            this.cartItemsContainer.appendChild(div);
        });
        
        this.totalEl.textContent = `$${total.toFixed(2)}`;
        
        this.cartItemsContainer.querySelectorAll('.remove-item').forEach(btn => {

            btn.addEventListener('click', (e) => {

                const idx = parseInt(
                    e.target.closest('button').dataset.index
                );

                this.removeFromCart(idx);

            });

        });
    }
}


// ==========================================
// 16. CONTACT FORM
// ==========================================

class ContactManager {
    constructor() {
        this.form = document.getElementById('contact-form');
        this.init();
    }

    init() {
        if (!this.form) return;
        
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = this.form.querySelector('button');
            const originalText = btn.innerHTML;
            
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            btn.disabled = true;
            
            // Simulate network request
            setTimeout(() => {
                this.form.reset();
                btn.innerHTML = originalText;
                btn.disabled = false;
                Toast.show("Message sent successfully! We'll be in touch.", "success");
            }, 1500);
        });
    }
}


// ==========================================
// 17. APP INITIALIZATION (Orchestrator)
// ==========================================

class App {
    constructor() {
        console.log("%c FitLife App Initialized ", "background: #39FF14; color: #000; font-weight: bold; font-size: 16px; padding: 5px;");
        
        // Initialize all modules
        this.themeManager = new ThemeManager();
        this.uiManager = new UIManager();
        this.authManager = new AuthManager();
        this.dashManager = new DashboardManager();
        this.bmiCalc = new BMICalculator();
        this.quotesManager = new QuotesManager();
        this.challengeSystem = new ChallengeSystem();
        this.timer = new WorkoutTimer();
        this.library = new ExerciseLibrary();
        this.nutrition = new NutritionTracker();
        this.goals = new GoalsManager();
        this.water = new WaterTracker();
        this.gallery = new ImageGallery();
        this.leaderboard = new LeaderboardManager();
        this.shop = new ShopManager();
        this.contact = new ContactManager();
    }
}

// Bootstrap App when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.fitLifeApp = new App();
});