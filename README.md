# Black Rice Management System

This is a full-stack web application for managing Black Rice farming, marketplace, and weather intelligence.

## 🚀 How to run in VS Code

Since you are a computer science student, here are the steps to get this working locally on your computer:

### 1. Install Prerequisites
You don't need XAMPP for this project. Instead, you need **Node.js**:
- Download and install Node.js from [nodejs.org](https://nodejs.org/).

### 2. Open in VS Code
- Open VS Code.
- Go to `File > Open Folder...` and select this project folder.

### 3. Install Dependencies
Open the terminal in VS Code (`Ctrl + ` or `Terminal > New Terminal`) and run:
```bash
npm install
```

### 4. Running the Project
To start both the backend server and the frontend together, run:
```bash
npm run dev
```
The application will be available at `http://localhost:3000`.

## 🛠 Features Fixed
- **Farm Management**: Add and view farms (linked to farmer ID).
- **Marketplace**: Product listings, filtering, and order placement.
- **Weather Intelligence**: Real-time mock data with planting advice.
- **Admin/Officer Dashboards**: System-wide statistics and farmer oversight.

## 📁 Technical Info
- **Backend**: Express.js (Node.js)
- **Frontend**: React + Tailwind CSS
- **Port**: 3000 (Hardcoded for this environment)
- **Database**: Currently using in-memory arrays (simulating a database). To use MySQL, you would need to replace the arrays in `server.ts` with SQL queries using the `mysql2` package.

---
Built with ❤️ for Black Rice Farmers.
