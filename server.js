require('dotenv').config();
const express = require('express');
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const { S3Client, PutObjectCommand, ListObjectsV2Command, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const app = express();
const PORT = process.env.PORT || 3000;

// Configure S3 Client (works with AWS S3, Cloudflare R2, DigitalOcean Spaces, etc.)
const s3Client = new S3Client({
    region: process.env.S3_REGION || 'us-east-1',
    endpoint: process.env.S3_ENDPOINT, // Optional: for S3-compatible services like R2
    credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
    },
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true', // Required for some S3-compatible services
});

const BUCKET_NAME = process.env.S3_BUCKET_NAME || 'wedding-photos';

// Configure multer to use memory storage (files stored in memory temporarily before uploading to S3)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 25 * 1024 * 1024 // 25MB limit for high-quality wedding photos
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
        
        // Upload all files to S3 in parallel
        const uploadPromises = req.files.map(async (file) => {
            // Sanitize the original filename
            const originalName = path.parse(file.originalname).name
                .replace(/\s+/g, '-')  // Replace spaces with hyphens
                .replace(/[^a-zA-Z0-9-_]/g, '');  // Remove special characters
            
            const ext = path.extname(file.originalname);
            const timestamp = Date.now();
            const uuid = crypto.randomUUID();
            const filename = `${originalName}-${timestamp}-${uuid}${ext}`;
            
            // Upload to S3
            const command = new PutObjectCommand({
                Bucket: BUCKET_NAME,
                Key: filename,
                Body: file.buffer,
                ContentType: file.mimetype,
                // Optional: Make files publicly readable (remove if you want private files)
                // ACL: 'public-read',
            });
            
            await s3Client.send(command);
            return filename;
        });
        
        const fileNames = await Promise.all(uploadPromises);
        
        res.json({ 
            success: true, 
            message: `Successfully uploaded ${req.files.length} file(s) to object storage`,
            files: fileNames 
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Upload failed: ' + error.message });
    }
});

// Get list of uploaded images from S3
app.get('/images', async (req, res) => {
    try {
        const command = new ListObjectsV2Command({
            Bucket: BUCKET_NAME,
            MaxKeys: 100,
        });
        
        const response = await s3Client.send(command);
        
        if (!response.Contents || response.Contents.length === 0) {
            return res.json([]);
        }
        
        // Filter image files and sort by LastModified, newest first
        const files = response.Contents
            .filter(item => {
                const ext = path.extname(item.Key).toLowerCase();
                return ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext);
            })
            .sort((a, b) => b.LastModified - a.LastModified)
            .map(item => item.Key);
        
        res.json(files);
    } catch (error) {
        console.error('Error reading files:', error);
        res.status(500).json({ error: 'Failed to load images' });
    }
});

// Serve images from S3
app.get('/uploads/:filename', async (req, res) => {
    try {
        const filename = req.params.filename;
        
        const command = new GetObjectCommand({
            Bucket: BUCKET_NAME,
            Key: filename,
        });
        
        // Get the object from S3
        const response = await s3Client.send(command);
        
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
    console.log(`☁️  Using object storage: ${BUCKET_NAME}`);
    console.log(`📦 S3 Endpoint: ${process.env.S3_ENDPOINT || 'AWS S3'}`);
});

