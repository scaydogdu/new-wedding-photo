# 📸 Image Upload Web Application

A beautiful and simple image upload web application that allows anyone with the URL to upload and view images.

## Features

- 🎨 Modern, responsive UI with gradient design
- 📤 Drag & drop or browse to upload images
- 🖼️ Preview images before uploading
- 📱 Mobile-friendly design
- 🔄 Real-time image gallery
- 🚀 Multiple file upload support
- ✨ Smooth animations and transitions

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Object Storage

This application uses object storage (S3 or S3-compatible services) to store images instead of local disk storage. Create a `.env` file in the root directory:

```bash
# Server Configuration
PORT=3000

# S3 Configuration (choose one of the options below)
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=your-access-key-id
S3_SECRET_ACCESS_KEY=your-secret-access-key
S3_BUCKET_NAME=wedding-photos

# Optional: For S3-compatible services (Cloudflare R2, DigitalOcean Spaces, etc.)
# S3_ENDPOINT=https://your-endpoint.com
# S3_FORCE_PATH_STYLE=true
```

**Supported Storage Providers:**
- **AWS S3** (default)
- **Cloudflare R2** (S3-compatible, no egress fees)
- **DigitalOcean Spaces** (S3-compatible)
- **MinIO** (self-hosted S3-compatible)
- Any S3-compatible object storage service

### 3. Run the Application

```bash
npm start
```

The application will start on `http://localhost:3000`

## Development

For development with auto-restart on file changes:

```bash
npm run dev
```

## Deployment Options

**Important:** Before deploying, make sure to set up your object storage bucket and add the environment variables to your hosting platform.

### Option 1: Deploy to Render (Recommended - Free & Easy)

1. Create an account on [Render.com](https://render.com)
2. Click "New +" and select "Web Service"
3. Connect your GitHub repository (push this code to GitHub first)
4. Configure:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment:** Node
5. Add Environment Variables:
   - `S3_REGION`
   - `S3_ACCESS_KEY_ID`
   - `S3_SECRET_ACCESS_KEY`
   - `S3_BUCKET_NAME`
   - `S3_ENDPOINT` (if using R2 or other S3-compatible service)
   - `S3_FORCE_PATH_STYLE` (if needed)
6. Click "Create Web Service"

Your app will be live at `https://your-app-name.onrender.com`

### Option 2: Deploy to Railway

1. Create an account on [Railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Railway will auto-detect Node.js and deploy

### Option 3: Deploy to Heroku

1. Install [Heroku CLI](https://devcenter.heroku.com/articles/heroku-cli)
2. Run:
```bash
heroku login
heroku create your-app-name
git push heroku main
```

### Option 4: Deploy to DigitalOcean App Platform

1. Create an account on [DigitalOcean](https://www.digitalocean.com)
2. Go to App Platform
3. Create a new app from GitHub repository
4. Configure build and run commands

### Option 5: Self-Host with PM2

If you have your own server:

```bash
# Install PM2 globally
npm install -g pm2

# Start the application
pm2 start server.js --name image-upload

# Make it run on startup
pm2 startup
pm2 save
```

## Configuration

### Storage Provider Setup

#### AWS S3
1. Create an S3 bucket in [AWS Console](https://console.aws.amazon.com/s3/)
2. Create IAM credentials with S3 access
3. Configure `.env`:
```bash
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=your-aws-access-key
S3_SECRET_ACCESS_KEY=your-aws-secret-key
S3_BUCKET_NAME=your-bucket-name
```

#### Cloudflare R2 (Recommended for cost-effective storage)
1. Create an R2 bucket in [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Generate API tokens
3. Configure `.env`:
```bash
S3_REGION=auto
S3_ACCESS_KEY_ID=your-r2-access-key
S3_SECRET_ACCESS_KEY=your-r2-secret-key
S3_BUCKET_NAME=your-bucket-name
S3_ENDPOINT=https://YOUR-ACCOUNT-ID.r2.cloudflarestorage.com
S3_FORCE_PATH_STYLE=true
```

#### DigitalOcean Spaces
1. Create a Space in [DigitalOcean Control Panel](https://cloud.digitalocean.com/spaces)
2. Generate Spaces access keys
3. Configure `.env`:
```bash
S3_REGION=nyc3
S3_ACCESS_KEY_ID=your-spaces-key
S3_SECRET_ACCESS_KEY=your-spaces-secret
S3_BUCKET_NAME=your-space-name
S3_ENDPOINT=https://nyc3.digitaloceanspaces.com
```

### Change Port

Edit `.env` file or set environment variable:

```bash
PORT=8080 npm start
```

### File Size Limit

Edit `server.js` to change the 25MB limit:

```javascript
limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
}
```

### Maximum Files Per Upload

Edit `server.js` to change the limit:

```javascript
app.post('/upload', upload.array('images', 20), async (req, res) => {
```

## File Structure

```
file-upload/
├── index.html          # Main HTML page
├── style.css          # Styles and animations
├── script.js          # Frontend JavaScript
├── server.js          # Express backend server (with S3 object storage)
├── server-with-r2.js  # Alternative R2-specific implementation
├── package.json       # Dependencies and scripts
├── .env               # Environment configuration (not in git)
└── README.md          # This file
```

## Technical Details

- **Frontend:** Vanilla JavaScript, HTML5, CSS3
- **Backend:** Node.js with Express
- **File Upload:** Multer middleware (memory storage)
- **Object Storage:** AWS SDK v3 (S3-compatible)
- **Supported Formats:** JPEG, PNG, GIF, WebP
- **Max File Size:** 25MB per file (configurable)
- **Max Files:** 10 files per upload (configurable)
- **Storage:** Cloud object storage (no local disk storage)

## Security Considerations

For production use, consider adding:

1. Rate limiting to prevent abuse
2. Authentication/authorization
3. File scanning for malware
4. HTTPS/SSL certificates
5. Storage limits per user
6. Image optimization/compression

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers

## License

MIT License - Feel free to use this project for any purpose!

## Support

For issues or questions, please open an issue on the GitHub repository.

---

Made with ❤️ for easy image sharing

