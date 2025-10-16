import { connectDB } from './db';
import { User } from './models/User';
import { Transaction } from './models/Transaction';

export async function getUserCredits(clerkId: string, email?: string): Promise<number> {
  await connectDB();

  let user = await User.findOne({ clerkId });

  if (!user) {
    user = await User.create({
      clerkId,
      email: email || 'unknown@example.com',
      credits: 3,
    });
  }

  return user.credits;
}

export async function addCredits(
  clerkId: string,
  credits: number,
  description: string,
  paypalOrderId?: string,
  metadata?: any,
  email?: string
): Promise<number> {
  await connectDB();

  let user = await User.findOne({ clerkId });

  if (!user) {
    user = await User.create({
      clerkId,
      email: email || 'unknown@example.com',
      credits: 3,
    });
  }

  user.credits += credits;
  await user.save();

  await Transaction.create({
    userId: clerkId,
    type: 'purchase',
    amount: credits,
    balance: user.credits,
    description,
    paypalOrderId,
    metadata,
  });

  return user.credits;
}

export async function deductCredits(
  clerkId: string,
  credits: number,
  description: string,
  imageId?: string,
  email?: string
): Promise<{ success: boolean; balance: number; transactionId?: string }> {
  await connectDB();

  let user = await User.findOne({ clerkId });

  if (!user) {
    user = await User.create({
      clerkId,
      email: email || 'unknown@example.com',
      credits: 3,
    });
  }

  if (user.credits < credits) {
    return { success: false, balance: user.credits };
  }

  user.credits -= credits;
  await user.save();

  const transaction = await Transaction.create({
    userId: clerkId,
    type: 'deduction',
    amount: -credits,
    balance: user.credits,
    description,
    metadata: imageId ? { imageId } : {},
  });

  return {
    success: true,
    balance: user.credits,
    transactionId: transaction._id.toString(),
  };
}

export async function ensureUser(clerkId: string, email: string): Promise<void> {
  await connectDB();

  const existing = await User.findOne({ clerkId });

  if (!existing) {
    await User.create({
      clerkId,
      email,
      credits: 3,
    });
  }
}
