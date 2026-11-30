# prepOk

prepOk offers mock interviews, resume building and analysis, learning roadmaps, job matching, and STAR answer coaching.

## Run locally

Use Node.js 22.12+ on the 22.x line. Install lockfile dependencies with `npm ci` in `frontend`, `backend`, `backend/gateway`, and each folder under `backend/services`. Start Redis, run `npm start` from each service and gateway folder, and run `npm run dev` from `frontend`.

For the local frontend, set `VITE_BACKEND_URL=http://localhost:8000` and configure the Firebase web API key and Razorpay test key as described below. Set `FRONTEND_URL=http://localhost:5173` in the gateway. Use ports 8000 for the gateway and 8001–8005 for auth, resume, interview, roadmap and billing, and point the gateway's service URLs to those ports.

## Release configuration

Deploy the root `Dockerfile` from the repository root. It builds the frontend and serves it from the gateway alongside `/api`, so the browser uses a first-party session cookie. For a native Node deployment, build the frontend with `VITE_BACKEND_URL` unset and set the gateway's `PREPOK_FRONTEND_DIR` to the absolute path to `frontend/dist`.

Deploy the five services privately using their Dockerfiles with `backend` as each build context. All services and the gateway can run on the same hosting platform. Set these values through the host's build and runtime configuration.

| Component | Configuration |
| --- | --- |
| Public image build | `VITE_FIREBASE_APIKEY` for the Firebase web app configured in `frontend/src/utils/firebase.js`, and `VITE_RAZORPAY_KEY_ID` beginning with `rzp_test_` |
| Gateway | `FRONTEND_URL` set to the public HTTPS origin, `REDIS_URL`, and private `AUTH_SERVICE_URL`, `RESUME_SERVICE_URL`, `INTERVIEW_SERVICE_URL`, `ROADMAP_SERVICE_URL`, and `BILLING_SERVICE_URL` |
| All five private services | `REDIS_URL` and `MONGODB_URL` |
| Auth | `FIREBASE_SERVICE_ACCOUNT_JSON` or a mounted credential via `GOOGLE_APPLICATION_CREDENTIALS` |
| Resume, interview, roadmap | `GROQ_API_KEY`, optional `GROQ_MODEL` and, for roadmap, optional `YOUTUBE_API_KEY` |
| Billing | `RAZORPAY_KEY_ID` matching the frontend test key, `RAZORPAY_KEY_SECRET` for that test key, and `RAZORPAY_WEBHOOK_SECRET` for the test webhook |

Use the same transaction-capable MongoDB cluster for the private services. The services that charge or credit coins read the auth database using `AUTH_DB_NAME`, which defaults to `user`.

Add the public hostname to the Firebase project's authorized domains and enable Google as a sign-in provider. Configure Razorpay in Test Mode and register the public `/api/billing/webhook` endpoint for the `payment.captured` event.

## Verify the release

Run `npm run lint` and `npm run build` in `frontend`, and `npm test` in `backend/services/billing`. After deploying, check that gateway `/readyz` returns HTTP 200. On the public HTTPS URL, smoke-test Google sign-in and refresh, open each tool, verify a deep link, and complete one Razorpay test checkout.
