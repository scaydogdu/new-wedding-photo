# 🚀 Quick Start: Object Storage Setup

**Your application now uses cloud object storage instead of local file storage!**

## ⚡ 5-Minute Setup (Using Cloudflare R2)

### Why Cloudflare R2?
- ✅ No egress/bandwidth fees (free downloads)
- ✅ $0.015/GB/month storage (very affordable)
- ✅ 10GB free storage included
- ✅ S3-compatible API
- ✅ Simple setup

### Steps:

1. **Create Cloudflare Account**
   - Go to https://dash.cloudflare.com/sign-up
   - Sign up for free

2. **Create R2 Bucket**
   - In dashboard, click "R2" in sidebar
   - Click "Create bucket"
   - Name it: `wedding-photos` (or any name you prefer)
   - Click "Create bucket"

3. **Get API Tokens**
   - Click "Manage R2 API Tokens"
   - Click "Create API token"
   - Permissions: Select "Object Read & Write"
   - Click "Create API Token"
   - **IMPORTANT:** Copy the Access Key ID and Secret Access Key (you won't see them again!)

4. **Get Account ID**
   - On R2 overview page, find your Account ID
   - It looks like: `abc123def456ghi789`

5. **Create `.env` File**
   
   Create a file named `.env` in your project root:
   
   ```bash
   PORT=3000
   S3_REGION=auto
   S3_ACCESS_KEY_ID=paste_your_access_key_here
   S3_SECRET_ACCESS_KEY=paste_your_secret_key_here
   S3_BUCKET_NAME=wedding-photos
   S3_ENDPOINT=https://YOUR_ACCOUNT_ID.r2.cloudflarestorage.com
   S3_FORCE_PATH_STYLE=true
   ```
   
   Replace:
   - `YOUR_ACCOUNT_ID` with your actual account ID
   - `paste_your_access_key_here` with your access key
   - `paste_your_secret_key_here` with your secret key

6. **Install Dependencies**
   ```bash
   npm install
   ```

7. **Start the Server**
   ```bash
   npm start
   ```

8. **Test Upload**
   - Open http://localhost:3000
   - Upload an image
   - Check your R2 bucket to confirm the file appears

**Done! 🎉** Your images are now stored in Cloudflare R2!

---

## 📝 Alternative: AWS S3 (5-Minute Setup)

If you prefer AWS S3:

1. **Sign in to AWS Console**
   - https://console.aws.amazon.com/

2. **Create S3 Bucket**
   - Go to S3 service
   - Click "Create bucket"
   - Name: `my-wedding-photos-bucket`
   - Region: Choose closest to you (e.g., `us-east-1`)
   - Leave other settings default
   - Click "Create bucket"

3. **Create IAM User**
   - Go to IAM service
   - Users → Create user
   - Username: `image-upload-user`
   - Attach policies: `AmazonS3FullAccess`
   - Create user

4. **Generate Access Key**
   - Click on the user
   - Security credentials → Create access key
   - Use case: Application running outside AWS
   - Copy Access Key ID and Secret Access Key

5. **Create `.env` File**
   ```bash
   PORT=3000
   S3_REGION=us-east-1
   S3_ACCESS_KEY_ID=your_aws_access_key
   S3_SECRET_ACCESS_KEY=your_aws_secret_key
   S3_BUCKET_NAME=my-wedding-photos-bucket
   ```

6. **Run Application**
   ```bash
   npm install
   npm start
   ```

---

## 🎯 What to Do Next

### For Local Development:
1. ✅ Create `.env` file with credentials
2. ✅ Run `npm install`
3. ✅ Run `npm start`
4. ✅ Test by uploading an image

### For Production Deployment:
1. ✅ Set up object storage bucket
2. ✅ Add environment variables to hosting platform (Render, Railway, etc.)
3. ✅ Deploy application
4. ✅ Test uploads on production URL

---

## 📚 More Information

- **Detailed setup for all providers:** See [ENV_SETUP.md](./ENV_SETUP.md)
- **Migration from local storage:** See [MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md)
- **General documentation:** See [README.md](./README.md)

---

## ⚠️ Important Security Notes

1. **Never commit `.env` to git** - It's already in `.gitignore`
2. **Use strong credentials** in production
3. **Rotate access keys** regularly
4. **Use IAM roles** with minimum required permissions
5. **Enable MFA** on your cloud provider account

---

## 🆘 Common Issues

### "Missing credentials in config"
- Make sure `.env` file exists in project root
- Check that you ran `npm install` to get the `dotenv` package

### "The specified bucket does not exist"
- Verify bucket name in `.env` matches actual bucket name
- Check bucket was created successfully in your provider's dashboard

### "Access Denied"
- Verify your access key and secret key are correct
- For AWS: Check IAM permissions include s3:PutObject, s3:GetObject, s3:ListBucket
- For R2: Ensure API token has "Object Read & Write" permissions

### "NetworkingError" or "Connection timeout"
- Check your internet connection
- Verify S3_ENDPOINT is correct (for R2/non-AWS providers)
- Try pinging the endpoint to confirm it's reachable

### Still having issues?
- Check the [MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md) troubleshooting section
- Review [ENV_SETUP.md](./ENV_SETUP.md) for provider-specific details

---

## 💰 Cost Estimates

**For a wedding photo app (estimated):**
- Storage: 50GB of photos
- Traffic: 500GB/month downloads

| Provider | Monthly Cost |
|----------|--------------|
| Cloudflare R2 | $0.75 ⭐ |
| Backblaze B2 | $0.25 💰 |
| DigitalOcean | $5.00 |
| AWS S3 | ~$46.00 |

**Recommendation:** Start with Cloudflare R2 for the best balance of features, performance, and cost!

---

**Ready to go!** Your application is now enterprise-grade with cloud object storage. 🚀

Have questions? Check the other documentation files or open an issue on GitHub!

