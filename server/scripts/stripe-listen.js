// Forwards Stripe events to the local API, using the same account as STRIPE_SECRET_KEY in .env.
// Usage: npm run stripe            (forward events)
//        npm run stripe -- --print-secret
import 'dotenv/config';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';

const localCli = 'C:\\Tools\\stripe\\stripe.exe';
const cli = process.env.STRIPE_CLI || (existsSync(localCli) ? localCli : 'stripe');
const args = [
  'listen',
  '--events', 'checkout.session.completed,checkout.session.expired',
  '--forward-to', `localhost:${process.env.PORT || 5000}/api/payments/webhook`,
  ...process.argv.slice(2),
];

// passed as an environment variable so the key never shows up in the process list
spawn(cli, args, { stdio: 'inherit', env: { ...process.env, STRIPE_API_KEY: process.env.STRIPE_SECRET_KEY } })
  .on('error', (err) => console.error(`Could not start the Stripe CLI (${cli}): ${err.message}`))
  .on('exit', (code) => process.exit(code ?? 0));
