
const db = require('../config/db');


// ==========================================
// FIND USER BY USERNAME
// ==========================================

const findUserByUsername = (username, callback) => {

    const sql = `
        SELECT *
        FROM users
        WHERE username = ?
    `;

    db.query(sql, [username], callback);

};



// ==========================================
// CREATE USER
// ==========================================

const createUser = (
    username,
    hashedPassword,
    callback
) => {

    const sql = `
        INSERT INTO users
        (username, password, role)
        VALUES (?, ?, 'Member')
    `;

    db.query(
        sql,
        [
            username,
            hashedPassword
        ],
        callback
    );

};



// ==========================================
// CREATE MEMBER
// ==========================================

const createMember = (
    user_id,
    full_name,
    email,
    phone,
    address,
    callback
) => {

    const sql = `
        INSERT INTO members
        (
            user_id,
            full_name,
            email,
            phone,
            address,
            membership_date
        )
        VALUES (?, ?, ?, ?, ?, CURDATE())
    `;

    db.query(
        sql,
        [
            user_id,
            full_name,
            email,
            phone,
            address
        ],
        callback
    );

};



// ==========================================
// GET USER BY ID
// ==========================================

const getUserById = (
    user_id,
    callback
) => {

    const sql = `
        SELECT
            user_id,
            username,
            password,
            role
        FROM users
        WHERE user_id = ?
    `;

    db.query(
        sql,
        [user_id],
        callback
    );

};

const getMemberByUserId = (userId, callback) => {
    db.query('SELECT member_id, status FROM members WHERE user_id = ?', [userId], callback);
};



// ==========================================
// UPDATE PASSWORD
// ==========================================

const updatePassword = (
    user_id,
    hashedPassword,
    callback
) => {

    const sql = `
        UPDATE users
        SET password = ?
        WHERE user_id = ?
    `;

    db.query(
        sql,
        [
            hashedPassword,
            user_id
        ],
        callback
    );

};



// ==========================================
// GET USER PROFILE (WITH MEMBER DATA IF ANY)
// ==========================================
const getUserProfile = (user_id, callback) => {
    const sql = `
        SELECT u.user_id, u.username, u.role, m.member_id, m.full_name, m.email, m.phone, m.address, m.profile_image
        FROM users u
        LEFT JOIN members m ON u.user_id = m.user_id
        WHERE u.user_id = ?
    `;
    db.query(sql, [user_id], callback);
};

// ==========================================
// UPDATE USER PROFILE
// ==========================================
const updateUserProfile = (user_id, profileData, callback) => {
    const { username, full_name, email, phone, address } = profileData;
    const safeEmail = email && email.trim() !== "" ? email.trim() : null;

    const sqlUser = `UPDATE users SET username = ? WHERE user_id = ?`;
    db.query(sqlUser, [username, user_id], (err, resUser) => {
        if (err) return callback(err);

        // Check if member profile exists
        const checkMemberSql = `SELECT member_id FROM members WHERE user_id = ?`;
        db.query(checkMemberSql, [user_id], (err, memberRows) => {
            if (err) return callback(err);

            if (memberRows.length > 0) {
                const sqlMember = `
                    UPDATE members
                    SET full_name = ?, email = ?, phone = ?, address = ?
                    WHERE user_id = ?
                `;
                db.query(sqlMember, [full_name || username, safeEmail, phone || null, address || null, user_id], callback);
            } else if (full_name || safeEmail) {
                const sqlInsertMember = `
                    INSERT INTO members (user_id, full_name, email, phone, address, membership_date)
                    VALUES (?, ?, ?, ?, ?, CURDATE())
                `;
                db.query(sqlInsertMember, [user_id, full_name || username, safeEmail, phone || null, address || null], callback);
            } else {
                callback(null, resUser);
            }
        });
    });
};

const updateUserProfileImage = (userId, imagePath, callback) => {
    const sql = `
        INSERT INTO members (user_id, full_name, membership_date, profile_image)
        SELECT user_id, username, CURDATE(), ?
        FROM users
        WHERE user_id = ?
        ON DUPLICATE KEY UPDATE profile_image = VALUES(profile_image)
    `;
    db.query(sql, [imagePath, userId], callback);
};
// ==========================================
// GET ALL LIBRARIANS
// ==========================================

const getAllLibrarians = (callback) => {

    const sql = `
        SELECT
            user_id,
            username,
            role
        FROM users
        WHERE role = 'Librarian'
        ORDER BY username ASC
    `;

    db.query(sql, callback);

};
// ==========================================
// EXPORT
// ==========================================

module.exports = {

    findUserByUsername,

    createUser,

    createMember,

    getUserById,
    getMemberByUserId,

    updatePassword,

    getUserProfile,

    updateUserProfile,

    updateUserProfileImage,
    
    getAllLibrarians

};


