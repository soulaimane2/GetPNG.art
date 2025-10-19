# Logo Extractor ✨

A **next-generation** SaaS web app powered by **Cloudinary AI** that lets users upload images, intelligently extract logos & designs, and get crystal-clear transparent PNGs with AI enhancement. Built with authentication, credit system, and PayPal integration.

## 🚀 Features

### AI-Powered Extraction
- 🤖 **4 Intelligent Extraction Modes**:
  - 🎯 **Logo Extraction**: Perfect for product logos
  - 👕 **Design Extraction**: Optimized for clothing designs
  - 🎨 **Graphic Extraction**: Ideal for illustrations
  - ✨ **Smart Auto**: AI automatically picks the best method
- 🎨 **AI Background Removal**: Cloudinary's generative AI for precise extraction
- 🔮 **Generative Extract**: Natural language prompts for intelligent isolation
- ⚡ **AI Quality Enhancement**: Automatic upscaling, restoration & sharpening
- 💎 **Crystal Clear Results**: Gen AI enhancement for professional-quality output

### Core Features
- 🔐 **Authentication**: Secure sign-in/sign-up with Clerk
- 🖼️ **Image Upload**: Upload images via button or drag-and-drop
- ✂️ **Smart Cropping**: Interactive cropping interface with zoom controls
- 📥 **Easy Download**: Download high-quality transparent PNG
- 💳 **Credit System**: Pay-as-you-go with PayPal integration
- 📊 **MongoDB Database**: User balance tracking, transactions, and image history
- 🎯 **Modern UI**: Beautiful gradients, smooth animations, premium design
- ⚡ **Lightning Fast**: Built with Next.js 15 and Turbopack

## 🛠 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **AI Engine**: Cloudinary Generative AI (2025)
- **Authentication**: Clerk
- **Database**: MongoDB with Mongoose
- **Payment**: PayPal Checkout SDK
- **Styling**: TailwindCSS
- **Cropping**: react-easy-crop
- **Backend**: Next.js API Routes
- **Image Processing**: Cloudinary SDK

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
cp .env.local.example .env.local
```

Update the following environment variables:

#### MongoDB
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/logo-extractor?retryWrites=true&w=majority
```
Get your MongoDB connection string from [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

#### Clerk Authentication
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx
```
Get your Clerk keys from [Clerk Dashboard](https://dashboard.clerk.com)

#### Cloudinary (replaces Remove.bg)
```env
CLOUDINARY_CLOUD_NAME=your_cloud_name_here
CLOUDINARY_API_KEY=your_api_key_here
CLOUDINARY_API_SECRET=your_api_secret_here
```
Get your credentials from [Cloudinary Console](https://cloudinary.com/console):
1. Sign up for a free account
2. Go to Dashboard to find your Cloud Name, API Key, and API Secret
3. Enable AI features in Settings > Add-ons (Generative Extract, Background Removal, Enhancement)

#### PayPal
```env
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
```
Get your PayPal credentials from [PayPal Developer](https://developer.paypal.com)

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### For Users

1. **Sign Up**: Create a free account (get 3 free credits)
2. **Upload**: Upload an image with a design you want to extract
3. **Crop**: Select and crop the area containing your design
4. **Extract**: Click "Extract Design" to remove the background (costs 1 credit)
5. **Download**: Preview and download your transparent PNG

### Pricing

- **Starter Pack**: $5 for 10 credits
- **Popular Pack**: $20 for 50 credits (20% savings)
- **Pro Pack**: $35 for 100 credits (30% savings)

Each design extraction costs 1 credit. Credits never expire.

## Project Structure

```
logo-extractor/
├── app/
│   ├── (auth)/
│   │   ├── sign-in/[[...sign-in]]/page.tsx    # Clerk sign-in
│   │   └── sign-up/[[...sign-up]]/page.tsx    # Clerk sign-up
│   ├── api/
│   │   ├── credits/route.ts                    # Get user credits
│   │   ├── remove-bg/route.ts                  # Background removal
│   │   └── paypal/
│   │       ├── create-order/route.ts           # Create PayPal order
│   │       └── capture-order/route.ts          # Capture PayPal payment
│   ├── components/
│   │   ├── ImageUpload.tsx                     # Upload with drag-and-drop
│   │   ├── ImageCropper.tsx                    # Cropping interface
│   │   └── ResultPreview.tsx                   # Preview and download
│   ├── dashboard/
│   │   ├── components/
│   │   │   ├── CreditsDisplay.tsx              # Credits badge
│   │   │   └── PricingModal.tsx                # Purchase credits modal
│   │   └── page.tsx                            # Main dashboard
│   ├── globals.css                             # Global styles
│   ├── layout.tsx                              # Root layout with Clerk
│   └── page.tsx                                # Landing page
├── lib/
│   ├── models/
│   │   ├── User.ts                             # User schema (balance tracking)
│   │   ├── Transaction.ts                      # Transaction history
│   │   └── GeneratedImage.ts                   # Generated images
│   ├── credits.ts                              # Credit management functions
│   ├── db.ts                                   # MongoDB connection
│   └── paypal.ts                               # PayPal SDK setup
├── middleware.ts                               # Clerk auth middleware
├── public/
│   └── results/                                # Generated images storage
├── .env.local.example                          # Environment template
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

## Database Schema

### User Model
- `clerkId`: Unique user identifier from Clerk
- `email`: User email
- `credits`: Current credit balance (default: 3)
- `createdAt`, `updatedAt`: Timestamps

### Transaction Model
- `userId`: Reference to user (Clerk ID)
- `type`: 'purchase', 'deduction', or 'refund'
- `amount`: Credits added/deducted
- `balance`: Balance after transaction
- `description`: Transaction description
- `paypalOrderId`: PayPal order reference
- `metadata`: Additional data (package info, image ID)
- `createdAt`: Timestamp

### GeneratedImage Model
- `userId`: Reference to user (Clerk ID)
- `resultImageUrl`: Path to generated image
- `fileName`: Original filename
- `fileSize`: File size in bytes
- `creditsUsed`: Credits consumed (1 per image)
- `transactionId`: Reference to transaction
- `status`: 'processing', 'completed', or 'failed'
- `metadata`: Image dimensions and format
- `createdAt`, `updatedAt`: Timestamps

## API Endpoints

### GET /api/credits
Get current user's credit balance

### POST /api/remove-bg
Extract design from image (costs 1 credit)

### POST /api/paypal/create-order
Create PayPal order for credit purchase

### POST /api/paypal/capture-order
Capture PayPal payment and add credits

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add all environment variables from `.env.local.example`
4. Deploy!

The app is optimized for Vercel deployment with Next.js.

### Environment Variables Checklist

Make sure to add all these in Vercel:
- ✅ MONGODB_URI
- ✅ NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
- ✅ CLERK_SECRET_KEY
- ✅ REMOVE_BG_API_KEY
- ✅ PAYPAL_CLIENT_ID
- ✅ PAYPAL_CLIENT_SECRET
- ✅ NODE_ENV=production

## Features Breakdown

### Authentication (Clerk)
- Secure user authentication
- Sign-in/Sign-up pages
- Protected routes with middleware
- User profile management

### Credit System (MongoDB)
- Each user starts with 3 free credits
- 1 credit = 1 design extraction
- Credits never expire
- Real-time balance tracking
- Transaction history

### Payment Integration (PayPal)
- Secure PayPal checkout
- Three pricing tiers
- Instant credit addition
- Order verification

### Background Removal (Remove.bg)
- High-quality PNG output
- Optimized image processing
- Error handling and retries

## Error Handling

- Authentication errors
- Insufficient credits warning
- Invalid file types rejected
- API errors with user-friendly messages
- Loading states during processing
- Network error handling
- Payment failure handling

## Optimization

- Images optimized to max 1024px width before sending to API
- Efficient blob handling for cropped images
- MongoDB connection pooling
- Indexed database queries
- Minimal state management with React hooks
- Fast builds with Turbopack

## Security

- Protected API routes with Clerk auth
- Environment variables for sensitive data
- Secure PayPal integration
- User data validation
- MongoDB injection prevention

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.

## Roadmap

- [ ] Image history in dashboard
- [ ] Bulk processing
- [ ] Dark mode
- [ ] Email notifications
- [ ] Referral program
- [ ] Advanced cropping tools
