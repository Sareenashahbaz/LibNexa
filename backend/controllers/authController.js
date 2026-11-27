const Auth = require('../models/authModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const register = (req, res) => {

    const {
        username,
        password,
        full_name,
        email,
        phone,
        address
    } = req.body;

    if (!username?.trim() || !password || !full_name?.trim() || !email?.trim()) {
        return res.status(400).json({ message: 'Full name, username, email, and password are required.' });
    }
    if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    Auth.findUserByUsername(username, (err, users) => {

        if (err) {
            return res.status(500).json({
                message: "Error checking username",
                error: err
            });
        }

        if (users.length > 0) {
            return res.status(400).json({
                message: "Username already exists"
            });
        }

        bcrypt.hash(password, 10, (err, hashedPassword) => {

            if (err) {
                return res.status(500).json({
                    message: "Error hashing password",
                    error: err
                });
            }

            Auth.createUser(
                username,
                hashedPassword,
                (err, userResult) => {

                    if (err) {
                        return res.status(500).json({
                            message: "Error creating user",
                            error: err
                        });
                    }

                    Auth.createMember(
    userResult.insertId,
    full_name,
    email,
    phone,
    address,
    (err, memberResult) => {

                            if (err) {
                                return res.status(500).json({
                                    message: "Error creating member profile",
                                    error: err
                                });
                            }

                            res.status(201).json({
                                message: "Member registered successfully",
                                user_id: userResult.insertId,
                                member_id: memberResult.insertId
                            });
                        }
                    );
                }
            );
        });
    });
};

const login = (req, res) => {

    const { username, password } = req.body;

    Auth.findUserByUsername(username, (err, users) => {

        if (err) {
            return res.status(500).json({
                message: "Error finding user",
                error: err
            });
        }

        if (users.length === 0) {
            return res.status(401).json({
                message: "Invalid username or password"
            });
        }

        const user = users[0];

        bcrypt.compare(password, user.password, (err, isMatch) => {

            if (err) {
                return res.status(500).json({
                    message: "Error comparing password",
                    error: err
                });
            }

            if (!isMatch) {
                return res.status(401).json({
                    message: "Invalid username or password"
                });
            }

            if (user.role === 'Member') {
                return Auth.getMemberByUserId(user.user_id, (memberError, members) => {
                    if (memberError) return res.status(500).json({ message: 'Unable to verify membership status.' });
                    if (!members.length || members[0].status !== 'Active') return res.status(403).json({ message: 'Your membership is inactive. Please contact the library.' });
                    return sendLoginResponse();
                });
            }

            return sendLoginResponse();

            function sendLoginResponse() {

           const token = jwt.sign(
    {
        user_id: user.user_id,
        username: user.username,
        role: user.role
    },
    process.env.JWT_SECRET,
    {
        expiresIn: '1d'
    }
);

res.status(200).json({
    message: "Login successful",
    token,
    user: {
        user_id: user.user_id,
        username: user.username,
        role: user.role
    }
});
            }
        });
    });
};
const changePassword = (req, res) => {

    const user_id = req.user.user_id;

    const {
        currentPassword,
        newPassword
    } = req.body;


    // Validate input
    if (!currentPassword || !newPassword) {

        return res.status(400).json({

            message:
                "Current password and new password are required"

        });

    }


    // Basic password length validation
    if (newPassword.length < 6) {

        return res.status(400).json({

            message:
                "New password must be at least 6 characters long"

        });

    }


    // Get current user
    Auth.getUserById(
        user_id,
        (err, users) => {

            if (err) {

                console.error(
                    "Get user for password change error:",
                    err
                );

                return res.status(500).json({

                    message:
                        "Unable to change password"

                });

            }


            if (users.length === 0) {

                return res.status(404).json({

                    message:
                        "User account not found"

                });

            }


            const user = users[0];


            // Verify current password
            bcrypt.compare(
                currentPassword,
                user.password,
                (err, isMatch) => {

                    if (err) {

                        console.error(
                            "Password comparison error:",
                            err
                        );

                        return res.status(500).json({

                            message:
                                "Unable to verify current password"

                        });

                    }


                    if (!isMatch) {

                        return res.status(401).json({

                            message:
                                "Current password is incorrect"

                        });

                    }


                    // Prevent using the same password
                    bcrypt.compare(
                        newPassword,
                        user.password,
                        (err, samePassword) => {

                            if (err) {

                                return res.status(500).json({

                                    message:
                                        "Password validation failed"

                                });

                            }


                            if (samePassword) {

                                return res.status(400).json({

                                    message:
                                        "New password must be different from current password"

                                });

                            }


                            // Hash new password
                            bcrypt.hash(
                                newPassword,
                                10,
                                (err, hashedPassword) => {

                                    if (err) {

                                        console.error(
                                            "Password hashing error:",
                                            err
                                        );

                                        return res.status(500).json({

                                            message:
                                                "Unable to secure new password"

                                        });

                                    }


                                    // Update database
                                    Auth.updatePassword(
                                        user_id,
                                        hashedPassword,
                                        (err, result) => {

                                            if (err) {

                                                console.error(
                                                    "Password update error:",
                                                    err
                                                );

                                                return res.status(500).json({

                                                    message:
                                                        "Unable to update password"

                                                });

                                            }


                                            if (
                                                result.affectedRows === 0
                                            ) {

                                                return res.status(404).json({

                                                    message:
                                                        "User account not found"

                                                });

                                            }


                                            return res.status(200).json({

                                                message:
                                                    "Password changed successfully"

                                            });

                                        }
                                    );

                                }
                            );

                        }
                    );

                }
            );

        }
    );

};

const getProfile = (req, res) => {
    const user_id = req.user.user_id;
    Auth.getUserProfile(user_id, (err, results) => {
        if (err) {
            console.error("Profile fetch error:", err);
            return res.status(500).json({ message: "Unable to fetch user profile" });
        }
        if (results.length === 0) {
            return res.status(404).json({ message: "User profile not found" });
        }
        res.status(200).json({
            message: "Profile fetched successfully",
            profile: results[0]
        });
    });
};

const updateProfile = (req, res) => {
    const user_id = req.user.user_id;
    const profileData = req.body;

    if (!profileData || typeof profileData.username !== 'string' || !profileData.username.trim()) {
        return res.status(400).json({ message: 'Username is required.' });
    }
    if (profileData.username.trim().length > 100) {
        return res.status(400).json({ message: 'Username must be 100 characters or fewer.' });
    }
    if (profileData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileData.email.trim())) {
        return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    profileData.username = profileData.username.trim();

    Auth.updateUserProfile(user_id, profileData, (err, result) => {
        if (err) {
            console.error("Profile update error:", err);
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ message: 'That username or email address is already in use.' });
            }
            return res.status(500).json({ message: "Unable to update profile" });
        }
        res.status(200).json({
            message: "Profile updated successfully",
            profile: { ...profileData, user_id }
        });
    });
};

const uploadProfileImage = (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'Please select a JPG, PNG, or WebP image.' });
    }

    const imagePath = `/uploads/profiles/${req.file.filename}`;
    Auth.updateUserProfileImage(req.user.user_id, imagePath, (err, result) => {
        if (err) {
            console.error('Profile image update error:', err);
            return res.status(500).json({ message: 'Unable to save profile image.' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'User account not found.' });
        }
        return res.status(200).json({
            message: 'Profile image uploaded successfully.',
            profile_image: imagePath
        });
    });
};
// ==========================================
// GET ALL LIBRARIANS
// ==========================================

const getAllLibrarians = (req, res) => {

    Auth.getAllLibrarians((err, librarians) => {

        if (err) {

            console.error(
                "Get librarians error:",
                err
            );

            return res.status(500).json({
                message: "Unable to fetch librarians"
            });

        }

        return res.status(200).json({
            message: "Librarians fetched successfully",
            librarians
        });

    });

};
module.exports = {
    register,
    login,
    changePassword,
    getProfile,
    updateProfile,
    uploadProfileImage,
    getAllLibrarians
};
