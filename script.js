// DOM Elements
const form = document.getElementById('registrationForm');
const notificationBanner = document.getElementById('notification-banner');
const notificationMessage = document.getElementById('notification-message');
const closeNotification = document.getElementById('close-notification');

// Form validation rules
const validationRules = {
    firstName: {
        required: true,
        minLength: 2,
        maxLength: 50,
        pattern: /^[a-zA-Z\s]+$/,
        message: 'First name must be 2-50 characters and contain only letters'
    },
    lastName: {
        required: true,
        minLength: 2,
        maxLength: 50,
        pattern: /^[a-zA-Z\s]+$/,
        message: 'Last name must be 2-50 characters and contain only letters'
    },
    email: {
        required: true,
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        message: 'Please enter a valid email address'
    },
    phone: {
        required: false,
        pattern: /^[0-9]{10}$/,
        message: 'Phone number must be exactly 10 digits'
    },
    password: {
        required: true,
        minLength: 8,
        maxLength: 128,
        message: 'Password must be 8-128 characters long'
    },
    confirmPassword: {
        required: true,
        message: 'Passwords do not match'
    },
    birthDate: {
        required: false,
        message: 'Please enter a valid date'
    },
    terms: {
        required: true,
        message: 'You must agree to the terms and conditions'
    }
};

// Password strength levels
const passwordStrength = {
    weak: { min: 0, max: 2, color: 'weak', text: 'Weak' },
    fair: { min: 3, max: 4, color: 'fair', text: 'Fair' },
    good: { min: 5, max: 6, color: 'good', text: 'Good' },
    strong: { min: 7, max: 8, color: 'strong', text: 'Strong' }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeForm();
    initializeFAQ();
    initializeNotification();
    showWelcomeNotification();
});

// Form initialization
function initializeForm() {
    // Add event listeners to form inputs
    const inputs = form.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => clearError(input));
    });

    // Special handling for password field
    const passwordField = document.getElementById('password');
    passwordField.addEventListener('input', updatePasswordStrength);
    passwordField.addEventListener('blur', () => validateField(passwordField));

    // Confirm password validation
    const confirmPasswordField = document.getElementById('confirmPassword');
    confirmPasswordField.addEventListener('input', () => {
        if (confirmPasswordField.value && passwordField.value) {
            validatePasswordMatch();
        }
    });

    // Form submission
    form.addEventListener('submit', handleFormSubmission);
}

// Field validation
function validateField(field) {
    const fieldName = field.name;
    const value = field.value.trim();
    const rules = validationRules[fieldName];
    
    if (!rules) return true;

    let isValid = true;
    let errorMessage = '';

    // Required field validation
    if (rules.required && !value) {
        isValid = false;
        errorMessage = `${getFieldLabel(fieldName)} is required`;
    }
    // Pattern validation
    else if (value && rules.pattern && !rules.pattern.test(value)) {
        isValid = false;
        errorMessage = rules.message;
    }
    // Length validation
    else if (value && rules.minLength && value.length < rules.minLength) {
        isValid = false;
        errorMessage = rules.message;
    }
    else if (value && rules.maxLength && value.length > rules.maxLength) {
        isValid = false;
        errorMessage = rules.message;
    }

    // Special validation for confirm password
    if (fieldName === 'confirmPassword' && value && passwordField.value !== value) {
        isValid = false;
        errorMessage = 'Passwords do not match';
    }

    // Date validation
    if (fieldName === 'birthDate' && value) {
        const birthDate = new Date(value);
        const today = new Date();
        const age = today.getFullYear() - birthDate.getFullYear();
        
        if (age < 13 || age > 120) {
            isValid = false;
            errorMessage = 'Please enter a valid birth date (age 13-120)';
        }
    }

    displayFieldError(field, isValid, errorMessage);
    return isValid;
}

// Validate password match
function validatePasswordMatch() {
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const confirmPasswordField = document.getElementById('confirmPassword');
    
    if (confirmPassword && password !== confirmPassword) {
        displayFieldError(confirmPasswordField, false, 'Passwords do not match');
        return false;
    } else {
        clearError(confirmPasswordField);
        return true;
    }
}

// Display field error
function displayFieldError(field, isValid, message) {
    const errorElement = document.getElementById(`${field.name}-error`);
    
    if (isValid) {
        field.classList.remove('error');
        errorElement.textContent = '';
    } else {
        field.classList.add('error');
        errorElement.textContent = message;
    }
}

// Clear field error
function clearError(field) {
    const errorElement = document.getElementById(`${field.name}-error`);
    field.classList.remove('error');
    errorElement.textContent = '';
}

// Get field label
function getFieldLabel(fieldName) {
    const labels = {
        firstName: 'First Name',
        lastName: 'Last Name',
        email: 'Email',
        phone: 'Phone Number',
        password: 'Password',
        confirmPassword: 'Confirm Password',
        birthDate: 'Date of Birth',
        terms: 'Terms and Conditions'
    };
    return labels[fieldName] || fieldName;
}

// Password strength calculation
function updatePasswordStrength() {
    const password = document.getElementById('password').value;
    const strengthFill = document.getElementById('strength-fill');
    const strengthText = document.getElementById('strength-text');
    
    if (!password) {
        strengthFill.className = 'strength-fill';
        strengthText.className = 'strength-text';
        strengthText.textContent = 'Enter a password';
        return;
    }

    const score = calculatePasswordStrength(password);
    const level = getPasswordStrengthLevel(score);
    
    strengthFill.className = `strength-fill ${level.color}`;
    strengthText.className = `strength-text ${level.color}`;
    strengthText.textContent = level.text;
}

// Calculate password strength score
function calculatePasswordStrength(password) {
    let score = 0;
    
    // Length check
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    
    // Character variety checks
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;
    
    // Common patterns penalty
    if (/(.)\1{2,}/.test(password)) score--; // Repeated characters
    if (/123|abc|qwe/i.test(password)) score--; // Sequential patterns
    
    return Math.max(0, Math.min(8, score));
}

// Get password strength level
function getPasswordStrengthLevel(score) {
    if (score <= 2) return passwordStrength.weak;
    if (score <= 4) return passwordStrength.fair;
    if (score <= 6) return passwordStrength.good;
    return passwordStrength.strong;
}

// Form submission handler
function handleFormSubmission(e) {
    e.preventDefault();
    
    // Validate all fields
    const inputs = form.querySelectorAll('input[required], select[required]');
    let isFormValid = true;
    
    inputs.forEach(input => {
        if (!validateField(input)) {
            isFormValid = false;
        }
    });
    
    // Validate password match
    if (!validatePasswordMatch()) {
        isFormValid = false;
    }
    
    if (isFormValid) {
        // Simulate form submission
        showNotification('Registration successful! Welcome to our community!', 'success');
        
        // Reset form after successful submission
        setTimeout(() => {
            form.reset();
            clearAllErrors();
            updatePasswordStrength();
        }, 2000);
    } else {
        showNotification('Please fix the errors below and try again.', 'error');
    }
}

// Clear all form errors
function clearAllErrors() {
    const errorElements = form.querySelectorAll('.error-message');
    errorElements.forEach(element => {
        element.textContent = '';
    });
    
    const inputs = form.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.classList.remove('error');
    });
}

// FAQ functionality
function initializeFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => toggleFAQ(item));
    });
}

// Toggle FAQ item
function toggleFAQ(item) {
    const isActive = item.classList.contains('active');
    
    // Close all FAQ items
    document.querySelectorAll('.faq-item').forEach(faqItem => {
        faqItem.classList.remove('active');
    });
    
    // Open clicked item if it wasn't active
    if (!isActive) {
        item.classList.add('active');
    }
}

// Notification system
function initializeNotification() {
    closeNotification.addEventListener('click', hideNotification);
    
    // Auto-hide notification after 5 seconds
    setTimeout(() => {
        hideNotification();
    }, 5000);
}

// Show notification
function showNotification(message, type = 'info') {
    notificationMessage.textContent = message;
    notificationBanner.className = `notification-banner show ${type}`;
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        hideNotification();
    }, 5000);
}

// Hide notification
function hideNotification() {
    notificationBanner.classList.remove('show');
}

// Show welcome notification
function showWelcomeNotification() {
    setTimeout(() => {
        showNotification('Welcome! Please fill out the registration form below.', 'info');
    }, 1000);
}

// Utility function to get password field
const passwordField = document.getElementById('password');
