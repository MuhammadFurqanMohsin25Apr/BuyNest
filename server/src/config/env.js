import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().default(5000),
    MONGO_URI: z.string().min(1),
    JWT_SECRET: z.string().min(16),
    // no trailing slash: it is compared with the Origin header and used to build Stripe return URLs
    CLIENT_URL: z.url().transform((url) => url.replace(/\/+$/, '')),
    // how many proxies sit in front of the API, so rate limits see the visitor's IP
    TRUST_PROXY: z.coerce.number().int().min(0).default(1),
    STRIPE_SECRET_KEY: z.string().startsWith('sk_'),
    STRIPE_WEBHOOK_SECRET: z.string().startsWith('whsec_'),
    CLOUDINARY_CLOUD_NAME: z.string().min(1),
    CLOUDINARY_API_KEY: z.string().min(1),
    CLOUDINARY_API_SECRET: z.string().min(1),
    GOOGLE_CLIENT_ID: z.string().endsWith('.apps.googleusercontent.com').optional(),
    SEED_ADMIN_EMAIL: z.email().optional(),
    SEED_ADMIN_PASSWORD: z.string().min(8).optional(),
});

// mistakes that only matter once the site is public
const checked = schema.superRefine((env, ctx) => {
    if (env.NODE_ENV !== 'production') return;
    if (env.JWT_SECRET.length < 32 || env.JWT_SECRET.startsWith('change-me')) {
        ctx.addIssue({ code: 'custom', path: ['JWT_SECRET'], message: 'Use a random secret of 32+ characters in production' });
    }
    if (!env.CLIENT_URL.startsWith('https://')) {
        ctx.addIssue({ code: 'custom', path: ['CLIENT_URL'], message: 'Must be https in production' });
    }
});

const parsed = checked.safeParse(process.env);
if (!parsed.success) {
    console.error('Invalid environment:', z.flattenError(parsed.error).fieldErrors);
    process.exit(1);
}

export const env = parsed.data;