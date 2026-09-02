
const db = require('../config/db');


// ==========================================
// GET ALL ACTIVE MEMBERS
// ==========================================

const getAllMembers = (callback) => {

    const sql = `
        SELECT *
        FROM members
        WHERE status = 'Active'
    `;

    db.query(sql, callback);
};


// ==========================================
// GET MEMBER BY ID
// ==========================================

const getMemberById = (id, callback) => {

    const sql = `
        SELECT *
        FROM members
        WHERE member_id = ?
    `;

    db.query(sql, [id], callback);
};


// ==========================================
// ADD MEMBER
// ==========================================

const addMember = (memberData, callback) => {

    const sql = `
        INSERT INTO members
        (
            full_name,
            email,
            phone,
            address,
            membership_date
        )
        VALUES (?, ?, ?, ?, ?)
    `;

    const values = [
        memberData.full_name,
        memberData.email,
        memberData.phone,
        memberData.address,
        memberData.membership_date
    ];

    db.query(sql, values, callback);
};


// ==========================================
// UPDATE MEMBER - ADMIN/LIBRARIAN
// ==========================================

const updateMember = (id, memberData, callback) => {

    const sql = `
        UPDATE members
        SET
            full_name = ?,
            email = ?,
            phone = ?,
            address = ?,
            membership_date = ?
        WHERE member_id = ?
    `;

    const values = [
        memberData.full_name,
        memberData.email,
        memberData.phone,
        memberData.address,
        memberData.membership_date,
        id
    ];

    db.query(sql, values, callback);
};


// ==========================================
// DEACTIVATE MEMBER
// ==========================================

const deactivateMember = (id, callback) => {

    const sql = `
        UPDATE members
        SET status = 'Inactive'
        WHERE member_id = ?
    `;

    db.query(sql, [id], callback);
};


// ==========================================
// SEARCH MEMBERS
// ==========================================

const searchMembers = (keyword, callback) => {

    const sql = `
                SELECT member_id, full_name, email, phone, status
        FROM members
                WHERE status = 'Active'
                    AND (full_name LIKE ?
                    OR email LIKE ?
                    OR phone LIKE ?
                    OR CAST(member_id AS CHAR) LIKE ?)
                ORDER BY full_name ASC
                LIMIT 20
    `;

    const searchTerm = `%${keyword}%`;

    db.query(
        sql,
        [searchTerm, searchTerm, searchTerm, searchTerm],
        callback
    );
};


// ==========================================
// GET MEMBER BY USER ID
// ==========================================

const getMemberByUserId = (userId, callback) => {

    const sql = `
        SELECT
            member_id,
            user_id,
            full_name,
            email,
            phone,
            address,
            membership_date,
            status,
            profile_image
        FROM members
        WHERE user_id = ?
    `;

    db.query(
        sql,
        [userId],
        callback
    );
};


// ==========================================
// UPDATE LOGGED-IN MEMBER PROFILE
// ==========================================

const updateProfile = (
    memberId,
    fullName,
    email,
    phone,
    address,
    callback
) => {

    const sql = `
        UPDATE members
        SET
            full_name = ?,
            email = ?,
            phone = ?,
            address = ?
        WHERE member_id = ?
    `;

    db.query(
        sql,
        [
            fullName,
            email,
            phone,
            address,
            memberId
        ],
        callback
    );
};
// ==========================================
// UPDATE PROFILE IMAGE
// ==========================================

const updateProfileImage = (
    memberId,
    profileImage,
    callback
) => {

    const sql = `
        UPDATE members
        SET profile_image = ?
        WHERE member_id = ?
    `;


    db.query(
        sql,
        [
            profileImage,
            memberId
        ],
        callback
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
    deactivateMember,
    searchMembers,
    getMemberByUserId,
    updateProfile,
    updateProfileImage

};

