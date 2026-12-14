import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { APIError, createAuthMiddleware } from "better-auth/api";

// MongoDB connection
const client = new MongoClient(process.env.MONGODB_URI);

const db = client.db(process.env.DB_NAME || "pizzahub");

// Google OAuth configuration
const socialProviders = {};

if (
  process.env.GOOGLE_CLIENT_ID &&
  process.env.GOOGLE_CLIENT_SECRET
) {
  socialProviders.google = {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,

    mapProfileToUser: () => ({
      role: "customer",
    }),
  };
}

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },

  user: {
    modelName: "users",
    additionalFields: {
      role: {
        type: ["customer", "vendor"],
        required: true,
        input: true,
      },

      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },

      businessName: {
        type: "string",
        required: false,
        input: false,
      },

      subscriptionPlan: {
        type: ["free", "premium"],
        required: false,
        defaultValue: "free",
        input: false,
      },

      subscriptionExpiresAt: {
        type: "date",
        required: false,
        input: false,
      },
    },
  },

  socialProviders,

  plugins: [jwt()],

  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60,
    },
  },

  // Security improvements
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      // Password validation during signup
      if (ctx.path === "/sign-up/email") {
        const password = ctx.body?.password;

        if (
          typeof password !== "string" ||
          !/[A-Z]/.test(password) ||
          !/[a-z]/.test(password)
        ) {
          throw new APIError("BAD_REQUEST", {
            message:
              "Password must contain at least one uppercase and one lowercase letter.",
          });
        }
      }

      // Prevent users from changing their own role or subscription.
      // subscriptionPlan/subscriptionExpiresAt are also input: false above,
      // so they can never be set through the client API.
      if (ctx.path === "/update-user") {
        const protectedFields = [
          "role",
          "subscriptionPlan",
          "subscriptionExpiresAt",
        ];

        const attemptedField = protectedFields.find((field) =>
          Object.prototype.hasOwnProperty.call(ctx.body || {}, field)
        );

        if (attemptedField) {
          throw new APIError("FORBIDDEN", {
            message: "You cannot change your account role or subscription.",
          });
        }
      }
    }),
  },
});