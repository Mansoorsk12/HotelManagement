# 🏨 Hotel Management System

A full-stack Hotel Management System built using **React.js, Spring Boot, Java, and PostgreSQL**. The application helps hotel administrators manage rooms, customers, and bookings while allowing customers to explore room availability and manage their reservations.

## 🌐 Live Demo

**Frontend:** [Hotel Management System](https://hotel-management-hazel-tau.vercel.app/)

**Backend Health Check:** [API Status](https://hotelhub-api-o9ua.onrender.com/actuator/health)

**GitHub Repository:** [HotelManagement](https://github.com/Mansoorsk12/HotelManagement)

---

## 📌 Project Overview

The Hotel Management System is designed to simplify hotel operations through a centralized web application.

It provides separate experiences for hotel staff and customers. Administrators and staff can manage rooms, customer records, and bookings, while customers can register, log in, check room availability, make reservations, and view their booking history.

The application follows a frontend-backend architecture, with React handling the user interface and Spring Boot providing REST APIs and business logic.

## ✨ Key Features

### 👨‍💼 Admin & Staff Features
- Admin and staff authentication.
- Interactive dashboard for hotel operations.
- Add, update, and manage hotel rooms.
- View and manage customer information.
- Create and manage room bookings.
- Monitor booking details and statuses.
- Role-based access control.

### 👤 Customer Features
- Customer registration and login.
- Personalized customer dashboard.
- Browse available hotel rooms.
- Search room availability using check-in and check-out dates.
- Book rooms based on availability.
- View current and upcoming stays.
- Access previous booking history.
- View booking details and reservation status.

### 🔐 Security Features
- JWT-based authentication.
- Protected frontend routes.
- Role-based authorization.
- Secure API communication using Bearer tokens.
- Backend request validation.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| JavaScript | Application logic |
| Tailwind CSS | Styling and responsive UI |
| React Router | Client-side routing |
| Axios | API communication |
| Spring Boot | Backend development |
| Java | Backend programming |
| Spring Data JPA | Database operations |
| Spring Security | Authentication and authorization |
| JWT | Token-based authentication |
| PostgreSQL | Relational database |
| Maven | Backend dependency management |
| Vite | Frontend build tool |
| Vercel | Frontend deployment |
| Render | Backend deployment |

## 🏗️ Project Architecture

The application follows a three-layer architecture:

1. **Presentation Layer:** React components and pages provide the user interface.
2. **Application Layer:** Spring Boot REST APIs handle requests, business logic, validation, and authentication.
3. **Database Layer:** PostgreSQL stores application data, while Spring Data JPA manages database interactions.

## 📂 Project Structure

```text
HotelManagement/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── auth/
│   │   │   └── customer/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   └── resources/
│   │   ├── test/
│   ├── pom.xml
│   ├── Dockerfile
│   └── mvnw
│
├── legacy-console/
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have the following installed:

- Node.js and npm
- Java JDK 21
- PostgreSQL
- Maven (optional, as Maven Wrapper is included)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Mansoorsk12/HotelManagement.git

cd HotelManagement
```

### 2. Setup the Backend

Navigate to the backend directory:

```bash
cd backend
```

Configure your PostgreSQL database and set the following environment variables:

```env
DB_URL=jdbc:postgresql://localhost:5432/hotel_management
DB_USERNAME=your_database_username
DB_PASSWORD=your_database_password

JWT_SECRET=your_secure_jwt_secret

CORS_ORIGINS=http://localhost:5173
```

Run the Spring Boot application:

**Windows:**
```bash
mvnw.cmd spring-boot:run
```

**Linux/macOS:**
```bash
./mvnw spring-boot:run
```

The backend runs at:

```text
http://localhost:8080
```

### 3. Setup the Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:8080
```

Start the development server:

```bash
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

## 🔄 Application Workflow

1. Users access the application through the React frontend.
2. Customers or staff register or log in.
3. The backend validates credentials and handles authentication.
4. Authenticated requests include a JWT Bearer token.
5. Spring Boot processes API requests and interacts with PostgreSQL through JPA.
6. The frontend displays updated room, customer, and booking information.

## 🎯 Learning Outcomes

Through this project, I gained practical experience in:

- Developing responsive user interfaces using React.js.
- Building RESTful APIs using Spring Boot.
- Connecting frontend applications with backend services using Axios.
- Implementing JWT-based authentication.
- Managing application data using PostgreSQL and Spring Data JPA.
- Implementing protected routes and role-based access.
- Working with database relationships and backend business logic.
- Deploying full-stack applications.

## 🚀 Future Enhancements

- Online payment gateway integration.
- Email and booking confirmation notifications.
- Advanced booking analytics and reports.
- Room image gallery and reviews.
- Improved reservation management.
- Automated testing and monitoring.

## 👨‍💻 Author

**Shaik Mansoor Sadhik**

- GitHub: [@Mansoorsk12](https://github.com/Mansoorsk12)
- Project: [Hotel Management System](https://github.com/Mansoorsk12/HotelManagement)
- Live Application: [Visit Website](https://hotel-management-hazel-tau.vercel.app/)

---

⭐ If you find this project useful, consider giving the repository a star!
