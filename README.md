

# <p align="center" style="font-size: 55px;">☕ <b>AI-Codebase-Archaeologist</b></p>

<p align="center">
  <b>An AI-powered developer tool that allows users to upload a codebase and interact with it using natural language to understand its structure, files, functionality, and code.</b><br>
  <i>Write Once, Run Anywhere. 🚀🚀🚀 </i>
</p>

---

---
# 1. 🎯 What Problem Does It Solve?

When developers join an existing project, they often face questions like:

- Where is authentication handled?
- What does this component do?
- How does the frontend communicate with the backend?
- Which file connects to MongoDB?
- How does the login flow work?
- Can you explain this project to me?

Normally, developers have to spend hours reading and understanding the codebase.

The **AI Codebase Explainer** allows developers to upload their project and ask questions about it using natural language.

The goal is to make understanding an unfamiliar codebase much faster.

---

# 2. 👤 User Flow

The complete Version 1 flow:

```text
                    User
                     │
                     ▼
              Create Account
                     │
                     ▼
               Dashboard
                     │
                     ▼
             Upload ZIP File
                     │
                     ▼
             Extract Project
                     │
                     ▼
          Analyze Project Files
                     │
                     ▼
       ┌─────────────┴─────────────┐
       ▼                           ▼
 Project Overview              File Explorer
       │                           │
       ▼                           ▼
 AI Summary                  Select a file
       │                           │
       └──────────────┬────────────┘
                      ▼
                 Ask AI Questions
                      │
                      ▼
                   Gemini
                      │
                      ▼
                  AI Answer


```



3. 🛠️ Tech Stack

   
Frontend
React + Vite
Used for:

```text
                  Dashboard
                     │
                     ▼

                Login/Register
                     │
                     ▼

                File upload
                     │
                     ▼

              Project explorer
                     │
                     ▼

                Chat interface
                     │
                     ▼

                AI responses
                     │
                     ▼

        Additional Frontend Libraries
            React Router → Routing

            Axios → API requests

            Tailwind CSS → Styling

              Lucide React → Icons

```


Backend
Node.js + Express
Responsible for:

```text
              Authentication
                     │
                     ▼

                File uploads
                     │
                     ▼

              ZIP extraction
                     │
                     ▼

            Project processing
                     │
                     ▼

          Gemini API communication
                     │
                     ▼

            Database operations

```
Useful Packages
```text
express
mongoose
jsonwebtoken
bcrypt
multer
unzipper
dotenv
cors

```
Database
MongoDB
Store:
```text
Users
Projects
Files
Chat History
```
---
AI
Google Gemini API
Gemini can be used for:

Project summary:

1. File explanation

2. Code explanation

3. Question answering

4. Technology identification

5. Documentation generation
---

Authentication
JWT + bcrypt
Authentication flow:
```text
Register
   ↓
Hash Password
   ↓
MongoDB

Login
   ↓
Verify Password
   ↓
Generate JWT
   ↓
Frontend Stores Token
Protected routes require a valid JWT.
```
File Processing
Use:
```text
Multer → Receive ZIP files

Unzipper / JSZip → Extract ZIP files

Then inspect files such as:

package.json
src/
routes/
controllers/
models/
components/
README.md

```
4. 🖥️ Main Pages
The application will initially contain around 6 main pages.

① Landing Page
A simple marketing/home page.

Example:

AI Codebase Explainer

Understand any codebase in minutes.

[Upload Your Project]
Features:

What the application does

How it works

Technology stack

          Login/Register buttons
                     │
                     ▼
              Login/Register
      Standard authentication interface.
                     │
                     ▼
                    Email
                  Password
                     │
                     ▼
                  [Login]
                     │
                     ▼
            Don't have an account?
                  Register


---
