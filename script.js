// Firebase Configuration
const firebaseConfig = {
    apiKey: "your-api-key-here",
    authDomain: "your-project-id.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project-id.appspot.com",
    messagingSenderId: "your-sender-id",
    appId: "your-app-id"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// DOM Elements
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const welcomeLoginBtn = document.getElementById('welcome-login-btn');
const loginModal = document.getElementById('login-modal');
const closeModal = document.querySelector('.close-modal');
const tabs = document.querySelectorAll('.tab');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const mainNav = document.getElementById('main-nav');
const userWelcome = document.getElementById('user-welcome');
const welcomeText = document.getElementById('welcome-text');
const welcomeScreen = document.getElementById('welcome-screen');
const appContent = document.getElementById('app-content');
const mainFooter = document.getElementById('main-footer');
const alertContainer = document.getElementById('alert-container');
const contactPreference = document.getElementById('contact-preference');
const contactInfoGroup = document.getElementById('contact-info-group');
const contactInfo = document.getElementById('contact-info');

// State Management
let currentUser = null;

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    initAuth();
    setupEventListeners();
});

// Authentication Functions
function initAuth() {
    auth.onAuthStateChanged((user) => {
        if (user) {
            // User is signed in
            currentUser = user;
            handleSuccessfulLogin(user);
            showAlert(`Welcome back, ${user.displayName || user.email}!`, 'success');
        } else {
            // User is signed out
            currentUser = null;
            handleLogout();
        }
    });
}

function handleSuccessfulLogin(user) {
    // Update UI for logged-in state
    welcomeText.textContent = `Welcome, ${user.displayName || user.email.split('@')[0]}!`;
    loginBtn.style.display = 'none';
    logoutBtn.style.display = 'block';
    mainNav.style.display = 'block';
    welcomeScreen.style.display = 'none';
    appContent.style.display = 'block';
    mainFooter.style.display = 'block';
    
    // Load user data
    loadUserData();
}

function handleLogout() {
    // Update UI for logged-out state
    welcomeText.textContent = 'Welcome, User!';
    loginBtn.style.display = 'block';
    logoutBtn.style.display = 'none';
    mainNav.style.display = 'none';
    welcomeScreen.style.display = 'block';
    appContent.style.display = 'none';
    mainFooter.style.display = 'none';
    
    // Clear any user-specific data
    clearUserData();
}

// Event Listeners Setup
function setupEventListeners() {
    // Modal Controls
    loginBtn.addEventListener('click', () => showModal());
    welcomeLoginBtn.addEventListener('click', () => showModal());
    closeModal.addEventListener('click', () => hideModal());
    
    // Close modal when clicking outside
    loginModal.addEventListener('click', (e) => {
        if (e.target === loginModal) {
            hideModal();
        }
    });
    
    // Tab Switching
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.getAttribute('data-tab');
            switchTab(tabName);
        });
    });
    
    // Form Submissions
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);
    
    // Logout
    logoutBtn.addEventListener('click', handleUserLogout);
    
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.getAttribute('data-page');
            showPage(page);
            
            // Update active nav link
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });
    
    // Mood Tracking
    setupMoodTracker();
    
    // Help Request Form
    setupHelpRequest();
    
    // Contact Preference Toggle
    contactPreference.addEventListener('change', toggleContactInfo);
}

// Modal Functions
function showModal() {
    loginModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function hideModal() {
    loginModal.classList.remove('active');
    document.body.style.overflow = 'auto';
    clearForms();
}

function switchTab(tabName) {
    // Update active tab
    tabs.forEach(tab => {
        if (tab.getAttribute('data-tab') === tabName) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });
    
    // Show appropriate form
    if (tabName === 'login') {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
    } else {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
    }
}

// Form Handling
function clearForms() {
    loginForm.reset();
    registerForm.reset();
    document.querySelectorAll('.error-message').forEach(msg => msg.remove());
}

function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    // Basic validation
    if (!validateEmail(email)) {
        showAlert('Please enter a valid university email address.', 'error');
        return;
    }
    
    if (password.length < 6) {
        showAlert('Password must be at least 6 characters long.', 'error');
        return;
    }
    
    // Show loading state
    const submitBtn = loginForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
    submitBtn.disabled = true;
    
    auth.signInWithEmailAndPassword(email, password)
        .then((userCredential) => {
            hideModal();
            showAlert('Login successful!', 'success');
        })
        .catch((error) => {
            console.error('Login error:', error);
            let errorMessage = 'Login failed. ';
            
            switch (error.code) {
                case 'auth/user-not-found':
                    errorMessage += 'No account found with this email.';
                    break;
                case 'auth/wrong-password':
                    errorMessage += 'Incorrect password.';
                    break;
                case 'auth/invalid-email':
                    errorMessage += 'Invalid email address.';
                    break;
                case 'auth/user-disabled':
                    errorMessage += 'This account has been disabled.';
                    break;
                default:
                    errorMessage += 'Please try again.';
            }
            
            showAlert(errorMessage, 'error');
        })
        .finally(() => {
            // Restore button state
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        });
}

function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm').value;
    
    // Validation
    if (!name.trim()) {
        showAlert('Please enter your full name.', 'error');
        return;
    }
    
    if (!validateEmail(email)) {
        showAlert('Please enter a valid university email address.', 'error');
        return;
    }
    
    if (!email.endsWith('@muni.ac.ug')) {
        showAlert('Please use your Muni University email address.', 'error');
        return;
    }
    
    if (password.length < 6) {
        showAlert('Password must be at least 6 characters long.', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showAlert('Passwords do not match.', 'error');
        return;
    }
    
    // Show loading state
    const submitBtn = registerForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';
    submitBtn.disabled = true;
    
    auth.createUserWithEmailAndPassword(email, password)
        .then((userCredential) => {
            const user = userCredential.user;
            
            // Update user profile
            return user.updateProfile({
                displayName: name
            }).then(() => {
                // Create user document in Firestore
                return db.collection('users').doc(user.uid).set({
                    name: name,
                    email: email,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                    lastLogin: firebase.firestore.FieldValue.serverTimestamp()
                });
            });
        })
        .then(() => {
            hideModal();
            showAlert('Account created successfully! Welcome to MuniWell.', 'success');
        })
        .catch((error) => {
            console.error('Registration error:', error);
            let errorMessage = 'Registration failed. ';
            
            switch (error.code) {
                case 'auth/email-already-in-use':
                    errorMessage += 'This email is already registered.';
                    break;
                case 'auth/invalid-email':
                    errorMessage += 'Invalid email address.';
                    break;
                case 'auth/operation-not-allowed':
                    errorMessage += 'Email/password accounts are not enabled.';
                    break;
                case 'auth/weak-password':
                    errorMessage += 'Password is too weak.';
                    break;
                case 'auth/network-request-failed':
                    errorMessage += 'Network error. Please check your connection.';
                    break;
                default:
                    errorMessage += 'Please try again.';
            }
            
            showAlert(errorMessage, 'error');
        })
        .finally(() => {
            // Restore button state
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        });
}

function handleUserLogout() {
    auth.signOut()
        .then(() => {
            showAlert('Logged out successfully.', 'success');
        })
        .catch((error) => {
            console.error('Logout error:', error);
            showAlert('Error logging out. Please try again.', 'error');
        });
}

// Validation Functions
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Alert System
function showAlert(message, type = 'info') {
    const alert = document.createElement('div');
    alert.className = `alert ${type}`;
    alert.innerHTML = `
        <i class="fas fa-${getAlertIcon(type)}"></i>
        <span>${message}</span>
    `;
    
    alertContainer.appendChild(alert);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        alert.remove();
    }, 5000);
}

function getAlertIcon(type) {
    switch (type) {
        case 'success': return 'check-circle';
        case 'error': return 'exclamation-circle';
        case 'warning': return 'exclamation-triangle';
        default: return 'info-circle';
    }
}

// Page Navigation
function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Show selected page
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
    }
}

// Mood Tracker Functions
function setupMoodTracker() {
    const moodOptions = document.querySelectorAll('.mood-option');
    const saveMoodBtn = document.getElementById('save-mood');
    
    let selectedMood = null;
    
    moodOptions.forEach(option => {
        option.addEventListener('click', () => {
            // Remove selected class from all options
            moodOptions.forEach(opt => opt.classList.remove('selected'));
            
            // Add selected class to clicked option
            option.classList.add('selected');
            selectedMood = option.getAttribute('data-mood');
        });
    });
    
    saveMoodBtn.addEventListener('click', () => {
        if (!currentUser) {
            showAlert('Please log in to save your mood.', 'error');
            return;
        }
        
        if (!selectedMood) {
            showAlert('Please select a mood.', 'error');
            return;
        }
        
        const notes = document.getElementById('mood-notes').value;
        const moodData = {
            mood: selectedMood,
            notes: notes,
            timestamp: firebase.firestore.FieldValue.serverTimestamp(),
            date: new Date().toISOString().split('T')[0]
        };
        
        // Save to Firestore
        db.collection('moodEntries').doc(currentUser.uid).collection('entries').add(moodData)
            .then(() => {
                showAlert('Mood saved successfully!', 'success');
                document.getElementById('mood-notes').value = '';
                moodOptions.forEach(opt => opt.classList.remove('selected'));
                selectedMood = null;
                loadMoodHistory();
            })
            .catch((error) => {
                console.error('Error saving mood:', error);
                showAlert('Error saving mood. Please try again.', 'error');
            });
    });
    
    // Load mood history when page is shown
    document.querySelector('[data-page="mood-tracker"]').addEventListener('click', () => {
        if (currentUser) {
            loadMoodHistory();
        }
    });
}

function loadMoodHistory() {
    if (!currentUser) return;
    
    const moodHistory = document.getElementById('mood-history');
    moodHistory.innerHTML = '<p><i class="fas fa-spinner fa-spin"></i> Loading mood history...</p>';
    
    db.collection('moodEntries').doc(currentUser.uid).collection('entries')
        .orderBy('timestamp', 'desc')
        .limit(10)
        .get()
        .then((querySnapshot) => {
            if (querySnapshot.empty) {
                moodHistory.innerHTML = '<p>No mood entries yet. Start tracking your mood!</p>';
                return;
            }
            
            let historyHTML = '';
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                const date = new Date(data.timestamp?.toDate() || data.date);
                const moodIcons = {
                    'excellent': '😄',
                    'good': '😊',
                    'neutral': '😐',
                    'low': '😔',
                    'anxious': '😰'
                };
                
                historyHTML += `
                    <div class="mood-entry">
                        <div class="mood-entry-header">
                            <span class="mood-icon">${moodIcons[data.mood]}</span>
                            <span class="mood-type">${data.mood.charAt(0).toUpperCase() + data.mood.slice(1)}</span>
                            <span class="mood-date">${date.toLocaleDateString()}</span>
                        </div>
                        ${data.notes ? `<p class="mood-notes">${data.notes}</p>` : ''}
                    </div>
                `;
            });
            
            moodHistory.innerHTML = historyHTML;
        })
        .catch((error) => {
            console.error('Error loading mood history:', error);
            moodHistory.innerHTML = '<p>Error loading mood history.</p>';
        });
}

// Help Request Functions
function setupHelpRequest() {
    const helpForm = document.getElementById('help-form');
    
    helpForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (!currentUser) {
            showAlert('Please log in to submit a help request.', 'error');
            return;
        }
        
        const concernType = document.getElementById('concern-type').value;
        const message = document.getElementById('help-message').value;
        const contactPreference = document.getElementById('contact-preference').value;
        const contactInfo = document.getElementById('contact-info').value;
        
        if (!concernType || !message) {
            showAlert('Please fill in all required fields.', 'error');
            return;
        }
        
        const helpData = {
            concernType: concernType,
            message: message,
            contactPreference: contactPreference,
            contactInfo: contactInfo,
            timestamp: firebase.firestore.FieldValue.serverTimestamp(),
            status: 'new',
            userId: currentUser.uid
        };
        
        // Show loading state
        const submitBtn = helpForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
        submitBtn.disabled = true;
        
        db.collection('helpRequests').add(helpData)
            .then(() => {
                showAlert('Help request submitted successfully. A counselor will contact you soon.', 'success');
                helpForm.reset();
                contactInfoGroup.style.display = 'none';
            })
            .catch((error) => {
                console.error('Error submitting help request:', error);
                showAlert('Error submitting help request. Please try again.', 'error');
            })
            .finally(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            });
    });
}

function toggleContactInfo() {
    const preference = contactPreference.value;
    if (preference === 'none') {
        contactInfoGroup.style.display = 'none';
        contactInfo.required = false;
    } else {
        contactInfoGroup.style.display = 'block';
        contactInfo.required = true;
        contactInfo.placeholder = preference === 'email' ? 'Enter your email address' : 'Enter your phone number';
    }
}

// User Data Management
function loadUserData() {
    // Load any user-specific data here
    if (document.getElementById('mood-tracker').classList.contains('active')) {
        loadMoodHistory();
    }
}

function clearUserData() {
    // Clear any user-specific data from UI
    document.getElementById('mood-history').innerHTML = '<p>Your mood entries will appear here.</p>';
}

// Make showPage function globally available for onclick attributes
window.showPage = showPage;