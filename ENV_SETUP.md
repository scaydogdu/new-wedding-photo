# Environment Setup Guide

This application requires object storage configuration. Follow the steps below for your chosen storage provider.

## Required Environment Variables

Create a `.env` file in the root directory with the following variables:

```bash
PORT=3000
S3_REGION=your-region
S3_ACCESS_KEY_ID=your-access-key-id
S3_SECRET_ACCESS_KEY=your-secret-access-key
S3_BUCKET_NAME=your-bucket-name
S3_ENDPOINT=your-endpoint (optional, see provider-specific instructions)
S3_FORCE_PATH_STYLE=true/false (optional, see provider-specific instructions)
```

---

## Provider-Specific Setup Instructions

### 1. AWS S3 (Amazon Web Services)

**Steps:**
1. Sign in to [AWS Console](https://console.aws.amazon.com/s3/)
2. Create a new S3 bucket
3. Go to IAM → Users → Create User
4. Attach policy: `AmazonS3FullAccess` (or create custom policy with s3:PutObject, s3:GetObject, s3:ListBucket)
5. Create access key for the user

**Configuration:**
```bash
PORT=3000
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
S3_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
S3_BUCKET_NAME=my-wedding-photos
# Leave S3_ENDPOINT empty for AWS S3
S3_FORCE_PATH_STYLE=false
```

**Cost:** Pay-as-you-go, free tier available (5GB storage, 20,000 GET requests)

---

### 2. Cloudflare R2 (Recommended for Cost-Effective Storage)

**Steps:**
1. Sign in to [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Navigate to R2 Object Storage
3. Create a new bucket
4. Go to "Manage R2 API Tokens"
5. Create an API token with "Object Read & Write" permissions
6. Note your Account ID from the R2 overview page

**Configuration:**
```bash
PORT=3000
S3_REGION=auto
S3_ACCESS_KEY_ID=your_r2_access_key_id
S3_SECRET_ACCESS_KEY=your_r2_secret_access_key
S3_BUCKET_NAME=wedding-photos
S3_ENDPOINT=https://YOUR-ACCOUNT-ID.r2.cloudflarestorage.com
S3_FORCE_PATH_STYLE=true
```

**Cost:** 
- Storage: $0.015/GB/month
- No egress fees (best for high-traffic sites)
- 10GB/month free storage

**Why R2?** No bandwidth charges make it ideal for image-heavy applications!

---

### 3. DigitalOcean Spaces

**Steps:**
1. Sign in to [DigitalOcean](https://cloud.digitalocean.com/)
2. Navigate to Spaces
3. Create a new Space (choose a region)
4. Go to API → Spaces Keys
5. Generate a new key

**Configuration:**
```bash
PORT=3000
S3_REGION=nyc3
S3_ACCESS_KEY_ID=your_spaces_key
S3_SECRET_ACCESS_KEY=your_spaces_secret
S3_BUCKET_NAME=your-space-name
S3_ENDPOINT=https://nyc3.digitaloceanspaces.com
S3_FORCE_PATH_STYLE=false
```

**Available Regions:**
- `nyc3` - New York 3
- `sfo3` - San Francisco 3
- `ams3` - Amsterdam 3
- `sgp1` - Singapore 1
- `fra1` - Frankfurt 1

**Cost:** $5/month for 250GB storage + 1TB bandwidth

---

### 4. Backblaze B2 (Budget-Friendly Option)

**Steps:**
1. Sign in to [Backblaze](https://www.backblaze.com/b2/)
2. Create a new bucket
3. Create Application Key with read/write permissions
4. Note the S3-compatible endpoint

**Configuration:**
```bash
PORT=3000
S3_REGION=us-west-004
S3_ACCESS_KEY_ID=your_b2_application_key_id
S3_SECRET_ACCESS_KEY=your_b2_application_key
S3_BUCKET_NAME=your-bucket-name
S3_ENDPOINT=https://s3.us-west-004.backblazeb2.com
S3_FORCE_PATH_STYLE=true
```

**Cost:** 
- Storage: $0.005/GB/month (cheapest option!)
- Bandwidth: First 3x storage is free

---

### 5. MinIO (Self-Hosted)

**Steps:**
1. Install MinIO: `docker run -p 9000:9000 -p 9001:9001 minio/minio server /data --console-address ":9001"`
2. Open http://localhost:9001
3. Login with default credentials (minioadmin/minioadmin)
4. Create a new bucket

**Configuration:**
```bash
PORT=3000
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=minioadmin
S3_SECRET_ACCESS_KEY=minioadmin
S3_BUCKET_NAME=wedding-photos
S3_ENDPOINT=http://localhost:9000
S3_FORCE_PATH_STYLE=true
```

**Cost:** Free (self-hosted)

---

## Bucket Permissions

### Public vs Private Buckets

**Public Bucket** (images accessible via direct URL):
- Configure bucket policy to allow public read access
- Simpler setup but less secure
- Good for: public galleries, marketing sites

**Private Bucket** (recommended):
- Images served through your Node.js server
- Better security and access control
- Current implementation uses this approach
- Good for: user-uploaded content, private galleries

### Example AWS S3 Bucket Policy (Public Read)

If you want to serve images directly from S3 without going through your server:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::your-bucket-name/*"
    }
  ]
}
```

---

## Testing Your Configuration

After setting up your `.env` file, test the connection:

```bash
npm start
```

Try uploading an image. Check the console output for:
- ✅ Successful connection to storage
- ✅ Upload confirmation
- ❌ Any error messages

---

## Troubleshooting

### Error: "AccessDenied"
- Check your access key and secret key are correct
- Verify IAM permissions include s3:PutObject and s3:GetObject
- For AWS S3, ensure bucket policy allows your operations

### Error: "NoSuchBucket"
- Bucket name in `.env` matches the actual bucket name
- For AWS S3, ensure region matches bucket region

### Error: "NetworkingError"
- Check S3_ENDPOINT is correct
- Verify you can access the endpoint from your network
- For self-hosted MinIO, ensure it's running

### Error: "SignatureDoesNotMatch"
- Verify S3_FORCE_PATH_STYLE is set correctly
- For Cloudflare R2 and MinIO, set to `true`
- For AWS S3 and DigitalOcean Spaces, set to `false`

---

## Production Deployment

When deploying to production platforms (Render, Railway, Heroku, etc.), add the environment variables in their dashboard:

1. Don't commit `.env` file to git
2. Add variables one-by-one in hosting platform's UI
3. Redeploy application after adding variables

**Environment Variables to Add:**
- `S3_REGION`
- `S3_ACCESS_KEY_ID`
- `S3_SECRET_ACCESS_KEY`
- `S3_BUCKET_NAME`
- `S3_ENDPOINT` (if applicable)
- `S3_FORCE_PATH_STYLE` (if applicable)

---

## Security Best Practices

1. **Never commit `.env` file to version control**
2. **Use IAM roles** with minimum required permissions
3. **Rotate access keys** regularly
4. **Enable bucket versioning** for data recovery
5. **Set up bucket lifecycle policies** to manage costs
6. **Use HTTPS** for all endpoints
7. **Consider CloudFront/CDN** for better performance

---

## Cost Comparison (for 100GB storage + 1TB bandwidth/month)

| Provider | Storage | Bandwidth | Total |
|----------|---------|-----------|-------|
| Cloudflare R2 | $1.50 | $0 | **$1.50** ⭐ |
| Backblaze B2 | $0.50 | $0 (3x free) | **$0.50** 💰 |
| DigitalOcean | $5 | Included | **$5** |
| AWS S3 | $2.30 | ~$90 | **~$92** |

**Recommendation:** Use Cloudflare R2 for the best balance of performance and cost!

---

For questions or issues, refer to your storage provider's documentation or open an issue in the repository.

