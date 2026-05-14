# To-Do Pro: Application Documentation

Welcome to **To-Do Pro**, a premium, full-stack task management application. This document explains how the application is structured and how it works under the hood.

---

## 🚀 1. Technology Stack

This application is built using a modern, lightweight tech stack:
- **Backend:** [Python Flask](https://flask.palletsprojects.com/) (A micro-framework for web development).
- **Database:** [SQLite](https://www.sqlite.org/) (A lightweight, file-based database managed via Flask-SQLAlchemy).
- **Frontend:** HTML5, CSS3 (Vanilla), and JavaScript (ES6).
- **Icons:** [FontAwesome 6](https://fontawesome.com/).
- **Fonts:** [Google Fonts (Inter)](https://fonts.google.com/specimen/Inter).

---

## 📂 2. Project Structure

- `app.py`: The heart of the application. It handles routing, server logic, and API endpoints.
- `models.py`: Defines the database structure (Users and Tasks).
- `templates/`: Contains HTML files (Base layout, Login, Register, Dashboard).
- `static/css/style.css`: Contains all visual styling, including dark mode and glassmorphism effects.
- `static/js/script.js`: Handles frontend interactivity (AJAX calls, UI updates).
- `run.bat`: A helper script for Windows users to start the app easily.
- `requirements.txt`: List of Python libraries needed to run the project.

---

## 🛠️ 3. How It Works (Backend)

### Authentication
The app uses **Flask-Login** for secure session management.
- **Passwords** are never stored in plain text; they are hashed using `werkzeug.security` before being saved to the database.
- When you log in, a secure cookie is stored in your browser to keep you logged in.

### Database Models
1. **User:** Stores username, email, and hashed password.
2. **Task:** Stores task details, priority, due date, status (pending/completed), and a reference to the User who created it.

### API Endpoints
The backend provides a RESTful API that the frontend communicates with:
- `GET /api/tasks`: Retrieves all tasks for the logged-in user.
- `POST /api/tasks`: Creates a new task.
- `PUT /api/tasks/<id>`: Updates an existing task (e.g., marking it as complete).
- `DELETE /api/tasks/<id>`: Removes a task permanently.

---

## 🎨 4. How It Works (Frontend)

### Single Page Experience (AJAX)
Unlike basic websites, this app doesn't refresh the whole page when you add or delete a task. It uses **AJAX (Fetch API)** to send data to the backend in the background and updates the UI instantly.

### Advanced Aesthetics
- **Glassmorphism:** We use `backdrop-filter: blur()` and semi-transparent backgrounds to give the UI a modern, frosted-glass look.
- **Dark Mode:** The app uses CSS Variables. When you click the moon icon, a `data-theme="dark"` attribute is added to the body, and the colors swap instantly.
- **Progress Tracking:** The progress bar at the top calculates the percentage of completed tasks in real-time.

---

## 🔑 5. Core Features

- ✅ **User Accounts:** Secure registration and login.
- ✅ **Task Management:** Create, Read, Update, and Delete (CRUD).
- ✅ **Prioritization:** Color-coded priority levels (High, Medium, Low).
- ✅ **Filtering:** Quickly see "Important" (starred) tasks, "Today's" tasks, or "Completed" ones.
- ✅ **Search:** Real-time search to find specific tasks.
- ✅ **Responsiveness:** Designed to work on both desktop and mobile screens.

---

## 📝 6. Usage Tips

1. **Starred Tasks:** Click the star icon on any task to mark it as important. You can then filter by "Important" in the sidebar.
2. **Due Dates:** Add a due date to keep track of deadlines.
3. **Closing the App:** To stop the server, press `Ctrl + C` in the black terminal window.

---

---

## 📱 7. Mobile Access

To use this application on your cellphone:
1.  **Ensure same Wi-Fi:** Your computer and cellphone must be on the same Wi-Fi network.
2.  **Find your IP:** Open a terminal on your computer and type `ipconfig`. Look for "IPv4 Address" (e.g., `192.168.1.15`).
3.  **Access on Phone:** Open your phone's browser and go to `http://YOUR_IP:5000` (e.g., `http://192.168.1.15:5000`).

The UI will automatically switch to a mobile-optimized layout with a bottom navigation bar for easier use!

*Enjoy your productivity journey with To-Do Pro!*

