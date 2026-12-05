KYUES / ServeLink
A web platform for the Kyambogo University engineering-student community. KYUES (Kyambogo University Engineering Students) brings student organizations, service projects, project categories, events, membership information, community resources, and student questions together in one place.

The application is built with Node.js, Express, EJS, and PostgreSQL. It follows the Model–View–Controller (MVC) pattern and includes user registration, secure password hashing, login sessions, role-based access control, and administrator-only management tools.
Table of Contents
1. Project Overview
2. Features
3. Technology Stack
4. Project Structure
5. Requirements
6. Installation and Local Setup
7. Environment Variables
8. Database Setup
9. Running the Application
10. User Registration and Authentication
11. Authorization and Roles
12. Application Routes
13. Database Design
14. MVC Architecture
15. Validation, Sessions, and Flash Messages
16. Deployment on Render
17. Testing Checklist
18. Troubleshooting
19. Security and Production Notes
Project Overview
KYUES / ServeLink is designed to help engineering students discover student organizations, learn about community service projects, and find ways to participate in activities that benefit the university and surrounding community.

Visitors can browse organizations, projects, and categories. Registered users can sign in and access their dashboard. Administrators can manage organizations, projects, and categories and view the registered users list.

The application keeps the earlier KYUES features while extending the project with authentication and authorization.
Features
Public pages
- Home: Introduction to the KYUES platform and navigation to its main sections.
- Organizations: Browse organizations registered on the platform.
- Organization details: View organization descriptions, contact information, and related projects.
- Projects: Browse available service projects.
- Project details: View project descriptions, dates, locations, partner organizations, and assigned categories.
- Categories: Browse project categories.
- Category details: View category information and associated projects.
- Community pages: Associations, events, KOGSA family, membership, and shop pages.
- Question Box: Submit questions through the site.
Organization, project, and category management
Administrators can:
- Create organizations, projects, and categories.
- Edit existing organizations, projects, and categories.
- Assign one or more categories to a project.
- View the existing information in edit forms before making changes.
Management routes are protected on the server using role-based middleware. Hiding a link in the navigation is not used as a substitute for access control.
User accounts
- Register with a name, email address, and password.
- Log in and log out.
- Passwords are hashed using bcrypt; plain-text passwords are not stored.
- User sessions are managed with express-session.
- A successful login redirects the user to the dashboard.
- The dashboard requires an authenticated session.
- The navigation changes according to the user's authentication state.
Administrator features
- A dedicated administrator testing account is provisioned when the server starts successfully and connects to the database.
- Administrators can access the registered users page.
- The users page displays each user's name, email address, and role.
- Administrators can access organization, project, and category management tools.
Technology Stack
Technology	Purpose
Node.js	JavaScript runtime
Express	Web application framework and routing
EJS	Server-rendered page templates
PostgreSQL	Relational database
pg	PostgreSQL client for Node.js
bcrypt	Password hashing and verification
express-session	Login session management
express-validator	Server-side form validation
Custom flash middleware	One-time success and error messages
HTML and CSS	Page structure and styling
Render	Application and PostgreSQL hosting


Project Structure
ServeLink/
├── README.md
├── package.json
├── package-lock.json
├── server.js
├── .env.example
├── .gitignore
│
├── public/
│   ├── css/
│   │   └── style.css
│   └── images/
│
├── src/
│   ├── routes.js
│   │
│   ├── controllers/
│   │   ├── categories.js
│   │   ├── errors.js
│   │   ├── index.js
│   │   ├── management.js
│   │   ├── organizations.js
│   │   ├── pages.js
│   │   ├── projects.js
│   │   └── users.js
│   │
│   ├── middleware/
│   │   ├── auth.js
│   │   └── flash.js
│   │
│   └── models/
│       ├── db.js
│       ├── categories.js
│       ├── management.js
│       ├── organizations.js
│       ├── projects.js
│       ├── users.js
│       ├── setup.sql
│       └── migrations/
│
└── views/
    ├── partials/
    ├── errors/
    ├── index.ejs
    ├── organizations.ejs
    ├── organization.ejs
    ├── projects.ejs
    ├── project.ejs
    ├── categories.ejs
    ├── category.ejs
    ├── manage-form.ejs
    ├── assign-categories.ejs
    ├── register.ejs
    ├── login.ejs
    ├── dashboard.ejs
    ├── users.ejs
    └── ...
Important folders and files
- server.js configures Express, sessions, middleware, views, static files, database startup checks, and the server.
- src/routes.js maps application URLs to controller functions and applies access-control middleware.
- src/controllers/ contains request-handling logic.
- src/models/ contains database queries and data-access logic.
- src/middleware/auth.js contains requireLogin and requireRole.
- src/middleware/flash.js provides one-time feedback messages.
- src/models/setup.sql creates the database tables and inserts initial sample data.
- views/ contains EJS page templates and shared partials.
- public/ contains CSS, images, and other static assets.
Requirements
Install the following before running the project:
- Node.js (an active LTS release is recommended).
- npm (included with Node.js).
- PostgreSQL, either locally or through a hosted provider such as Render.
- A code editor such as Visual Studio Code.
Installation and Local Setup
1. Download or clone the project repository.
2. Open the project root folder in a terminal.
3. Install the dependencies:
npm install
4. Create a local .env file in the project root. Use .env.example as a guide.
5. Add a valid PostgreSQL connection string and a secure session secret.
6. Create the database tables by running the SQL setup script as described in Database Setup.
7. Start the development server:
npm run dev
For a normal start:
npm start
Open the local address shown in the terminal. By default, the application uses:
http://localhost:3000
If bcrypt was recently added to package.json and npm reports a dependency or lockfile mismatch, run npm install from the project root to install it and update package-lock.json.
Environment Variables
Create a .env file in the project root. Do not commit this file to GitHub.

Example:
DATABASE_URL=postgresql://username:password@host:5432/database
SESSION_SECRET=replace_with_a_long_random_secret
NODE_ENV=development
PORT=3000
Variable	Description
DATABASE_URL	PostgreSQL connection string used by the application
SESSION_SECRET	Secret used to sign session cookies
NODE_ENV	Use development locally and production on the hosted service
PORT	Port used by the application; the hosting platform may provide this automatically


The database model reads DATABASE_URL. Keep this variable name consistent in local and hosted configuration.

For Render, use the database's External Database URL for local development and the Internal Database URL for a web service hosted in the same Render region/network, where available.
Database Setup
The SQL setup file is:
src/models/setup.sql
Run the complete script against the PostgreSQL database using pgAdmin's Query Tool or another PostgreSQL client.

The setup script creates the tables used by the application, including:
- organization
- projects
- categories
- project_categories
- roles
- users
It also inserts initial organization, project, category, and role records. The role records include:
- user – standard registered account.
- admin – administrator account with management permissions.
Database relationships
- One organization can have many projects.
- A project belongs to an organization.
- A project can be assigned to multiple categories.
- A category can be assigned to multiple projects.
- The project_categories table connects projects and categories.
- Each user is assigned a role through role_id.
- One role can be assigned to many users.
Important database note
The setup script uses CREATE TABLE IF NOT EXISTS and conflict handling for its initial records. When using an existing database, review the SQL output and confirm that all required tables and relationships exist. For a fresh database, run the entire setup script, not only the new user and role statements.
Running the Application
Development mode:
npm run dev
Production-style start:
npm start
When the server starts, it attempts to:
1. Connect to PostgreSQL.
2. Confirm the database connection.
3. Ensure that the dedicated administrator testing account exists.
If the database connection fails, check DATABASE_URL, database availability, and the database's SSL requirements.
User Registration and Authentication
Registration
Users register through:
/register
The registration form collects:
- Name
- Email address
- Password
Server-side validation checks the submitted values. The password is hashed using bcrypt before it is inserted into the database. New public registrations receive the standard user role.

Duplicate email addresses are rejected.
Login
Users sign in through:
/login
The application finds the account by email and verifies the submitted password using bcrypt.compare. When authentication succeeds, the session is regenerated and the authenticated user's information is stored in the session. The user is redirected to:
/dashboard
The password hash is not included in the authenticated user object stored in the session.
Logout
Users log out through:
/logout
The current session is destroyed and the user is redirected to the login page.
Dedicated administrator testing account
The application is configured to create or synchronize this account when the server starts and successfully connects to the database:
Field	Value
Email / username	admin@example.com
Password	cse340!
Role	admin


The password is hashed using bcrypt before it is stored. This account is intended for course-grader testing. Confirm that the startup log reports that the administrator account is ready, then test the credentials through the login page.
Authorization and Roles
Authentication confirms who a user is. Authorization determines what that user is allowed to do.

KYUES uses role-based access control (RBAC).
requireLogin
The requireLogin middleware protects pages that require a signed-in user. If there is no authenticated user in the session, the request is redirected to the login page with a flash message.
requireRole
The requireRole middleware checks that the authenticated user's role is included in the roles allowed to access a route. If the user is not signed in, they are redirected to login. If they are signed in but do not have the required role, they are redirected to the dashboard with an access-denied message.
Access rules
Page or action	Visitor	Standard user	Admin
Browse public pages	Yes	Yes	Yes
Register / log in	Yes	Yes	Yes
Dashboard	No	Yes	Yes
View registered users	No	No	Yes
Create organizations	No	No	Yes
Edit organizations	No	No	Yes
Create projects	No	No	Yes
Edit projects	No	No	Yes
Create categories	No	No	Yes
Edit categories	No	No	Yes
Assign project categories	No	No	Yes


The application also adjusts navigation visibility based on authentication and role. Standard users do not see administrator-only management and users-list links. Server-side middleware still protects the routes if someone manually enters a restricted URL.
Application Routes
The main routes include:
Method	Route	Access	Purpose
GET	/	Public	Home page
GET	/organizations	Public	List organizations
GET	/organization/:id	Public	Organization details
GET / POST	/new-organization	Admin	Create an organization
GET	/projects	Public	List projects
GET	/project/:id	Public	Project details
GET	/categories	Public	List categories
GET	/category/:id	Public	Category details
GET / POST	/manage/:type/new	Admin	Create a managed record
GET / POST	/manage/:type/:id/edit	Admin	Edit a managed record
GET / POST	/project/:id/categories	Admin	Assign categories to a project
GET / POST	/register	Public	Register a user
GET / POST	/login	Public	Log in
GET	/logout	Authenticated session	Log out
GET	/dashboard	Login required	User dashboard
GET	/users	Admin	List registered users
GET	/associations	Public	Associations page
GET	/shop	Public	Shop page
GET	/events	Public	Events page
GET	/family	Public	KOGSA family page
GET	/membership	Public	Membership page
GET / POST	/questions	Public	View or submit questions


Database Design
organization
Stores organization names, descriptions, contact email addresses, and logo filenames.
projects
Stores project titles, descriptions, locations, dates, image filenames, and the organization associated with each project.
categories
Stores category names, descriptions, and image filenames.
project_categories
Implements the many-to-many relationship between projects and categories. Its composite primary key prevents the same category from being assigned to the same project more than once.
roles
Stores role names and descriptions used for authorization.
users
Stores each user's name, unique email address, password hash, role reference, and creation timestamp. The role_id foreign key connects each user to a record in roles.
MVC Architecture
The project separates responsibilities using MVC.
Models
Models communicate with PostgreSQL and handle data operations. Examples include:
- organizations.js
- projects.js
- categories.js
- management.js
- users.js
- db.js
Views
EJS templates display information and forms to users. Shared header and footer templates are stored in views/partials/.
Controllers
Controllers receive requests, call model functions, handle validation results, and select the response or view. Examples include:
- organizations.js
- projects.js
- categories.js
- management.js
- users.js
- pages.js
Routes and middleware
src/routes.js maps URLs to controller functions. Middleware such as requireLogin, requireRole, and the flash-message middleware runs before the relevant controller.
Validation, Sessions, and Flash Messages
Server-side validation
Forms use server-side validation with express-validator. This is important because browser-side HTML validation can be bypassed. The server validates submitted data before sending it to database operations.
Parameterized database queries
Database queries use parameterized values rather than building SQL statements by concatenating user input. This helps protect against SQL injection.
Sessions
express-session maintains login state between requests. The session middleware is configured before the routes and flash middleware. Session cookies use httpOnly, sameSite, and production-aware secure settings.
Flash messages
Flash messages provide temporary feedback after actions such as registration, login, logout, and failed authorization. They are displayed to the user and consumed after being read.
Deployment on Render
1. Push the project to its GitHub repository.
2. Create or open the Render PostgreSQL database.
3. Ensure the database and web service use the same region when using the internal connection string.
4. Run src/models/setup.sql against the intended database.
5. Create or open the Render Web Service connected to the repository.
6. Set the build command to:
npm install
7. Set the start command to:
npm start
8. Add the required environment variables in the Render service settings:
DATABASE_URL=<Render Internal Database URL>
SESSION_SECRET=<a long random secret>
NODE_ENV=production
9. Deploy the service.
10. Review the deployment logs and confirm the database connection and administrator-account setup succeed.
11. Open the deployed application and test registration, login, logout, dashboard protection, admin-only users page, and management functions.
Do not put real database passwords or session secrets in this README, source code, or public Git repository.
Testing Checklist
Public pages and previous features
- [ ] Home page loads.
- [ ] Organizations list and organization detail pages load.
- [ ] Projects list and project detail pages load.
- [ ] Categories list and category detail pages load.
- [ ] Project-category assignments display correctly.
- [ ] Existing community pages still load.
- [ ] Question Box form works.
Registration and login
- [ ] A new user can register.
- [ ] Invalid email addresses are rejected.
- [ ] A duplicate email address is rejected with a useful message.
- [ ] A password hash, not the plain-text password, is stored in the database.
- [ ] A registered user can log in.
- [ ] An incorrect password is rejected.
- [ ] The dashboard displays the signed-in user's information.
- [ ] Logout ends the authenticated session.
- [ ] Navigation links change correctly after login and logout.
Authorization
- [ ] A visitor who opens /dashboard is redirected to login.
- [ ] A standard user cannot open /users.
- [ ] A standard user cannot create or edit organizations.
- [ ] A standard user cannot create or edit projects.
- [ ] A standard user cannot create or edit categories.
- [ ] A standard user cannot assign project categories.
- [ ] An admin can open /users and see names, emails, and roles.
- [ ] An admin can use the organization, project, and category management features.
- [ ] Restricted links are only displayed to users with the appropriate role.
Administrator testing account
- [ ] Server startup reports that the dedicated admin account is ready.
- [ ] admin@example.com can log in with cse340!.
- [ ] The account has the admin role.
- [ ] The admin can open the users page and management routes.
Deployment
- [ ] The deployed service starts successfully.
- [ ] The hosted database connection succeeds.
- [ ] The deployed registration and login functions work.
- [ ] Protected routes work on the hosted site.
- [ ] The site displays correctly on desktop and mobile screens.
Troubleshooting
DATABASE_URL is missing
Check that a .env file exists in the project root and contains a valid DATABASE_URL. On Render, add the variable in the web service's Environment settings.
Database connection or SSL error
Confirm that the connection string is correct, the database is running, and the correct external or internal URL is being used for the environment. The project database pool currently enables PostgreSQL SSL with certificate verification disabled, which is commonly used with hosted PostgreSQL providers.
relation does not exist
The required SQL setup script has not been run against the database being used by the application, or it was run against a different database. Run the complete src/models/setup.sql file against the correct database.
bcrypt dependency error
Run the following command from the project root:
npm install
If needed, install bcrypt explicitly:
npm install bcrypt
Admin login does not work
Check the server startup logs. The application provisions the admin account after a successful database connection. Confirm that the roles table contains the admin role and that the application is connected to the expected database.
Port already in use
Set a different PORT value in the local .env file or stop the process already using the port.
Security and Production Notes
- Passwords are hashed with bcrypt before being stored.
- Authentication state is maintained using server-side sessions.
- The dashboard uses requireLogin.
- Administrator-only routes use requireRole('admin').
- Authorization is enforced on the server, not only by hiding navigation links.
- Database queries use parameterized values.
- Keep .env out of version control.
- Use a strong, unique SESSION_SECRET in production.
- The current Express session configuration uses the default in-memory session store. For a production deployment with multiple instances or persistent sessions, configure a suitable PostgreSQL- or Redis-backed session store.
- The dedicated grader account is a course-testing account. For a real production application, use a controlled administrator-provisioning process and rotate test credentials before public use.
Project: KYUES / ServeLink
Purpose: Engineering-student organizations and community-service platform
Architecture: Node.js + Express + EJS + PostgreSQL (MVC)