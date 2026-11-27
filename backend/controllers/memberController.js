const Member = require('../models/memberModel');
const { sendEmail } = require('../services/emailService');


// ==========================================
// GET ALL MEMBERS
// ==========================================

const getAllMembers = (req, res) => {

    Member.getAllMembers((err, results) => {

        if (err) {

            return res.status(500).json({
                message: 'Error fetching members',
                error: err
            });

        }

        res.status(200).json(results);

    });

};


// ==========================================
// GET MEMBER BY ID
// ==========================================

const getMemberById = (req, res) => {

    const id = req.params.id;

    Member.getMemberById(
        id,
        (err, results) => {

            if (err) {

                return res.status(500).json({
                    message: 'Error fetching member',
                    error: err
                });

            }

            if (results.length === 0) {

                return res.status(404).json({
                    message: 'Member not found'
                });

            }

            res.status(200).json(results[0]);

        }
    );

};


// ==========================================
// ADD MEMBER
// ==========================================

const addMember = (req, res) => {

    const memberData = req.body;

    const officialPhoto = req.file
        ? `/uploads/profiles/${req.file.filename}`
        : null;

    Member.addMember(
        memberData,
        officialPhoto,
        (err, result) => {

            if (err) {

                if (err.code === 'ER_DUP_ENTRY') {

                    return res.status(400).json({
                        message: 'Email already exists'
                    });

                }

                return res.status(500).json({
                    message: 'Error adding member',
                    error: err
                });

            }


            // Send welcome email
            sendEmail(
                memberData.email,
                'Welcome to Library Management System',
                `Hello ${memberData.full_name},

Welcome to our Library Management System.

Your membership has been created successfully.

Happy Reading!`
            );


            res.status(201).json({

                message: 'Member added successfully',

                member_id: result.insertId

            });

        }
    );

};


// ==========================================
// UPDATE MEMBER
// ADMIN / LIBRARIAN
// ==========================================

const updateMember = (req, res) => {

    const id = req.params.id;

    const memberData = req.body;

    const officialPhoto = req.file
        ? `/uploads/profiles/${req.file.filename}`
        : null;

    Member.updateMember(
        id,
        memberData,
        officialPhoto,
        (err, result) => {

            if (err) {

                if (err.code === 'ER_DUP_ENTRY') {

                    return res.status(400).json({
                        message: 'Email already exists'
                    });

                }

                return res.status(500).json({
                    message: 'Error updating member',
                    error: err
                });

            }


            if (result.affectedRows === 0) {

                return res.status(404).json({
                    message: 'Member not found'
                });

            }


            res.status(200).json({

                message: 'Member updated successfully'

            });

        }
    );

};


// ==========================================
// DEACTIVATE MEMBER
// ADMIN ONLY
// ==========================================

const deactivateMember = (req, res) => {

    const id = req.params.id;

    Member.deactivateMember(
        id,
        (err, result) => {

            if (err) {

                return res.status(500).json({
                    message: 'Error deactivating member',
                    error: err
                });

            }


            if (result.affectedRows === 0) {

                return res.status(404).json({
                    message: 'Member not found'
                });

            }


            res.status(200).json({

                message: 'Member deactivated successfully'

            });

        }
    );

};

// Validates the target before Multer writes a staff-managed official photo.
const ensureMemberExists = (req, res, next) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'Invalid member ID' });
    }

    Member.memberExists(id, (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Error finding member' });
        }
        if (!results.length) {
            return res.status(404).json({ message: 'Member not found' });
        }
        return next();
    });
};

const activateMember = (req, res) => {
    Member.activateMember(req.params.id, (err, result) => {
        if (err) return res.status(500).json({ message: 'Error activating member' });
        if (!result.affectedRows) return res.status(404).json({ message: 'Member not found' });
        return res.status(200).json({ message: 'Member activated successfully' });
    });
};

const emailMember = async (req, res) => {
    const subject = String(req.body.subject || '').trim();
    const message = String(req.body.message || '').trim();
    if (!subject || !message) return res.status(400).json({ message: 'Subject and message are required.' });
    if (subject.length > 200 || message.length > 10000) return res.status(400).json({ message: 'Subject or message is too long.' });

    Member.getMemberById(req.params.id, async (err, members) => {
        if (err) return res.status(500).json({ message: 'Unable to find member.' });
        if (!members.length || !members[0].email) return res.status(404).json({ message: 'Member email address not found.' });
        try {
            const sent = await sendEmail(members[0].email, subject, message);
            if (!sent) return res.status(502).json({ message: 'Unable to send email at this time.' });
            return res.status(200).json({ message: 'Email sent successfully.' });
        } catch (error) {
            return res.status(502).json({ message: 'Unable to send email at this time.' });
        }
    });
};


// ==========================================
// SEARCH MEMBERS
// ==========================================

const searchMembers = (req, res) => {

    const keyword = String(req.query.keyword || '').trim();
    if (keyword.length < 2) return res.status(400).json({ message: 'Enter at least 2 characters to search members.' });

    Member.searchMembers(
        keyword,
        (err, results) => {

            if (err) {

                return res.status(500).json({
                    message: 'Error searching members',
                    error: err
                });

            }

            res.status(200).json(results);

        }
    );

};


// ==========================================
// GET LOGGED-IN MEMBER PROFILE
// ==========================================

const getMyProfile = (req, res) => {

    const userId = req.user.user_id;

    Member.getMemberByUserId(
        userId,
        (err, results) => {

            if (err) {

                console.error(
                    'Profile fetch error:',
                    err
                );

                return res.status(500).json({
                    message: 'Error fetching member profile'
                });

            }


            if (results.length === 0) {

                return res.status(404).json({
                    message: 'Member profile not found'
                });

            }


            res.status(200).json(results[0]);

        }
    );

};


// ==========================================
// UPDATE LOGGED-IN MEMBER PROFILE
// ==========================================

const updateMyProfile = (req, res) => {

    const userId = req.user.user_id;

    const {
        full_name,
        email,
        phone,
        address
    } = req.body;


    // Required fields
    if (!full_name || !email) {

        return res.status(400).json({

            message:
                'Full name and email are required'

        });

    }


    // First find the member using JWT user_id
    Member.getMemberByUserId(
        userId,
        (err, results) => {

            if (err) {

                console.error(
                    'Member lookup error:',
                    err
                );

                return res.status(500).json({

                    message:
                        'Error finding member profile'

                });

            }


            if (results.length === 0) {

                return res.status(404).json({

                    message:
                        'Member profile not found'

                });

            }


            const memberId =
                results[0].member_id;


            // Update profile
            Member.updateProfile(

                memberId,

                full_name,

                email,

                phone,

                address,

                (updateError, updateResult) => {


                    if (updateError) {

                        console.error(
                            'Profile update error:',
                            updateError
                        );


                        if (
                            updateError.code ===
                            'ER_DUP_ENTRY'
                        ) {

                            return res.status(400).json({

                                message:
                                    'Email already exists'

                            });

                        }


                        return res.status(500).json({

                            message:
                                'Profile update failed'

                        });

                    }


                    if (
                        updateResult.affectedRows === 0
                    ) {

                        return res.status(404).json({

                            message:
                                'Profile not found'

                        });

                    }


                    res.status(200).json({

                        message:
                            'Profile updated successfully'

                    });

                }

            );

        }

    );

};
// ==========================================
// UPLOAD PROFILE IMAGE
// ==========================================

const uploadProfileImage = (req, res) => {

    const userId = req.user.user_id;


    if (!req.file) {

        return res.status(400).json({

            message:
                'Please select a profile image'

        });

    }


    // Find logged-in member
    Member.getMemberByUserId(

        userId,

        (err, results) => {

            if (err) {

                console.error(
                    'Member lookup error:',
                    err
                );


                return res.status(500).json({

                    message:
                        'Error finding member profile'

                });

            }


            if (results.length === 0) {

                return res.status(404).json({

                    message:
                        'Member profile not found'

                });

            }


            const memberId =
                results[0].member_id;


            const imagePath =
                `/uploads/profiles/${req.file.filename}`;


            Member.updateProfileImage(

                memberId,

                imagePath,

                (updateError, updateResult) => {

                    if (updateError) {

                        console.error(
                            'Profile image update error:',
                            updateError
                        );


                        return res.status(500).json({

                            message:
                                'Failed to save profile image'

                        });

                    }


                    if (
                        updateResult.affectedRows === 0
                    ) {

                        return res.status(404).json({

                            message:
                                'Member profile not found'

                        });

                    }


                    res.status(200).json({

                        message:
                            'Profile image uploaded successfully',

                        profile_image:
                            imagePath

                    });

                }

            );

        }

    );

};

// ==========================================
// EXPORT
// ==========================================

module.exports = {

    getAllMembers,
    getMemberById,
    addMember,
    updateMember,
    ensureMemberExists,
    deactivateMember,
    activateMember,
    emailMember,
    searchMembers,
    getMyProfile,
    updateMyProfile,
    uploadProfileImage

};
