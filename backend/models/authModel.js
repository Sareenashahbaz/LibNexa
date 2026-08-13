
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
// EXPORT
// ==========================================

module.exports = {

    findUserByUsername,

    createUser,

    createMember,

    getUserById,

    updatePassword

};

