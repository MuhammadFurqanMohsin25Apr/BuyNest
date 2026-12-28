import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { sweepExpiredOrders } from './modules/payments/payment.service.js';

await connectDB();
app.listen(env.PORT, () => console.log(`API on :${env.PORT}`));

// cancel abandoned online orders and give their stock back
const sweep = () => sweepExpiredOrders().catch((err) => console.error('Sweeper error:', err.message));
sweep();
setInterval(sweep, 5 * 60 * 1000);