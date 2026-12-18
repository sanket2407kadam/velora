
# VELORA – Premium Men's Fashion

**VELORA** is a premium men's fashion e-commerce platform designed to deliver a modern, elegant, and seamless online shopping experience. It focuses on timeless menswear, refined essentials, and contemporary styles.

Developed under **SK Solution**.

## Project Overview

VELORA aims to provide customers with a complete online fashion shopping experience, including product discovery, shopping cart management, secure authentication, checkout, and order management.

The project is being developed with a scalable full-stack architecture using modern frontend and backend technologies.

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

### Backend (Planned)
- Java 17
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- JWT Authentication
- Maven

### Database (Planned)
- PostgreSQL

### Payment Integration (Planned)
- Razorpay
- Cash on Delivery (COD)

### Tools
- Visual Studio Code
- Git
- GitHub
- Postman
- IntelliJ IDEA

## Features

### Customer Storefront
- Premium and responsive homepage
- Men's fashion collections
- Product listing and product details
- Product search and filtering
- Shopping cart
- Wishlist
- Customer registration and login
- Forgot password interface
- Checkout interface
- Payment method selection
- Order management

### Admin Dashboard
- Dashboard overview
- Product management
- Category management
- Order management
- Customer management
- Inventory management
- Coupon management
- Returns management
- Sales analytics

## Project Structure

```text
VELORA/
│
├── frontend/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── analytics/
│   │   │   ├── customers/
│   │   │   ├── orders/
│   │   │   └── returns/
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
├── backend/              # Spring Boot backend (planned)
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js 20.9 or later
- npm
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/sanket2407kadam/velora.git
```

### 2. Navigate to Frontend

```bash
cd velora/frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file inside the `frontend` directory.

```env
NEXT_PUBLIC_APP_NAME=VELORA
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
```

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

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

**Backend:** Planned

**Database Integration:** Planned

**Payment Gateway Integration:** Planned

> Some current frontend features use demonstration data and browser local storage. Backend authentication, persistent order management, and real payment processing are not yet implemented.

## Future Enhancements

- Spring Boot REST API integration
- PostgreSQL database integration
- Secure JWT authentication and role-based access
- Real product and inventory management
- Razorpay payment gateway integration
- Order tracking and management
- Email notifications
- Cloud image storage
- Automated testing
- Production deployment

## Developer

**Sanket Kadam**

- GitHub: [@sanket2407kadam](https://github.com/sanket2407kadam)
- LinkedIn: [Sanket Kadam](https://linkedin.com/in/sanket-kadam2004/)

---

<p align="center">
  <strong>VELORA</strong><br/>
  Timeless Style. Modern Identity.
  <br/><br/>
  Developed under <strong>SK Solution</strong>
</p>
