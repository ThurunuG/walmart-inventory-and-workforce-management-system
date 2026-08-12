# Walmart Inventory and Workforce Management System

A full-stack inventory and workforce management system designed to manage inventory, products, employees, stores, orders, staff assignments, and related business workflows.

## Overview

The Walmart Inventory and Workforce Management System consists of:

- Backend REST API built with Node.js and Express.js
- Frontend web application
- MongoDB database

### Features

- Inventory management
- Product management
- Workforce management
- Employee management
- Store management
- Order tracking
- CRUD operations
- Authentication and authorization
- REST API integration

## Project Architecture

walmart-inventory-workforce-management/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   └── ...
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
└── README.md

## Backend

The backend provides RESTful APIs for managing inventory, workforce, products, employees, stores, and orders.

### Backend Technologies

-  Node.js 
-  Express.js 
-  MongoDB 
-  Mongoose 
-  REST API 
-  JWT 
-  Cloudinary 

### Backend Features

-  Product CRUD operations 
-  Inventory management 
-  Employee management 
-  Workforce management 
-  Store management 
-  Order management 
-  Authentication and authorization 
-  MongoDB database integration 
-  Image upload support 

## Backend Setup

Navigate to the backend directory:

```
```

```
cd backend
```

Install dependencies:

```
```

```
npm install
```

Create a `.env` file:

```
```

```
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_here
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Start the backend server:

```
```

```
npm start
```

For development:

```
```

```
npm run dev
```

## Frontend

The frontend provides the user interface for interacting with the inventory and workforce management system.

### Frontend Features

-  Dashboard 
-  Inventory management 
-  Product management 
-  Workforce management 
-  Employee management 
-  Store management 
-  Staff assignments 
-  Order tracking 
-  Reporting 
-  REST API integration 
-  Responsive user interface 

## Frontend Setup

Navigate to the frontend directory:

```
```

```
cd frontend
```

Install dependencies:

```
```

```
npm install
```

Start the development server:

```
```

```
npm start
```

## Frontend Environment Variables

Configure the backend API URL in the frontend environment:

```
```

```
REACT_APP_API_URL=http://localhost:3000/api
```

## Database

The application uses MongoDB for persistent data storage.

Default local MongoDB connection:

```
```

```
mongodb://127.0.0.1:27017/inventory_workforce_management
```

You can also use MongoDB Atlas by replacing the `MONGODB_URI` value.

## Environment Variables

Do not commit `.env` files or sensitive credentials to GitHub.

Add the following to `.gitignore`:

```
```

```
.env
.env.*
!.env.example
node_modules/
dist/
build/
```

## Running the Full Application

### 1. Clone the Repository

```
```

```
git clone <your-repository-url>
```

### 2. Start MongoDB

Make sure MongoDB is running.

### 3. Start the Backend

```
```

```
cd backend
npm install
npm start
```

### 4. Start the Frontend

Open another terminal:

```
```

```
cd frontend
npm install
npm start
```

## Application Flow

```
```

```
Frontend
   │
   │ REST API
   ▼
Backend
Node.js + Express.js
   │
   │ Mongoose
   ▼
MongoDB
```

## Security

Sensitive configuration such as database credentials, JWT secrets, and Cloudinary credentials should be stored in environment variables.

Never commit the `.env` file to the repository.

## Future Improvements

-  Advanced inventory analytics 
-  Low-stock alerts 
-  Workforce scheduling optimization 
-  Role-based access control 
-  Advanced reporting dashboards 
-  Real-time notifications 
-  Automated order management 
-  Cloud deployment 
-  Automated testing 
-  CI/CD integration 

## License

This project is developed for educational and project purposes.