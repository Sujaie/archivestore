import crypto from 'node:crypto';

export interface RazorpayConfig {
  keyId: string;
  keySecret: string;
  authHeader: string;
}

class RazorpayConfigError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 503) {
    super(message);
    this.name = 'RazorpayConfigError';
    this.statusCode = statusCode;
  }
}

export function getRazorpayConfig(): RazorpayConfig {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

  if (!keyId || !keySecret) {
    throw new RazorpayConfigError(
      'Razorpay test credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured on the server.',
      503,
    );
  }

  if (!keyId.startsWith('rzp_test_')) {
    throw new RazorpayConfigError(
      'Only Razorpay test-mode keys (rzp_test_*) are permitted.',
      503,
    );
  }

  const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;
  return { keyId, keySecret, authHeader };
}

export interface CreateRazorpayOrderInput {
  amountPaise: number;
  currency?: string;
  receipt: string;
  notes?: Record<string, string>;
}

export interface RazorpayOrderResponse {
  id: string;
  amount: number;
  currency: string;
  status: string;
  receipt?: string;
}

export interface RazorpayPaymentResponse {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
}

export async function createRazorpayOrder(
  input: CreateRazorpayOrderInput,
): Promise<RazorpayOrderResponse> {
  const { authHeader } = getRazorpayConfig();

  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: input.amountPaise,
      currency: input.currency ?? 'INR',
      receipt: input.receipt,
      notes: input.notes ?? {},
    }),
  });

  const data = (await response.json().catch(() => null)) as
    | RazorpayOrderResponse
    | { error?: { description?: string } }
    | null;

  if (!response.ok || !data || !('id' in data)) {
    const errMsg =
      data && 'error' in data && data.error?.description
        ? data.error.description
        : 'Failed to create Razorpay test order';
    throw new RazorpayConfigError(errMsg, 502);
  }

  return data;
}

export async function fetchRazorpayPayment(paymentId: string): Promise<RazorpayPaymentResponse> {
  const { authHeader } = getRazorpayConfig();

  const response = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
    {
      method: 'GET',
      headers: {
        Authorization: authHeader,
      },
    },
  );

  const data = (await response.json().catch(() => null)) as
    | RazorpayPaymentResponse
    | { error?: { description?: string } }
    | null;

  if (!response.ok || !data || !('id' in data)) {
    const errMsg =
      data && 'error' in data && data.error?.description
        ? data.error.description
        : 'Failed to fetch Razorpay payment status';
    throw new RazorpayConfigError(errMsg, 502);
  }

  return data;
}

export function verifyRazorpaySignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  secretOverride?: string;
}): boolean {
  const keySecret = params.secretOverride ?? getRazorpayConfig().keySecret;
  const expectedHex = crypto
    .createHmac('sha256', keySecret)
    .update(`${params.razorpayOrderId}|${params.razorpayPaymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  const receivedBuf = Buffer.from(params.razorpaySignature.trim(), 'utf8');

  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}
