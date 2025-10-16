import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { client, checkoutNodeJssdk } from '@/lib/paypal';
import { CREDIT_PACKAGES } from '@/lib/constants';

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { packageId } = await request.json();

    const packageInfo = CREDIT_PACKAGES.find((pkg) => pkg.id === packageId);

    if (!packageInfo) {
      return NextResponse.json(
        { error: 'Invalid package' },
        { status: 400 }
      );
    }

    const paypalRequest = new checkoutNodeJssdk.orders.OrdersCreateRequest();
    paypalRequest.prefer('return=representation');
    paypalRequest.requestBody({
      intent: 'CAPTURE',
      purchase_units: [
        {
          amount: {
            currency_code: 'USD',
            value: packageInfo.price.toFixed(2),
          },
          description: `${packageInfo.name} - ${packageInfo.credits} credits`,
          custom_id: `${userId}:${packageId}`,
        },
      ],
      application_context: {
        brand_name: 'Logo Extractor',
        user_action: 'PAY_NOW',
      },
    });

    const order = await client().execute(paypalRequest);

    return NextResponse.json({
      orderId: order.result.id,
    });
  } catch (error: any) {
    console.error('PayPal create order error:', error);

    const errorMessage = error?.message || 'Failed to create order';
    const errorDetails = error?.statusCode === 401
      ? 'Invalid PayPal credentials. Please check your PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET.'
      : errorMessage;

    return NextResponse.json(
      { error: errorDetails },
      { status: error?.statusCode || 500 }
    );
  }
}
