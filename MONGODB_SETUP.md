# MongoDB Setup Guide

## Setting Up MongoDB Atlas

1. **Create an account**
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up for free

2. **Create a free cluster**
   - Choose M0 (free tier)
   - Select a region close to you
   - Click "Create Cluster"

3. **Create a database user**
   - Go to "Database Access"
   - Click "Add New Database User"
   - Set username and password (save these!)
   - Choose "Read and write to any database"

4. **Allow network access**
   - Go to "Network Access"
   - Click "Add IP Address"
   - Select "Allow Access from Anywhere" (for development)

5. **Get your connection string**
   - Go to "Database"
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string

## Configure Your Project

1. **Update `.env.local` file:**

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/expense-tracker?retryWrites=true&w=majority
JWT_SECRET=your-random-secret-key
```

Replace `username`, `password`, and `cluster` with your actual values.

2. **Restart the server:**

```bash
npm run dev
```

## Test It

- Visit http://localhost:3000
- Sign up with a new account
- Add some expenses
- Check MongoDB Atlas to see your data

## Troubleshooting

- **Can't connect?** Check your IP is whitelisted in Network Access
- **Authentication failed?** Verify your username and password are correct
- **Still not working?** Restart your development server after updating `.env.local`

- Add budget limits per category
- Add recurring expenses
- Add expense categories management
- Add date range filters
- Add export to CSV/PDF
- Add expense attachments/receipts
- Add shared expenses with other users
- Add income tracking
- Add savings goals

Your project is now fully yours! 🎉
