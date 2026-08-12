import multer from "multer";

// Configure multer for file uploads
const storage = multer.memoryStorage(); 
const upload = multer({ storage });

export default upload;
