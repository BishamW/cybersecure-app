CYBERSECURE APP
A Full-Stack Cybersecurity Authentication Application
Advanced Cyber Security Module
University of Sunderland
Developed By: Bisham_Wagle_250922794

1. Project Overview
CyberSecure is a full-stack web application that was built to demonstrate real-world cybersecurity concepts through a secure and functional authentication system. The idea behind the app is simple: instead of just reading about security concepts, users can actually experience them by going through a secure login process, setting up a PIN, verifying their identity through multiple methods, and learning about cybersecurity through built-in quizzes and lessons.

The app is designed to look and feel like a mobile application running inside a phone frame in the browser. Every part of the app, from how passwords are stored to how the login form is protected, was built with security in mind.

The key things the app does are:
•	Lets users register with a username, email, phone number, and strong password
•	Sends a one-time password (OTP) to the user's email to verify their identity
•	Asks users to set a 6-digit PIN which they need to enter every time they open the app
•	Requires users to complete a voice CAPTCHA before they can log in
•	Allows login with a Google account
•	Includes a quiz and lessons section to teach users about cybersecurity
•	Stores all sensitive data securely in a MongoDB database

2. Technologies Used
The app is split into two parts: the frontend (what the user sees) and the backend (the server that handles data and security). Different technologies were used for each part.

2.1 Frontend Technologies
The frontend is built using React with Vite as the development tool. React is a JavaScript library for building user interfaces, and Vite makes the development process faster by providing quick reloading when code changes are made.

Technology	What it does	Where it is used
React (Vite)	Main UI framework for building the app	src/ folder
React Router DOM	Handles navigation between pages	src/App.jsx
Axios	Sends HTTP requests to the backend	src/utils/api.js
@react-oauth/google	Handles Google sign-in on the frontend	src/pages/SignupPage.jsx
vite-plugin-mkcert	Enables HTTPS on the local Vite server	vite.config.js
Web Speech API	Powers the voice CAPTCHA feature	src/pages/LoginPage.jsx
CSS	Styles the mobile phone UI layout	src/index.css

2.2 Backend Technologies
The backend is built with Node.js and Express.js. Node.js lets JavaScript run on the server, and Express.js makes it easy to build an API that the frontend can communicate with.

Technology	What it does	Where it is used
Node.js	Runs JavaScript on the server	server/ folder
Express.js	Web server and API framework	server/server.js
MongoDB	Database to store user data	localhost:27017/cybersecure
Mongoose	Connects Node.js to MongoDB	server/models/User.js
bcryptjs	Hashes passwords and PINs securely	server/controllers/authController.js
jsonwebtoken	Creates and verifies JWT tokens	server/controllers/authController.js
nodemailer	Sends OTP and backup code emails	server/utils/mailer.js
Twilio	Sends SMS OTP to phone numbers	server/controllers/authController.js
Helmet	Sets HTTP security headers automatically	server/server.js
Cors	Controls which origins can access the API	server/server.js
Xss	Cleans user input to prevent XSS attacks	server/server.js
Dotenv	Loads secret settings from .env file	server/.env
google-auth-library	Verifies Google login tokens on server	server/controllers/authController.js
nodemon	Automatically restarts server on code change	server/package.json


3. Folder Structure
Below is a breakdown of every important folder and file in the project, along with a plain English explanation of what each one does.

3.1 Root Folder: D:\College\cybersecure-app\
File / Folder	What it does
src/	All the React frontend code lives here
server/	All the Node.js backend code lives here
vite.config.js	Vite configuration including HTTPS setup
package.json	List of frontend packages and scripts
cybersecure-app.mongodb.js	MongoDB playground for viewing database data
README.md	This documentation file

3.2 Frontend: src/ Folder
File / Folder	What it does
src/main.jsx	The starting point of the React app. Sets up Google OAuth and AuthContext providers
src/App.jsx	Defines all the page routes and which pages need login to access
src/index.css	All the CSS styling for the mobile phone UI look
src/utils/api.js	Axios setup with base URL and automatic JWT token attachment
src/context/AuthContext.jsx	Stores the logged-in user's token, PIN status, and login/logout functions globally
src/components/layout/PhoneFrame.jsx	The phone frame wrapper that every page is displayed inside
src/components/layout/Footer.jsx	The footer showing the developer credit on every page
src/pages/LoginPage.jsx	Login page with email, password, and voice CAPTCHA
src/pages/SignupPage.jsx	Registration page with email domain validation and Google sign-in
src/pages/VerifyOTPPage.jsx	OTP verification page for email and phone
src/pages/PinSetupPage.jsx	6-digit PIN creation page shown after first login
src/pages/PinVerifyPage.jsx	PIN entry page shown when PIN re-authentication is required
src/pages/HomePage.jsx	Main dashboard after successful login
src/pages/QuizPage.jsx	Cybersecurity quiz for user education
src/pages/LessonsPage.jsx	Cybersecurity lessons content
src/pages/SettingsPage.jsx	User account settings
src/pages/ChangePasswordPage.jsx	Page to change the user's password

3.3 Backend: server/ Folder
File / Folder	What it does
server/server.js	Main entry point. Sets up Express, all middleware, security, and starts the server
server/.env	Secret configuration file with passwords, API keys, and database URL
server/package.json	List of backend packages and the dev script to run with nodemon
server/config/db.js	Connects to MongoDB using the URI from .env
server/models/User.js	Defines the MongoDB schema for how user data is structured
server/controllers/authController.js	Handles signup, login, OTP verification, Google auth, and password change
server/controllers/pinController.js	Handles setting, verifying, and checking PIN status
server/middleware/authMiddleware.js	Checks the JWT token on every protected route request
server/routes/authRoutes.js	Maps URL paths like /api/auth/login to the right controller function
server/routes/pinRoutes.js	Maps URL paths like /api/pin/set to the right PIN controller function
server/routes/quizRoutes.js	Maps URL paths for the quiz feature
server/utils/mailer.js	Functions to send OTP emails and backup code emails using Gmail
server/utils/otpGenerator.js	Generates 6-digit OTP codes and 8 backup codes
server/utils/passwordChecker.js	Checks if a password meets the strength requirements
server/certs/localhost+1.pem	SSL certificate generated by mkcert for HTTPS
server/certs/localhost+1-key.pem	SSL private key generated by mkcert for HTTPS


4. Security Features
Every security feature in this app maps to a real-world cybersecurity concept. Below is a detailed explanation of each one.

4.1 Password Security
When a user creates a password, it goes through several checks before being accepted. The password must be at least 8 characters long, contain an uppercase letter, a lowercase letter, a number, and a special character. This is enforced on both the frontend (for instant feedback) and the backend (as a second check).

Once accepted, the password is never stored as plain text. Instead it is hashed using bcrypt with a salt of 12 rounds. This means even if the database were stolen, the passwords would be extremely difficult to crack. The app also keeps a history of the last 10 passwords to stop users from reusing old ones, and passwords expire every 90 days with a reminder email sent 1 day before expiry.

4.2 Multi-Factor Authentication (MFA)
After registering, users must verify their identity through two separate channels before they can log in. First they receive a 6-digit OTP to their email address. Then they receive a separate 6-digit OTP to their phone number via SMS. Both OTPs expire after 10 minutes.

At registration, the system also generates 8 backup codes. These are one-time-use codes that the user can enter instead of a backup password if they ever lose access. The backup codes are hashed before storage so they cannot be read even if the database is accessed.

4.3 Voice CAPTCHA
Before a user can submit the login form, they must read a randomly generated 5-character code aloud into their microphone. The browser's built-in Web Speech API listens and converts the speech to text, then checks if it matches the displayed code. This prevents automated bots from attempting to log in because bots cannot speak or hear.

If the user cannot use a microphone, they have the option to enter one of their backup codes instead. A refresh button is also provided to get a new code if the current one is hard to read.

4.4 PIN Lock System
After logging in, users are required to set a 6-digit PIN. Every time they open the app or if 24 hours have passed since their last PIN entry, they must enter the PIN again. This acts like a second lock on the app, similar to how banking apps work. The PIN is hashed with bcrypt before being stored in the database.

4.5 Google OAuth 2.0
Users can sign in using their Google account instead of creating a new password. When a user clicks the Google sign-in button, Google sends a token to the frontend. This token is sent to the backend where it is verified using the google-auth-library package. If the token is valid, the user is logged in or a new account is created for them automatically.

4.6 JWT Authentication
When a user logs in successfully, the server creates a JSON Web Token (JWT) that is valid for 7 days. This token is sent back to the frontend and stored in memory. Every time the frontend makes a request to a protected route, it attaches this token in the Authorization header. The server checks the token before allowing access.

4.7 CSRF Protection
Cross-Site Request Forgery (CSRF) is an attack where a malicious website tries to make requests to your app on behalf of a logged-in user. Because this app uses JWT tokens in request headers rather than cookies, it is already protected from most CSRF attacks. On top of that, the server checks the origin and referer headers on every POST, PUT, and DELETE request to make sure they are coming from the allowed frontend URL.

4.8 XSS Protection
Cross-Site Scripting (XSS) is an attack where a hacker tries to inject malicious JavaScript code into your app by submitting it through a form. To prevent this, every string field in every incoming request body is run through the xss library which strips out any HTML or script tags before the data reaches the controllers.

4.9 HTTP Security Headers
The helmet.js library is used to automatically set a set of HTTP security headers on every response from the server. These headers tell the browser how to behave safely when displaying the app.

Header	What it protects against
Content-Security-Policy	Only allows scripts and styles from trusted sources
X-Frame-Options: DENY	Prevents the app from being embedded in an iframe (clickjacking)
X-Content-Type-Options: nosniff	Stops the browser from guessing file types incorrectly
X-XSS-Protection: 1; mode=block	Enables the browser's built-in XSS filter
Strict-Transport-Security	Forces the browser to only use HTTPS connections
Referrer-Policy	Controls how much referrer information is shared
Cache-Control: no-store	Stops sensitive responses from being saved in browser cache
Permissions-Policy	Disables access to geolocation, camera, and microphone APIs

4.10 HTTPS
The app uses HTTPS locally by generating SSL certificates using mkcert. The backend runs an HTTPS server on port 5443 and the frontend runs on HTTPS via the vite-plugin-mkcert plugin. Any request coming in on the plain HTTP port is automatically redirected to HTTPS.

4.11 Input Validation and Email Domain Whitelist
The signup form validates the email format using a regular expression on both the frontend and backend. Additionally, the email domain is checked against a whitelist of real email providers. Fake or made-up domains like fdfhj.com are rejected immediately. The whitelist includes providers like Gmail, Yahoo, Outlook, iCloud, ProtonMail, and common university domains.


5. How to Run the App
Follow these steps exactly to get the app running on your computer.

5.1 Requirements
Before starting, make sure the following software is installed on your PC:
Software	Download Link
Node.js v18 or higher	https://nodejs.org
MongoDB Community Server	https://www.mongodb.com/try/download/community
mkcert (for HTTPS certificates)	https://github.com/FiloSottile/mkcert/releases

5.2 Environment Variables Setup
Create a file called .env inside the server/ folder with the following content:

PORT=5000
HTTPS_PORT=5443
MONGO_URI=mongodb://localhost:27017/cybersecure
JWT_SECRET=your_generated_secret_here
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE=your_twilio_phone_number
GOOGLE_CLIENT_ID=your_google_client_id
CLIENT_URL=https://localhost:5173

To generate a strong JWT secret, run this command in PowerShell:
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

5.3 Install Dependencies
Open PowerShell and run the following commands one at a time:

Install frontend packages:
cd D:\College\cybersecure-app
npm install

Install backend packages:
cd D:\College\cybersecure-app\server
npm install

5.4 Generate SSL Certificates
mkcert -install
cd D:\College\cybersecure-app\server\certs
mkcert localhost 127.0.0.1

This creates two files: localhost+1.pem and localhost+1-key.pem inside the certs folder.

5.5 Start MongoDB
net start MongoDB

5.6 Run the App
Open two separate terminals in VS Code:

Terminal 1 - Start the backend server:
cd D:\College\cybersecure-app\server
npm run dev

You should see this output:
Server running on port 5000
MongoDB connected successfully

Terminal 2 - Start the frontend:
cd D:\College\cybersecure-app
npm run dev

You should see:
VITE ready on https://localhost:5173

Then open your browser and go to:
https://localhost:5173


6. Database

6.1 Overview
Setting	Value
Database type	MongoDB (NoSQL)
Host	localhost
Port	27017
Database name	cybersecure
Connection string	mongodb://localhost:27017/cybersecure

6.2 Collections
Collection	What it stores
Users	All registered user accounts and their security data
quizzes	Cybersecurity quiz questions and answers

6.3 User Document Structure
Each user document in the database contains the following fields:

Field	Type	Description
_id	ObjectId	Unique identifier automatically assigned by MongoDB
username	String	The user's chosen display name
Email	String	Email address stored in lowercase
Phone	String	Phone number or google_ prefix for Google users
password	String	bcrypt hashed password (never stored as plain text)
passwordHistory	Array	Last 10 hashed passwords to prevent reuse
passwordChangedAt	Date	When the password was last changed
emailVerified	Boolean	Whether the user has verified their email via OTP
phoneVerified	Boolean	Whether the user has verified their phone via OTP
emailOtp	Object	Current email OTP code and its expiry time
phoneOtp	Object	Current phone OTP code and its expiry time
Pin	String	bcrypt hashed 6-digit PIN
pinSetAt	Date	When the PIN was last set or verified
backupCodes	Array	8 bcrypt hashed one-time backup codes
lastLogin	Date	Timestamp of the most recent login
createdAt	Date	When the account was first created

6.4 Viewing the Database
The MongoDB VS Code extension can be used to view the database. Connect to localhost:27017 and open the cybersecure database to see the users collection. A playground file is included in the project at:

D:\College\cybersecure-app\cybersecure-app.mongodb.js

Run this file using the Run MongoDB Playground button in VS Code to see a full overview of all users, verified users, unverified users, recently registered users, and more.


7. API Endpoints

7.1 Authentication Routes (/api/auth)
Method	Endpoint	What it does	Login Required
POST	/signup	Register a new user account	No
POST	/verify-email-otp	Verify the email OTP code	No
POST	/verify-phone-otp	Verify the phone OTP code	No
POST	/resend-otp	Resend email or phone OTP	No
POST	/login	Log in with email and password	No
POST	/google	Log in or register with Google account	No
POST	/change-password	Change the user's password	Yes
GET	/profile	Get the logged-in user's profile data	Yes

7.2 PIN Routes (/api/pin)
Method	Endpoint	What it does	Login Required
POST	/set	Set a new 6-digit PIN for the account	Yes
POST	/verify	Verify the entered PIN is correct	Yes
GET	/status	Check if a PIN is set and if it is required now	Yes


8. User Flow
This section explains the journey a user takes from first opening the app to reaching the home screen.

8.1 First Time Registration
1.	User opens the app and goes to the signup page
2.	Fills in username, email, phone number, and password
3.	Password strength is checked in real time and must meet all requirements
4.	Email domain is validated against the whitelist of real providers
5.	Account is created and an OTP is sent to the user's email
6.	User enters the email OTP to verify their email address
7.	User enters the phone OTP sent via SMS to verify their phone number
8.	User is redirected to the login page

8.2 Logging In
9.	User enters their email and password
10.	User must read a 5-character code aloud to pass the voice CAPTCHA
11.	If it is their first login, they are taken to the PIN setup page
12.	User enters a 6-digit PIN and confirms it
13.	User is taken to the home screen

8.3 Returning User
14.	User enters email and password and completes voice CAPTCHA
15.	If 24 hours have passed since last PIN entry, they must enter their PIN again
16.	User is taken directly to the home screen


9. Known Bugs and Limitations

Bug 1: Phone OTP Not Delivered
Description:
When a user registers, the app tries to send a 6-digit OTP to their phone number via SMS using the Twilio API. This is currently not working because the Twilio account does not have a valid API key configured.

Why it happens:
Twilio is a paid service that requires a registered account and a real phone number purchased through their platform. The current .env file contains placeholder values for TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE which means the SMS sending code runs but fails silently.

How to reproduce it:
17.	Register a new account on the signup page
18.	Complete the email OTP verification
19.	When prompted for the phone OTP, nothing arrives on the phone

Current workaround:
During development, the phone OTP is printed directly to the server terminal so it can be copied and entered manually. The terminal will show a line like:
[DEV] Phone OTP for +977xxxxxxxxx: 482910

How to fix it permanently:
20.	Create a free account at https://www.twilio.com
21.	Copy the Account SID and Auth Token from the Twilio dashboard
22.	Purchase or use a free trial phone number from Twilio
23.	Add your personal number as a verified caller in Twilio
24.	Update TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE in server/.env
25.	Restart the server

Files affected:
server/.env
server/controllers/authController.js

Bug 2: Email OTP May Fail If App Password Expires
Description:
The app sends OTP emails using Gmail via the Nodemailer library. Gmail requires an App Password rather than the regular account password. This App Password can expire or become invalid if the Gmail account's security settings are changed.

How to fix it:
26.	Go to https://myaccount.google.com/apppasswords
27.	Delete the old CyberSecure app password
28.	Create a new one and copy the 16-character code
29.	Update EMAIL_PASS in server/.env with the new code
30.	Restart the server with npm run dev

Files affected:
server/.env
server/utils/mailer.js


10. Developer

Bisham_250922794
Advanced Cyber Security
University of Sunderland

