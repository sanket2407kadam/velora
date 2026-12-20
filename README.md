# VELORA – Premium Men's Fashion

**VELORA** is a premium men's fashion e-commerce platform designed to deliver a modern, elegant, and seamless online shopping experience. It focuses on timeless menswear, refined essentials, and contemporary styles.

Developed under **SK Solution**.

## Project Overview

VELORA is a full-stack men's fashion e-commerce platform that provides customers with an online shopping experience, including product discovery, shopping cart management, authentication, checkout, and order management.

The application follows a scalable architecture with a **Next.js frontend** and a **Java Spring Boot backend**, supported by a PostgreSQL database.

## Technology Stack

### Frontend
- Next.js
- React.js
- TypeScript
- CSS
- React Hook Form
- Zod
- Zustand
- TanStack Query
- Lucide React

### Backend
- Java 17
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- JWT Authentication
- Maven

### Database
- PostgreSQL

### Payment Integration
- Cash on Delivery (COD)
- Razorpay (Planned)

### Tools
- Visual Studio Code
- IntelliJ IDEA
- Git
- GitHub
- Postman

## Features

### Customer Storefront
- Premium and responsive homepage
- Men's fashion collections
- Product listing and product details
- Product search and filtering
- Shopping cart
- Wishlist interface
- Customer registration and login
- JWT-based authentication
- Forgot password interface
- Checkout interface
- Payment method selection
- Order management interface

### Admin Dashboard
- Dashboard overview with business statistics
- Revenue and order analytics
- Weekly sales overview
- Product management
- Category management
- Order management
- Customer management
- Inventory management
- Coupon management
- Returns management
- Top-selling products
- Low-stock inventory alerts

### Backend API
- RESTful API architecture
- User authentication
- JWT-based security
- Role-based access control
- Admin-protected endpoints
- Product and order data management
- Dashboard statistics API
- PostgreSQL database integration

## Project Structure

```text
VELORA/
│
├── frontend/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── dashboard/
│   │   │   ├── products/
│   │   │   ├── categories/
│   │   │   ├── orders/
│   │   │   ├── customers/
│   │   │   ├── inventory/
│   │   │   ├── coupons/
│   │   │   ├── returns/
│   │   │   └── analytics/
│   │   │
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── forgot-password/
│   │   ├── login/
│   │   ├── register/
│   │   ├── shop/
│   │   ├── page.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   │
│   ├── components/
│   ├── features/
│   ├── hooks/
│   ├── lib/
│   ├── public/
│   ├── store/
│   ├── types/
│   └── package.json
│
├── backend/
│   └── velora/
│       └── velora/
│           ├── src/
│           │   ├── main/
│           │   │   ├── java/
│           │   │   │   └── com/velora/velora/
│           │   │   │       ├── config/
│           │   │   │       ├── controller/
│           │   │   │       ├── dto/
│           │   │   │       ├── entity/
│           │   │   │       ├── repository/
│           │   │   │       ├── security/
│           │   │   │       └── service/
│           │   │   │
│           │   │   └── resources/
│           │   └── test/
│           ├── pom.xml
│           └── mvnw
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js 20.9 or later
- npm
- Java JDK 17
- Maven (or use the included Maven Wrapper)
- PostgreSQL
- Git
- Visual Studio Code or IntelliJ IDEA

### 1. Clone the Repository

```bash
git clone https://github.com/sanket2407kadam/velora.git
```

### 2. Navigate to the Project

```bash
cd velora
```

### 3. Setup Frontend

```bash
cd frontend
npm install
```

Create a `.env.local` file inside the `frontend` directory:

```env
NEXT_PUBLIC_APP_NAME=VELORA
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:8080
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:3000
```

### 4. Setup Backend

Open another terminal and navigate to:

```bash
cd backend/velora/velora
```

Configure your PostgreSQL database and application environment variables in your local, untracked `application.properties` file.

Set the required database connection details and JWT secret according to your backend configuration.

Run the Spring Boot application:

```bash
./mvnw spring-boot:run
```

On Windows Command Prompt or Git Bash, you can also use:

```bash
mvnw.cmd spring-boot:run
```

Backend URL:

```text
http://localhost:8080
```

## Design Philosophy

VELORA follows a premium editorial design approach.

- Obsidian Black
- Warm Ivory
- Champagne Gold
- Minimal layouts
- Elegant typography
- Responsive user experience

## Development Status

**Frontend:** In Progress

**Backend:** Implemented and under active development

**Database Integration:** PostgreSQL

**Authentication:** JWT-based authentication

**Admin Dashboard:** Dashboard UI and backend statistics API

**Payment Gateway:** Razorpay integration planned

Some storefront features may still use demonstration data or browser local storage. Features requiring persistent backend integration and real payment processing are being developed progressively.

## Future Enhancements

- Complete frontend and backend integration
- Real-time product and inventory synchronization
- Complete order lifecycle management
- Razorpay payment gateway integration
- Email notifications
- Cloud image storage
- Automated testing
- Production deployment
- Performance and security improvements

## Developer

**Sanket Kadam**

- GitHub: [@sanket2407kadam](https://github.com/sanket2407kadam)
- LinkedIn: [Sanket Kadam](https://linkedin.com/in/sanket-kadam2004/)

---

<p align="center">
  <strong>VELORA</strong><br/>
  Timeless Style. Modern Identity.<br/><br/>
  Developed under <strong>SK Solution</strong>
</p>
