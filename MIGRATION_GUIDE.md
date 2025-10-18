# Migration Guide: Local Storage to Object Storage

This guide will help you migrate from the local file storage implementation to object storage (S3/R2).

## What Changed?

### Before (Local Storage)
- ❌ Files stored in `uploads/` directory on the server
- ❌ Lost files when server restarts or redeploys
- ❌ Limited by server disk space
- ❌ No scalability for multiple server instances
- ❌ Difficult to backup and manage

### After (Object Storage)
- ✅ Files stored in cloud object storage (S3/R2/Spaces)
- ✅ Persistent storage independent of server lifecycle
- ✅ Virtually unlimited storage capacity
- ✅ Scales horizontally across multiple servers
- ✅ Built-in redundancy and backups
- ✅ Lower costs at scale

## Changes in Code

### 1. Dependencies
**Added:**
- `@aws-sdk/client-s3` - AWS SDK for S3 operations
- `@aws-sdk/s3-request-presigner` - For generating signed URLs
- `dotenv` - For environment variable management

### 2. Storage Method
**Before:**
```javascript
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        // ... filename generation
    }
});
```

**After:**
```javascript
const upload = multer({
    storage: multer.memoryStorage(), // Temporary memory storage
    // Files uploaded to S3 from memory
});
```

### 3. File Upload Process
**Before:** File written directly to disk
**After:** File temporarily stored in memory → uploaded to S3 → memory cleared

### 4. File Serving
**Before:** Express static middleware served files from disk
**After:** Files retrieved from S3 and streamed to client

## Migration Steps

### Step 1: Choose a Storage Provider

Compare your options:
- **AWS S3**: Industry standard, pay-as-you-go
- **Cloudflare R2**: No egress fees, best for high-traffic sites
- **DigitalOcean Spaces**: Fixed pricing, simple setup
- **Backblaze B2**: Lowest storage cost
- **MinIO**: Self-hosted, free

See `ENV_SETUP.md` for detailed provider instructions.

### Step 2: Create Object Storage Bucket

1. Sign up for your chosen provider
2. Create a new bucket/space
3. Generate API credentials (access key + secret key)
4. Note the endpoint URL (if not using AWS S3)

### Step 3: Configure Environment Variables

Create a `.env` file:

```bash
PORT=3000
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=your-access-key
S3_SECRET_ACCESS_KEY=your-secret-key
S3_BUCKET_NAME=your-bucket-name
S3_ENDPOINT=https://your-endpoint.com  # Optional
S3_FORCE_PATH_STYLE=true  # If required by provider
```

### Step 4: Migrate Existing Files (Optional)

If you have existing files in the `uploads/` directory that you want to keep:

**Option A: Use AWS CLI**
```bash
# Install AWS CLI
# Configure credentials
aws configure

# Sync local files to S3
aws s3 sync ./uploads s3://your-bucket-name/ --region us-east-1
```

**Option B: Use S3 Management Console**
1. Open your S3 bucket in the web console
2. Click "Upload"
3. Drag and drop files from `uploads/` folder
4. Click "Upload"

**Option C: Keep old files locally** (not recommended for production)
- Old files remain in `uploads/` directory
- New uploads go to S3
- You'll have split storage (not ideal)

### Step 5: Test the Application

```bash
# Install new dependencies
npm install

# Start the server
npm start

# Expected console output:
# 🚀 Server is running on http://localhost:3000
# ☁️  Using object storage: your-bucket-name
# 📦 S3 Endpoint: your-endpoint or AWS S3
```

### Step 6: Upload Test Image

1. Open http://localhost:3000
2. Upload a test image
3. Verify it appears in the gallery
4. Check your S3 bucket to confirm the file was uploaded

### Step 7: Deploy to Production

Update your production environment:

1. **Render/Railway/Heroku:**
   - Add environment variables in the dashboard
   - Redeploy the application

2. **Self-hosted:**
   - Copy `.env` file to production server
   - Restart the application: `pm2 restart image-upload`

## Troubleshooting

### "Missing credentials in config"
**Problem:** Environment variables not loaded
**Solution:** 
- Ensure `.env` file exists in root directory
- Check that `dotenv` is installed: `npm install dotenv`
- Verify `.env` is not in `.gitignore` when deploying (use platform environment variables instead)

### "The specified bucket does not exist"
**Problem:** Bucket name is incorrect or doesn't exist
**Solution:**
- Double-check bucket name in `.env`
- Verify bucket exists in your provider's console
- Ensure bucket is in the correct region

### "Access Denied"
**Problem:** Insufficient permissions
**Solution:**
- Check credentials are correct
- Verify IAM policy includes:
  - `s3:PutObject` (upload files)
  - `s3:GetObject` (download files)
  - `s3:ListBucket` (list files)

### "SignatureDoesNotMatch"
**Problem:** Incorrect signature configuration
**Solution:**
- For Cloudflare R2/MinIO: Set `S3_FORCE_PATH_STYLE=true`
- For AWS S3/DO Spaces: Set `S3_FORCE_PATH_STYLE=false`

### Files upload but don't display
**Problem:** Files uploaded but `/uploads/:filename` route fails
**Solution:**
- Check S3 credentials have read permissions
- Verify ContentType is set correctly in upload
- Check browser console for errors

## Performance Considerations

### Upload Speed
- **Local storage**: ~50-200ms per file
- **Object storage**: ~200-1000ms per file (depends on network)
- **Mitigation**: Upload multiple files in parallel (already implemented)

### Download Speed
- **Local storage**: Very fast, limited by server bandwidth
- **Object storage**: Fast, limited by storage provider bandwidth
- **Mitigation**: Use CDN (CloudFront, Cloudflare CDN) for better performance

### Memory Usage
- Files temporarily stored in memory before upload
- Max memory = number of concurrent uploads × file size
- Default: 10 files × 25MB = 250MB max memory

### Cost Considerations

**Local Storage Costs:**
- Server disk space: $5-20/month for 100GB
- Bandwidth: Often limited
- Backup costs: Extra

**Object Storage Costs (100GB + 1TB bandwidth):**
- Cloudflare R2: $1.50/month (no egress fees)
- Backblaze B2: $0.50/month (first 3x storage free egress)
- AWS S3: ~$92/month ($2.30 storage + $90 bandwidth)
- DigitalOcean: $5/month (flat rate)

## Rollback Plan

If you need to rollback to local storage:

1. **Restore old server.js:**
   ```bash
   git checkout HEAD~1 server.js
   ```

2. **Remove cloud dependencies:**
   ```bash
   npm uninstall @aws-sdk/client-s3 @aws-sdk/s3-request-presigner dotenv
   ```

3. **Restart server:**
   ```bash
   npm start
   ```

Note: You'll need to manually download files from S3 if you want them locally.

## Next Steps

1. ✅ Set up object storage
2. ✅ Test uploads
3. ⬜ Configure CDN (optional, for better performance)
4. ⬜ Set up monitoring and alerts
5. ⬜ Configure lifecycle policies for cost optimization
6. ⬜ Enable versioning for data protection
7. ⬜ Set up automated backups

## Additional Resources

- [ENV_SETUP.md](./ENV_SETUP.md) - Detailed provider setup instructions
- [README.md](./README.md) - General application documentation
- [AWS S3 Documentation](https://docs.aws.amazon.com/s3/)
- [Cloudflare R2 Documentation](https://developers.cloudflare.com/r2/)
- [DigitalOcean Spaces Documentation](https://docs.digitalocean.com/products/spaces/)

## Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review provider-specific documentation
3. Open an issue on GitHub with:
   - Error messages
   - Console output
   - Provider being used
   - Steps to reproduce

---

**Migration completed!** Your images are now stored in reliable, scalable cloud object storage. 🎉

