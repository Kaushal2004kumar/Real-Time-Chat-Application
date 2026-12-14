
# 💬 Real-Time Chat Application

A full-stack real-time chat application built using the **MERN Stack** and **Socket.IO**. It enables users to communicate instantly through real-time messaging, share images, view online/offline status, and track message delivery and read receipts.

The application provides a responsive interface with secure authentication and seamless real-time communication.

## 🚀 Live Demo

- **Live Application:** [Add Your Deployment URL]
- **GitHub Repository:** [Add Your Repository URL]

## ✨ Features

### 🔐 Authentication

- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected routes and API endpoints.

### 💬 Real-Time Messaging

- Instant one-to-one messaging using Socket.IO.
- Real-time message updates without refreshing the page.
- Send and receive messages instantly.
- Image sharing using Cloudinary.
- Edit and delete messages.
- Message timestamps.

### 🟢 User Presence

- Real-time online/offline status.
- Last seen information.
- Live user presence updates.

### ✓ Message Status

- Sent message status.
- Delivered message status.
- Seen/read message status.
- Real-time status updates.

### ⌨️ Typing Indicator

- Shows when another user is typing.
- Real-time typing status using Socket.IO events.

### 🎨 User Interface

- Clean and modern chat interface.
- Responsive design.
- Smooth chat experience.
- User list and conversation panel.

## 🛠️ Tech Stack

| Technology | Purpose |
| --- | --- |
| React.js | Frontend development |
| Vite | Frontend build tool |
| Tailwind CSS | Styling and responsive UI |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| Socket.IO | Real-time communication |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Cloudinary | Image storage |
| Axios | HTTP requests |
| React Hot Toast | Notifications |
| Vercel | Deployment |

## 📂 Project Structure

```text
Real-Time-Chat-Application/
│
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── lib/
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── lib/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

*Note: Adjust the folder structure above to match your actual repository.*

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL

cd Real-Time-Chat-Application
```

### 2. Setup Backend

```bash
cd server

npm install
```

Create a `.env` file inside the server directory:

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run server
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client

npm install
```

Create a `.env` file inside the client directory if required:

```env
VITE_BACKEND_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

### 4. Open the Application

```text
http://localhost:5173
```

## 🔌 Real-Time Communication

Socket.IO is used to establish bidirectional communication between clients and the server.

Important socket events include:

| Event | Description |
| --- | --- |
| `connection` | Establishes socket connection |
| `join` | Joins a user's room |
| `leave` | Leaves a conversation room |
| `new_message` | Receives a new message |
| `typing` | Indicates typing activity |
| `message_edited` | Updates edited messages |
| `message_deleted` | Handles deleted messages |

## 🔒 Security

- Passwords are hashed before storage.
- JWT authentication for protected APIs.
- Environment variables for sensitive credentials.
- Authenticated access to chat functionality.

## 📸 Screenshots

Add your actual application screenshots here.

| Login Page | Chat Dashboard |
|---|---|
| Add Login Screenshot | Add Dashboard Screenshot |

## 🎯 Project Goals

This project was developed to gain practical experience in:

- Building full-stack applications using MERN.
- Implementing real-time communication with Socket.IO.
- Managing authentication and authorization.
- Working with RESTful APIs.
- Handling real-time user presence.
- Managing message delivery and read receipts.
- Integrating third-party cloud storage.

## 🔮 Future Improvements

- Group chat functionality.
- Message search functionality.
- Message reactions and emojis.
- Push notifications.
- Voice and video calling.
- Message pagination.
- Improved chat security.

## 👨‍💻 Author

**Kaushal Kumar**

MERN Stack Developer

- GitHub: [Kaushal2004kumar](https://github.com/Kaushal2004kumar)
- LinkedIn: [Add Your LinkedIn Profile]

---

⭐ If you find this project useful, consider giving it a star!

**Built with ❤️ using the MERN Stack.**
