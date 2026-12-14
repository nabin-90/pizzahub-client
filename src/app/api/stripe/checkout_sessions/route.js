import { NextResponse } from "next/server";
import { stripe } from "@/app/lib/stripe";
import { getUserSession } from "@/app/lib/server";

export async function POST() {
  try {
    // 1. Get authenticated user session
    const userSession = await getUserSession();

    if (!userSession?.user) {
      return NextResponse.json(
        {
          success: false,
          message: "Please sign in to continue.",
        },
        { status: 401 },
      );
    }

    const user = userSession.user;

    // 2. Only Vendors can purchase Premium
    if (user.role !== "vendor") {
      return NextResponse.json(
        {
          success: false,
          message: "Only vendors can purchase Premium.",
        },
        { status: 403 },
      );
    }

    // 3. Validate required configuration
    const priceId = process.env.STRIPE_PRICE_ID;
    const appUrl = process.env.BETTER_AUTH_URL;

    if (!priceId || !appUrl) {
      return NextResponse.json(
        {
          success: false,
          message: "Stripe configuration is incomplete.",
        },
        { status: 503 },
      );
    }

    // 4. Prevent duplicate active Premium subscriptions
    const expiryTime = user.subscriptionExpiresAt
      ? new Date(user.subscriptionExpiresAt).getTime()
      : 0;

    const isPremiumActive =
      user.subscriptionPlan === "premium" &&
      Number.isFinite(expiryTime) &&
      expiryTime > Date.now();

    if (isPremiumActive) {
      return NextResponse.json(
        {
          success: false,
          message: "You already have an active Premium subscription.",
        },
        { status: 409 },
      );
    }

    // 5. Use trusted application URL
    const origin = new URL(appUrl).origin;

    // 6. Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],

      mode: "subscription",

      customer_email: user.email,

      client_reference_id: user.id,

      metadata: {
        userId: user.id,
        role: "vendor",
        plan: "premium",
      },

      subscription_data: {
        metadata: {
          userId: user.id,
          role: "vendor",
          plan: "premium",
        },
      },

      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,

      cancel_url: `${origin}/cancel`,
    });

    // 7. Redirect to Stripe Checkout
    if (!session.url) {
      throw new Error("Stripe Checkout URL is missing.");
    }

    return NextResponse.redirect(session.url, 303);
  } catch (error) {
    console.error("Stripe Checkout error:", error.message);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create Stripe Checkout Session.",
      },
      { status: 500 },
    );
  }
}
