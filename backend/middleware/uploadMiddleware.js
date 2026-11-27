const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadDirectory = path.join(
    __dirname,
    "../uploads/profiles"
);

// Create directory if it doesn't exist
if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, {
        recursive: true
    });
}


const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        cb(null, uploadDirectory);

    },

    filename: (req, file, cb) => {

        const extension =
            path.extname(file.originalname).toLowerCase();

        // Staff uploads for an official member record photo (both add and edit)
        // use the official-member prefix, while the member-owned profile image
        // retains its existing user-ID naming.
        if (file.fieldname === "official_photo" || req.params.id) {
            return cb(
                null,
                `official-member-${req.params.id || "new"}-${Date.now()}-${Math.round(
                    Math.random() * 1e9
                )}${extension}`
            );
        }

        const filename =
            `member-${req.user?.user_id || "profile"}-${Date.now()}${extension}`;

        cb(null, filename);

    }

});


const fileFilter = (req, file, cb) => {

    const allowedMimeTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp"
    ];

    const allowedExtensions = [
        ".jpg",
        ".jpeg",
        ".png",
        ".webp"
    ];

    const extension =
        path.extname(file.originalname).toLowerCase();


    console.log("Uploaded file:", {
        name: file.originalname,
        mimetype: file.mimetype,
        extension
    });


    if (
        allowedMimeTypes.includes(file.mimetype) ||
        (
            file.mimetype === "application/octet-stream" &&
            allowedExtensions.includes(extension)
        )
    ) {

        cb(null, true);

    } else {

        cb(
            new Error(
                "Only JPG, JPEG, PNG and WebP images are allowed"
            ),
            false
        );

    }

};


const uploadProfileImage = multer({

    storage,

    fileFilter,

    limits: {
        fileSize: 5 * 1024 * 1024
    }

});


module.exports = uploadProfileImage;
