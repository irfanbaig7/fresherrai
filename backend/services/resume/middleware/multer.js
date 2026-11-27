import multer from "multer";

export const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 20 * 1024 * 1024, files: 1 },
    fileFilter(_req, file, callback) {
        if (file.mimetype === "application/pdf") return callback(null, true);
        const error = new Error("Only PDF files are accepted.");
        error.status = 415;
        callback(error);
    },
});
