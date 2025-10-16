import { NextRequest, NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { client, checkoutNodeJssdk } from '@/lib/paypal';
import { addCredits } from '@/lib/credits';
import { CREDIT_PACKAGES } from '@/lib/constants';

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await currentUser();
    const email = user?.emailAddresses[0]?.emailAddress;

    const { orderId, packageId } = await request.json();

    if (!orderId) {
      return NextResponse.json(
        { error: 'Order ID required' },
        { status: 400 }
      );
    }

    if (!packageId) {
      return NextResponse.json(
        { error: 'Package ID required' },
        { status: 400 }
      );
    }

    const paypalRequest = new checkoutNodeJssdk.orders.OrdersCaptureRequest(
      orderId
    );
    paypalRequest.requestBody({});

    const capture = await client().execute(paypalRequest);

    if (capture.result.status === 'COMPLETED') {
      const packageInfo = CREDIT_PACKAGES.find((pkg) => pkg.id === packageId);

      if (!packageInfo) {
        return NextResponse.json(
          { error: 'Invalid package' },
          { status: 400 }
        );
      }

      const newBalance = await addCredits(
        userId,
        packageInfo.credits,
        `Purchased ${packageInfo.name}`,
        orderId,
        {
          packageId: packageInfo.id,
          packageName: packageInfo.name,
        },
        email
      );

      return NextResponse.json({
        success: true,
        creditsAdded: packageInfo.credits,
        newBalance,
      });
    }

    return NextResponse.json(
      { error: 'Payment not completed' },
      { status: 400 }
    );
  } catch (error) {
    console.error('PayPal capture order error:', error);
    return NextResponse.json(
      { error: 'Failed to capture payment' },
      { status: 500 }
    );
  }
}
