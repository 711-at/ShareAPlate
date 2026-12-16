const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, 'Full name is required'],
        trim: true,
        minlength: [2, 'Full name must be at least 2 characters'],
        maxlength: [80, 'Full name cannot exceed 80 characters'],
    },
    email: {
        type: String,
        required: [true, 'Email address is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    phone: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true,
        match: [/^[0-9+\-\s()]{7,20}$/, 'Please enter a valid phone number'],
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false,
    },
    role: {
        type: String,
        enum: {
            values: ['donor', 'receiver', 'admin'],
            message: 'Role must be donor, receiver, or admin',
        },
        default: 'receiver',
    },
    location: {
        type: String,
        required: [true, 'Location / city is required'],
        trim: true,
        maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    organizationName: {
        type: String,
        trim: true,
        maxlength: [120, 'Organization name cannot exceed 120 characters'],
        default: '',
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    isSampleData: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true,
});

userSchema.index({ role: 1, isActive: 1 });
userSchema.index({ location: 1 });

// Hash password before saving if it was modified
userSchema.pre('save', async function() {
    if (!this.isModified('password')) {
        return;
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Compare candidate password against stored hash
userSchema.methods.comparePassword = async function(enteredPassword) {
    return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);