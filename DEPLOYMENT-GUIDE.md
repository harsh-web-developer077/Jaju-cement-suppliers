# Deployment guide
1. Create MongoDB Atlas Free M0, a database user and a database named `jaju_cement_suppliers`. Add the Render service to Network Access.
2. Copy `backend/.env.example` to `.env`; never upload `.env` to GitHub.
3. Configure SMTP host/port/user/password/from. For Gmail, use an App Password with 2-Step Verification, not your normal password.
4. Configure FormSubmit email. Verify the confirmation email from FormSubmit before relying on notifications.
5. Local Windows CMD:
   ```
   cd backend
   copy .env.example .env
   notepad .env
   npm install
   npm start
   ```
6. Render: root directory blank; build command `cd backend && npm install`; start command `cd backend && npm start`. Add all environment variables in Render.
7. Replace sample shop coordinates and confirm delivery rates, business hours, address, phone, stock and product details.
8. Test OTP expiry/resend, order placement, price snapshots, notification delivery and admin authorization before accepting real orders.
