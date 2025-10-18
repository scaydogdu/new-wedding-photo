const express = require('express');
const multer = require('multer');
const path = require('path');
const { S3Client, PutObjectCommand, ListObjectsV2Command, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

// Configure Cloudflare R2 (S3-compatible)
const r2Client = new S3Client({
    region: 'auto',
    endpoint: process.env.R2_ENDPOINT, // e.g., https://YOUR-ACCOUNT-ID.r2.cloudflarestorage.com
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    },
});

const BUCKET_NAME = process.env.R2_BUCKET_NAME || 'wedding-photos';

// Configure multer to use memory storage (temporary)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 25 * 1024 * 1024 // 25MB limit
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'));
        }
    }
});

// Serve static files
app.use(express.static(__dirname));

// Upload endpoint
app.post('/upload', upload.array('images', 10), async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ error: 'No files uploaded' });
        }
        
        const uploadPromises = req.files.map(async (file) => {
            // Generate unique filename
            const originalName = path.parse(file.originalname).name
                .replace(/\s+/g, '-')
                .replace(/[^a-zA-Z0-9-_]/g, '');
            
            const ext = path.extname(file.originalname);
            const filename = `${originalName}-${Date.now()}-${crypto.randomUUID()}${ext}`;
            
            // Upload to R2
            const command = new PutObjectCommand({
                Bucket: BUCKET_NAME,
                Key: filename,
                Body: file.buffer,
                ContentType: file.mimetype,
            });
            
            await r2Client.send(command);
            return filename;
        });
        
        const fileNames = await Promise.all(uploadPromises);
        
        res.json({ 
            success: true, 
            message: `Successfully uploaded ${req.files.length} file(s)`,
            files: fileNames 
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Upload failed: ' + error.message });
    }
});

// Get list of uploaded images
app.get('/images', async (req, res) => {
    try {
        const command = new ListObjectsV2Command({
            Bucket: BUCKET_NAME,
            MaxKeys: 100,
        });
        
        const response = await r2Client.send(command);
        
        if (!response.Contents || response.Contents.length === 0) {
            return res.json([]);
        }
        
        // Sort by LastModified, newest first
        const files = response.Contents
            .sort((a, b) => b.LastModified - a.LastModified)
            .map(item => item.Key);
        
        res.json(files);
    } catch (error) {
        console.error('Error listing files:', error);
        res.status(500).json({ error: 'Failed to load images' });
    }
});

// Serve image from R2
app.get('/uploads/:filename', async (req, res) => {
    try {
        const filename = req.params.filename;
        
        // Generate a signed URL that redirects to the image
        const command = new GetObjectCommand({
            Bucket: BUCKET_NAME,
            Key: filename,
        });
        
        // Get the object from R2
        const response = await r2Client.send(command);
        
        // Set content type and stream the image
        res.setHeader('Content-Type', response.ContentType);
        response.Body.pipe(res);
    } catch (error) {
        console.error('Error serving image:', error);
        res.status(404).json({ error: 'Image not found' });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
    console.log(`☁️  Using Cloudflare R2 for storage`);
});

