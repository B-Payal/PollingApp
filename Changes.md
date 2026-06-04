# Still In? – Bug Fix Log

## 🛠️ Your Fixes

### 1. Expired Token Returned Incorrect Status Code

* **The Problem:** When a JWT expired, the authentication middleware did not handle the expiration error correctly. The backend threw an unhandled exception and returned a **500 Internal Server Error** instead of **401 Unauthorized**.
* **The Discovery:** Tested the application by logging in and waiting for the 1-minute token expiry. Observed repeated 500 responses in the Network tab and backend logs.
* **The Fix:** Updated `server/middleware/auth.js` to catch `TokenExpiredError` explicitly and return:

  ```js
  return res.status(401).json({ message: "Token expired" });
  ```

  This allows the frontend to correctly identify authentication failures and handle session expiry.

---

### 2. Duplicate Vote Prevention Logic Failed

* **The Problem:** The vote endpoint compared incompatible values when checking if a user had already voted. The check always evaluated to false, allowing users to vote multiple times.
* **The Discovery:** Reviewed the vote validation logic in `server/routes/poll.js` and found that stored voter identifiers and the value being compared were not aligned.
* **The Fix:** Updated the duplicate-vote check to use the authenticated user's ID consistently and used:

  ```js
  votedUserIds.includes(req.user.id)
  ```

  This ensures a user can only vote once.

---

### 3. Missing JWT Secret Configuration

* **The Problem:** Login requests failed because JWT generation crashed with:

  ```
  Error: secretOrPrivateKey must have a value
  ```
* **The Discovery:** Checked the backend console logs after login attempts and traced the error to `jwt.sign()` in `server/auth/jwt.js`.
* **The Fix:** Installed `dotenv`, created a `.env` file, added:

  ```env
  JWT_SECRET=your_secret_key
  ```

  and loaded environment variables using:

  ```js
  import dotenv from "dotenv";
  dotenv.config();
  ```

  JWT tokens are now generated successfully.

---

### 4. Frontend Did Not Handle Authentication Failures Globally

* **The Problem:** Even after receiving authentication errors, the frontend continued to behave as if the user was logged in.
* **The Discovery:** Audited `client/src/api/client.js` and found no Axios response interceptor for handling 401 responses.
* **The Fix:** Added a global Axios response interceptor that:

  * Detects 401 Unauthorized responses
  * Removes the stored token
  * Clears user session data
  * Redirects the user to the login page

  This ensures expired sessions are handled consistently across the application.

---

### 5. Polling Continued After Session Expiry

* **The Problem:** The dashboard's polling interval continued making API requests every 10 seconds even after the token expired.
* **The Discovery:** Observed repeated failed requests in the Network tab after token expiration and reviewed the polling logic in `Dashboard.jsx`.
* **The Fix:** Added proper interval cleanup using:

  ```js
  clearInterval(intervalId);
  ```

  Polling now stops when:

  * The user logs out
  * A 401 Unauthorized response is received
  * The component unmounts

  This prevents zombie requests and reduces unnecessary server load.

---

## ✅ Final Outcome

After implementing all fixes:

* Expired tokens return **401 Unauthorized** instead of **500 Internal Server Error**
* Duplicate voting is prevented correctly
* JWT authentication works with a properly configured secret key
* The frontend automatically logs users out when their session expires
* Polling stops immediately after session expiry
* Users are redirected to the login page instead of remaining in a stale authenticated state

### Before Fix

* Token expired → 500 errors
* Polling continued indefinitely
* User appeared logged in
* Duplicate votes possible

### After Fix

* Token expired → 401 Unauthorized
* Polling stopped immediately
* User redirected to login
* Duplicate votes blocked
* Session state cleaned up correctly
