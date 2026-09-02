import { useEffect, useRef, useState } from "react";
import {
    FaCheckCircle,
    FaEye,
    FaEyeSlash,
    FaLock,
    FaShieldAlt
} from "react-icons/fa";

import Card from "../../components/ui/Card";
import Loader from "../../components/ui/Loader";

import memberPortalService from "../../services/memberPortalService";
import useMemberProfile from "../../hooks/useMemberProfile";
import { getProfileImageUrl } from "../../utils/profileImage";

import "./MemberProfile.css";

function MemberProfile() {

    const fileInputRef = useRef(null);

    const {
        profile,
        loading,
        error: profileError,
        refreshProfile
    } = useMemberProfile();


    // ==========================================
    // PROFILE FORM
    // ==========================================

    const [formData, setFormData] = useState({
        full_name: "",
        email: "",
        phone: "",
        address: ""
    });


    // ==========================================
    // PASSWORD
    // ==========================================

    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [showCurrentPassword, setShowCurrentPassword] =
        useState(false);

    const [showNewPassword, setShowNewPassword] =
        useState(false);

    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);


    // ==========================================
    // UI STATE
    // ==========================================

    const [saving, setSaving] = useState(false);

    const [uploading, setUploading] = useState(false);

    const [changingPassword, setChangingPassword] =
        useState(false);

    const [editing, setEditing] = useState(false);

    const [error, setError] = useState("");

    const [success, setSuccess] = useState("");

    const [passwordError, setPasswordError] =
        useState("");

    const [passwordSuccess, setPasswordSuccess] =
        useState("");


    // ==========================================
    // APPEARANCE
    // ==========================================

    const [theme, setTheme] = useState(
        localStorage.getItem("app_theme_Member") ||
        "Light Mode"
    );


    // ==========================================
    // LOAD PROFILE DATA
    // ==========================================

    useEffect(() => {

        if (!profile) {
            return;
        }

        const timer = window.setTimeout(() => setFormData({
            full_name: profile.full_name || "",
            email: profile.email || "",
            phone: profile.phone || "",
            address: profile.address || ""
        }), 0);
        return () => window.clearTimeout(timer);

    }, [profile]);


    // ==========================================
    // APPLY THEME
    // ==========================================

    const applyTheme = (selectedTheme) => {

        const root =
            document.documentElement;


        // --------------------------------------
        // DARK MODE
        // --------------------------------------

        if (selectedTheme === "Dark Mode") {

            root.classList.add("dark-theme");

            return;
        }


        // --------------------------------------
        // SYSTEM DEFAULT
        // --------------------------------------

        if (
            selectedTheme ===
            "System Default"
        ) {

            const prefersDark =
                window.matchMedia &&
                window.matchMedia(
                    "(prefers-color-scheme: dark)"
                ).matches;

            root.classList.toggle(
                "dark-theme",
                prefersDark
            );

            return;
        }


        // --------------------------------------
        // LIGHT MODE
        // --------------------------------------

        root.classList.remove(
            "dark-theme"
        );

    };


    // ==========================================
    // INITIALIZE THEME
    // ==========================================

    useEffect(() => {

        const savedTheme =
            localStorage.getItem(
                "app_theme_Member"
            ) || "Light Mode";

        const timer = window.setTimeout(() => setTheme(savedTheme), 0);

        applyTheme(savedTheme);

        return () => window.clearTimeout(timer);

    }, []);


    // ==========================================
    // SYSTEM THEME LISTENER
    // ==========================================

    useEffect(() => {

        if (theme !== "System Default") {
            return;
        }

        const mediaQuery =
            window.matchMedia(
                "(prefers-color-scheme: dark)"
            );


        const handleSystemThemeChange =
            (event) => {

                document.documentElement.classList.toggle(
                    "dark-theme",
                    event.matches
                );

            };


        mediaQuery.addEventListener(
            "change",
            handleSystemThemeChange
        );


        return () => {

            mediaQuery.removeEventListener(
                "change",
                handleSystemThemeChange
            );

        };

    }, [theme]);


    // ==========================================
    // CHANGE THEME
    // ==========================================

    const handleThemeChange = (
        selectedTheme
    ) => {

        setTheme(selectedTheme);

        localStorage.setItem(
            "app_theme_Member",
            selectedTheme
        );

        applyTheme(selectedTheme);

    };


    // ==========================================
    // FORM CHANGE
    // ==========================================

    const handleChange = (event) => {

        const {
            name,
            value
        } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

    };


    // ==========================================
    // UPDATE PROFILE
    // ==========================================

    const handleSave = async () => {

        try {

            setSaving(true);

            setError("");
            setSuccess("");

            await memberPortalService.updateProfile(
                formData
            );

            await refreshProfile({
                silent: true
            });

            setEditing(false);

            setSuccess(
                "Your profile information has been updated successfully."
            );

        } catch (error) {

            console.error(
                "Profile update error:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Unable to update your profile."
            );

        } finally {

            setSaving(false);

        }

    };


    // ==========================================
    // CANCEL EDIT
    // ==========================================

    const handleCancel = () => {

        if (!profile) {
            return;
        }

        setFormData({
            full_name:
                profile.full_name || "",

            email:
                profile.email || "",

            phone:
                profile.phone || "",

            address:
                profile.address || ""
        });

        setEditing(false);

        setError("");
        setSuccess("");

    };


    // ==========================================
    // PROFILE IMAGE
    // ==========================================

    const handleImageSelect = async (
        event
    ) => {

        const file =
            event.target.files?.[0];

        if (!file) {
            return;
        }

        try {

            setUploading(true);

            setError("");
            setSuccess("");

            const imageFormData =
                new FormData();

            imageFormData.append(
                "profile_image",
                file
            );

            await memberPortalService.uploadProfileImage(
                imageFormData
            );

            await refreshProfile({
                silent: true
            });

            setSuccess(
                "Your profile picture has been updated successfully."
            );

        } catch (error) {

            console.error(
                "Profile image upload error:",
                error
            );

            setError(
                error.response?.data?.message ||
                error.message ||
                "Unable to upload profile picture."
            );

        } finally {

            setUploading(false);

            if (fileInputRef.current) {

                fileInputRef.current.value =
                    "";

            }

        }

    };


    // ==========================================
    // PASSWORD CHANGE
    // ==========================================

    const handlePasswordChange = async (
        event
    ) => {

        event.preventDefault();

        setPasswordError("");
        setPasswordSuccess("");

        const {
            currentPassword,
            newPassword,
            confirmPassword
        } = passwordData;


        // --------------------------------------
        // CURRENT PASSWORD
        // --------------------------------------

        if (!currentPassword) {

            setPasswordError(
                "Please enter your current password."
            );

            return;

        }


        // --------------------------------------
        // MINIMUM LENGTH
        // --------------------------------------

        if (newPassword.length < 6) {

            setPasswordError(
                "Your new password must contain at least 6 characters."
            );

            return;

        }


        // --------------------------------------
        // DIFFERENT PASSWORD
        // --------------------------------------

        if (
            currentPassword ===
            newPassword
        ) {

            setPasswordError(
                "Your new password must be different from your current password."
            );

            return;

        }


        // --------------------------------------
        // CONFIRM PASSWORD
        // --------------------------------------

        if (
            newPassword !==
            confirmPassword
        ) {

            setPasswordError(
                "The new password and confirmation password do not match."
            );

            return;

        }


        try {

            setChangingPassword(true);

            const response =
                await memberPortalService.changePassword(
                    {
                        currentPassword,
                        newPassword
                    }
                );


            setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });


            setPasswordSuccess(
                response?.message ||
                "Password changed successfully. Your account security settings have been updated."
            );

        } catch (error) {

            console.error(
                "Password change error:",
                error
            );

            setPasswordError(
                error.response?.data?.message ||
                "Unable to change your password. Please try again."
            );

        } finally {

            setChangingPassword(false);

        }

    };


    // ==========================================
    // PASSWORD INPUT
    // ==========================================

    const handlePasswordInput = (
        event
    ) => {

        const {
            name,
            value
        } = event.target;

        setPasswordData(
            (previous) => ({
                ...previous,
                [name]: value
            })
        );

        setPasswordError("");
        setPasswordSuccess("");

    };


    // ==========================================
    // PASSWORD STRENGTH
    // ==========================================

    const getPasswordStrength = () => {

        const password =
            passwordData.newPassword;

        if (!password) {

            return {
                label: "",
                level: 0
            };

        }

        let score = 0;

        if (password.length >= 6) {
            score++;
        }

        if (/[A-Z]/.test(password)) {
            score++;
        }

        if (/[0-9]/.test(password)) {
            score++;
        }

        if (/[^A-Za-z0-9]/.test(password)) {
            score++;
        }


        if (score <= 1) {

            return {
                label: "Weak",
                level: 1
            };

        }

        if (score === 2) {

            return {
                label: "Fair",
                level: 2
            };

        }

        if (score === 3) {

            return {
                label: "Good",
                level: 3
            };

        }

        return {
            label: "Strong",
            level: 4
        };

    };


    const passwordStrength =
        getPasswordStrength();


    // ==========================================
    // PASSWORD REQUIREMENTS
    // ==========================================

    const passwordLengthValid =
        passwordData.newPassword.length >= 6;

    const passwordDifferent =
        passwordData.currentPassword &&
        passwordData.newPassword &&
        passwordData.currentPassword !==
        passwordData.newPassword;

    const passwordsMatch =
        passwordData.newPassword &&
        passwordData.confirmPassword &&
        passwordData.newPassword ===
        passwordData.confirmPassword;


    // ==========================================
    // LOADING
    // ==========================================

    if (loading) {

        return (
            <Loader
                text="Loading your profile..."
            />
        );

    }


    // ==========================================
    // PROFILE ERROR
    // ==========================================

    if (!profile) {

        return (

            <section className="resource-page">

                <Card>

                    <div className="profile-error">

                        <h3>
                            Unable to load profile
                        </h3>

                        <p>
                            {profileError ||
                                "Something went wrong."}
                        </p>

                        <button
                            className="profile-primary-btn"
                            onClick={() =>
                                refreshProfile()
                            }
                        >
                            Try Again
                        </button>

                    </div>

                </Card>

            </section>

        );

    }


    // ==========================================
    // PROFILE IMAGE URL
    // ==========================================

    const imageUrl =
        getProfileImageUrl(
            profile?.profile_image
        );


    // ==========================================
    // RENDER
    // ==========================================

    return (

        <section className="resource-page">

            {/* ==========================================
                GLOBAL ALERTS
            ========================================== */}

            {error && (

                <div className="profile-alert profile-alert--error">

                    {error}

                </div>

            )}


            {success && (

                <div className="profile-alert profile-alert--success">

                    <FaCheckCircle />

                    <span>
                        {success}
                    </span>

                </div>

            )}


            {/* ==========================================
                PROFILE OVERVIEW
            ========================================== */}

            <div className="member-profile-primary-grid">
            <Card className="member-profile-card">

                <div className="profile-overview">

                    <div className="profile-avatar-section">

                        <div className="profile-avatar">

                            {imageUrl ? (

                                <img
                                    src={imageUrl}
                                    alt={profile.full_name}
                                />

                            ) : (

                                <span>
                                    {profile.full_name
                                        ?.charAt(0)
                                        ?.toUpperCase() ||
                                        "M"}
                                </span>

                            )}

                        </div>


                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp"
                            hidden
                            onChange={
                                handleImageSelect
                            }
                        />


                        <button
                            type="button"
                            className="profile-secondary-btn"
                            onClick={() =>
                                fileInputRef.current?.click()
                            }
                            disabled={uploading}
                        >

                            {uploading
                                ? "Uploading..."
                                : "Change Photo"}

                        </button>


                        <small>
                            JPG, PNG or WebP · Recommended size up to 2MB
                        </small>

                    </div>


                    <div className="profile-identity">

                        <div>

                            <span className="profile-label">
                                Library Member
                            </span>

                            <h2>
                                {profile.full_name}
                            </h2>

                            <p>
                                {profile.email}
                            </p>

                        </div>


                        <div className="profile-meta">

                            <div>

                                <span>
                                    Member ID
                                </span>

                                <strong>
                                    #{profile.member_id}
                                </strong>

                            </div>


                            <div>

                                <span>
                                    Status
                                </span>

                                <strong
                                    className={
                                        profile.status ===
                                        "Active"
                                            ? "status-active"
                                            : "status-inactive"
                                    }
                                >
                                    {profile.status}
                                </strong>

                            </div>


                            <div>

                                <span>
                                    Member Since
                                </span>

                                <strong>

                                    {profile.membership_date
                                        ? new Date(
                                            profile.membership_date
                                        ).toLocaleDateString()
                                        : "—"}

                                </strong>

                            </div>

                        </div>

                    </div>

                </div>

            </Card>


            {/* ==========================================
                PERSONAL INFORMATION
            ========================================== */}

            <Card className="member-personal-card">

                <div className="profile-section-header">

                    <div>

                        <span className="profile-section-eyebrow">
                            Personal Information
                        </span>

                        <h2>
                            Profile Details
                        </h2>

                        <p>
                            Keep your contact information accurate and up to date.
                        </p>

                    </div>


                    {!editing && (

                        <button
                            type="button"
                            className="profile-primary-btn"
                            onClick={() => {

                                setEditing(true);

                                setError("");
                                setSuccess("");

                            }}
                        >
                            Edit Profile
                        </button>

                    )}

                </div>


                <div className="profile-form">

                    <div className="profile-form-grid">

                        <div className="profile-field">

                            <label>
                                Full Name
                            </label>

                            <input
                                type="text"
                                name="full_name"
                                value={formData.full_name}
                                onChange={handleChange}
                                disabled={!editing}
                                placeholder="Enter your full name"
                            />

                        </div>


                        <div className="profile-field">

                            <label>
                                Email Address
                            </label>

                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                disabled={!editing}
                                placeholder="Enter your email address"
                            />

                        </div>


                        <div className="profile-field">

                            <label>
                                Phone Number
                            </label>

                            <input
                                type="text"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                disabled={!editing}
                                placeholder="Enter your phone number"
                            />

                        </div>


                        <div className="profile-field">

                            <label>
                                Membership Status
                            </label>

                            <input
                                type="text"
                                value={
                                    profile.status || ""
                                }
                                disabled
                            />

                        </div>


                        <div className="profile-field profile-field--full">

                            <label>
                                Address
                            </label>

                            <textarea
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                disabled={!editing}
                                rows="4"
                                placeholder="Enter your address"
                            />

                        </div>

                    </div>


                    {editing && (

                        <div className="profile-form-actions">

                            <button
                                type="button"
                                className="profile-cancel-btn"
                                onClick={handleCancel}
                                disabled={saving}
                            >
                                Cancel
                            </button>


                            <button
                                type="button"
                                className="profile-primary-btn"
                                onClick={handleSave}
                                disabled={saving}
                            >

                                {saving
                                    ? "Saving..."
                                    : "Save Changes"}

                            </button>

                        </div>

                    )}

                </div>

            </Card>
            </div>


            {/* ==========================================
                APPEARANCE
            ========================================== */}

            <div className="member-settings-grid">
            <Card className="member-appearance-card">

                <div className="settings-section-header">

                    <div>

                        <span className="profile-section-eyebrow">
                            Appearance
                        </span>

                        <h2>
                            Theme & Appearance
                        </h2>

                        <p>
                            Customize how your LibNexa member workspace looks.
                        </p>

                    </div>

                </div>


                <div className="appearance-options">


                    {/* ======================================
                        LIGHT
                    ====================================== */}

                    <button
                        type="button"
                        className={`appearance-option ${
                            theme === "Light Mode"
                                ? "appearance-option--active"
                                : ""
                        }`}
                        onClick={() =>
                            handleThemeChange(
                                "Light Mode"
                            )
                        }
                        aria-pressed={
                            theme === "Light Mode"
                        }
                    >

                        <div className="appearance-preview appearance-preview--light">

                            <div className="preview-sidebar" />

                            <div className="preview-content">

                                <span />
                                <span />
                                <span />

                            </div>

                        </div>


                        <div className="appearance-option-info">

                            <strong>
                                ☀️ Light
                            </strong>

                            <span>
                                Use the standard light theme.
                            </span>

                        </div>

                    </button>


                    {/* ======================================
                        DARK
                    ====================================== */}

                    <button
                        type="button"
                        className={`appearance-option ${
                            theme === "Dark Mode"
                                ? "appearance-option--active"
                                : ""
                        }`}
                        onClick={() =>
                            handleThemeChange(
                                "Dark Mode"
                            )
                        }
                        aria-pressed={
                            theme === "Dark Mode"
                        }
                    >

                        <div className="appearance-preview appearance-preview--dark">

                            <div className="preview-sidebar" />

                            <div className="preview-content">

                                <span />
                                <span />
                                <span />

                            </div>

                        </div>


                        <div className="appearance-option-info">

                            <strong>
                                🌙 Dark
                            </strong>

                            <span>
                                Use a darker interface.
                            </span>

                        </div>

                    </button>


                    {/* ======================================
                        SYSTEM
                    ====================================== */}

                    <button
                        type="button"
                        className={`appearance-option ${
                            theme === "System Default"
                                ? "appearance-option--active"
                                : ""
                        }`}
                        onClick={() =>
                            handleThemeChange(
                                "System Default"
                            )
                        }
                        aria-pressed={
                            theme === "System Default"
                        }
                    >

                        <div className="appearance-preview appearance-preview--system">

                            <div className="preview-sidebar" />

                            <div className="preview-content">

                                <span />
                                <span />
                                <span />

                            </div>

                        </div>


                        <div className="appearance-option-info">

                            <strong>
                                💻 System Default
                            </strong>

                            <span>
                                Follow your device preference.
                            </span>

                        </div>

                    </button>

                </div>

            </Card>


            {/* ==========================================
                ACCOUNT SECURITY
            ========================================== */}

            <Card className="member-security-card">

                <div className="security-header">

                    <div className="security-icon">
                        <FaShieldAlt />
                    </div>

                    <div>

                        <span className="profile-section-eyebrow security-card-title">
                            Account Security
                        </span>

                        <h2>
                            Password & Security
                        </h2>

                        <p>
                            Protect your account with a strong and unique password.
                        </p>

                    </div>

                </div>


                <div className="security-divider" />


                <form
                    className="password-form"
                    onSubmit={handlePasswordChange}
                >

                    <div className="password-form-intro">

                        <div className="password-lock-icon">
                            <FaLock />
                        </div>

                        <div>

                            <h3>
                                Change Password
                            </h3>

                            <p>
                                Update your account password below.
                            </p>

                        </div>

                    </div>


                    {/* PASSWORD ERROR */}

                    {passwordError && (

                        <div className="password-alert password-alert--error">

                            <span>
                                {passwordError}
                            </span>

                        </div>

                    )}


                    {/* PASSWORD SUCCESS */}

                    {passwordSuccess && (

                        <div className="password-alert password-alert--success">

                            <FaCheckCircle />

                            <div>

                                <strong>
                                    Password updated
                                </strong>

                                <span>
                                    {passwordSuccess}
                                </span>

                            </div>

                        </div>

                    )}


                    <div className="password-fields">


                        {/* CURRENT PASSWORD */}

                        <div className="profile-field">

                            <label>
                                Current Password
                            </label>

                            <div className="password-input-wrapper">

                                <input
                                    type={
                                        showCurrentPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="currentPassword"
                                    value={
                                        passwordData.currentPassword
                                    }
                                    onChange={
                                        handlePasswordInput
                                    }
                                    placeholder="Enter your current password"
                                    autoComplete="current-password"
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowCurrentPassword(
                                            previous =>
                                                !previous
                                        )
                                    }
                                    aria-label={
                                        showCurrentPassword
                                            ? "Hide current password"
                                            : "Show current password"
                                    }
                                >

                                    {showCurrentPassword
                                        ? <FaEyeSlash />
                                        : <FaEye />}

                                </button>

                            </div>

                        </div>


                        {/* NEW PASSWORD */}

                        <div className="profile-field">

                            <label>
                                New Password
                            </label>

                            <div className="password-input-wrapper">

                                <input
                                    type={
                                        showNewPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="newPassword"
                                    value={
                                        passwordData.newPassword
                                    }
                                    onChange={
                                        handlePasswordInput
                                    }
                                    placeholder="Create a new password"
                                    autoComplete="new-password"
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowNewPassword(
                                            previous =>
                                                !previous
                                        )
                                    }
                                    aria-label={
                                        showNewPassword
                                            ? "Hide new password"
                                            : "Show new password"
                                    }
                                >

                                    {showNewPassword
                                        ? <FaEyeSlash />
                                        : <FaEye />}

                                </button>

                            </div>


                            {/* STRENGTH */}

                            {passwordData.newPassword && (

                                <div className="password-strength">

                                    <div className="password-strength-bars">

                                        {[1, 2, 3, 4].map(
                                            (level) => (

                                                <span
                                                    key={level}
                                                    className={
                                                        level <=
                                                        passwordStrength.level
                                                            ? `strength-active strength-${passwordStrength.level}`
                                                            : ""
                                                    }
                                                />

                                            )
                                        )}

                                    </div>


                                    <span
                                        className={
                                            `password-strength-label strength-text-${passwordStrength.level}`
                                        }
                                    >
                                        {
                                            passwordStrength.label
                                        }
                                    </span>

                                </div>

                            )}

                        </div>


                        {/* CONFIRM PASSWORD */}

                        <div className="profile-field">

                            <label>
                                Confirm New Password
                            </label>

                            <div className="password-input-wrapper">

                                <input
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="confirmPassword"
                                    value={
                                        passwordData.confirmPassword
                                    }
                                    onChange={
                                        handlePasswordInput
                                    }
                                    placeholder="Re-enter your new password"
                                    autoComplete="new-password"
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            previous =>
                                                !previous
                                        )
                                    }
                                    aria-label={
                                        showConfirmPassword
                                            ? "Hide confirmation password"
                                            : "Show confirmation password"
                                    }
                                >

                                    {showConfirmPassword
                                        ? <FaEyeSlash />
                                        : <FaEye />}

                                </button>

                            </div>

                        </div>

                    </div>


                    {/* REQUIREMENTS */}

                    <div className="password-requirements">

                        <h4>
                            Password requirements
                        </h4>


                        <div
                            className={
                                passwordLengthValid
                                    ? "requirement requirement-valid"
                                    : "requirement"
                            }
                        >

                            <span>
                                {passwordLengthValid
                                    ? "✓"
                                    : "○"}
                            </span>

                            <p>
                                At least 6 characters
                            </p>

                        </div>


                        <div
                            className={
                                passwordDifferent
                                    ? "requirement requirement-valid"
                                    : "requirement"
                            }
                        >

                            <span>
                                {passwordDifferent
                                    ? "✓"
                                    : "○"}
                            </span>

                            <p>
                                Must be different from your current password
                            </p>

                        </div>


                        <div
                            className={
                                passwordsMatch
                                    ? "requirement requirement-valid"
                                    : "requirement"
                            }
                        >

                            <span>
                                {passwordsMatch
                                    ? "✓"
                                    : "○"}
                            </span>

                            <p>
                                New passwords must match
                            </p>

                        </div>

                    </div>


                    {/* SUBMIT */}

                    <div className="password-actions">

                        <button
                            type="submit"
                            className="profile-primary-btn password-submit-btn"
                            disabled={
                                changingPassword
                            }
                        >

                            {changingPassword
                                ? "Updating Password..."
                                : "Change Password"}

                        </button>

                    </div>

                </form>

            </Card>
            </div>

        </section>

    );

}

export default MemberProfile;