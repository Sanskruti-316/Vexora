# VEXORA – Smart Timber Inventory and Warehouse Management System

## 1. Project Introduction

VEXORA is a web-based Smart Timber Inventory and Warehouse Management System developed to digitize and simplify timber warehouse operations.

The system manages timber inventory, stock allocation, incoming timber requests, wastage, transactions, user accounts and low-stock notifications.

The application is designed for three roles:
- Owner
- Manager
- Worker

## 2. Problem Statement

Traditional timber inventory management can involve manual records, inaccurate stock calculations, allocation conflicts, difficulty tracking wastage and limited visibility into warehouse operations.

VEXORA addresses these problems through a centralized digital inventory management platform.

## 3. Project Objectives

- Digitize timber inventory management.
- Maintain accurate stock quantities.
- Manage timber allocation requests.
- Prevent over-allocation during simultaneous requests.
- Record timber wastage.
- Maintain transaction history.
- Generate low-stock notifications.
- Provide role-based access.
- Display inventory statistics and dashboards.

## 4. Functional Requirements

The system includes nine functional requirement areas:

1. FR1 – User Authentication and Role-Based Access Control.
2. FR2 – Timber Allocation and Request Management.
3. FR3 – Dashboard and Inventory Statistics.
4. FR4 – Inventory Searching, Sorting and Filtering.
5. FR5 – Transaction History.
6. FR6 – Wastage Management.
7. FR7 – Owner Manages Manager Accounts.
8. FR8 – Manager Manages Worker Accounts.
9. FR9 – Low Stock Notifications.

## 5. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Backend | Node.js |
| Backend Framework | Express.js |
| Programming Language | JavaScript |
| Database | SQLite / PostgreSQL configuration |
| Authentication | JWT |
| Password Security | bcrypt |
| API Communication | REST API |
| Data Format | JSON |
| Version Control | Git and GitHub |

## 6. System Architecture

VEXORA follows a three-tier architecture.

### Presentation Layer
React components provide login, dashboards, inventory tables, request forms and notifications.

### Application Layer
Node.js and Express handle API requests, authentication, validation, business rules, algorithms and concurrency control.

### Data Layer
SQLite or PostgreSQL stores users, timber, requests, transactions, wastage and notifications.

### Request Flow

React Frontend → REST API → Express Routes → Controllers → Services → Repositories → Database.

## 7. Database Design

The standard SQLite configuration contains six main tables:

1. users
2. timber
3. requests
4. txns
5. wastage
6. notifications

The enterprise PostgreSQL configuration uses separate role and operational tables, including owner, manager, worker, timber_type, timber, allocation_request, add_timber_request, stock_transaction, wastage and low_stock_alert.

## 8. Algorithms

### Merge Sort
Used for sorting inventory records. It follows the Divide and Conquer approach.

Time Complexity: O(n log n).

### Binary Search
Used to search records in sorted data.

Time Complexity: O(log n) when data is already sorted.

The current implementation sorts before searching, so its overall complexity is O(n log n).

### Linear Filtering
Used to identify low-stock, out-of-stock, available and unavailable records.

Time Complexity: O(n).

## 9. Operating System Concepts

The project demonstrates:

- Process management
- Event-driven execution
- Asynchronous I/O
- Concurrency
- Race conditions
- Critical sections
- Mutual exclusion
- Mutex locks
- Deadlock concepts
- Database transactions
- ACID properties

A process-local Mutex Lock helps coordinate simultaneous stock allocation operations for the same timber item.

## 10. User Roles

### Owner
- Manage Manager and Worker accounts.
- Monitor inventory.
- View dashboard and transactions.
- Manage warehouse operations.

### Manager
- Manage Worker accounts.
- Review timber requests.
- Approve or reject requests.
- Monitor stock and notifications.

### Worker
- Submit timber allocation requests.
- Submit new timber requests.
- Record wastage.
- View relevant inventory information.

## 11. Project Modules

- Authentication Module
- User Management Module
- Inventory Management Module
- Allocation Request Module
- Transaction Management Module
- Wastage Management Module
- Notification Module
- Dashboard and Analytics Module
- Algorithm Module
- Synchronization Module

## 12. Project Folder Structure

```text
Vexora/
├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── services/
│   ├── repositories/
│   ├── db/
│   └── algorithms.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── utils/
│   └── package.json
└── README.md
```

## 13. Installation and Execution

### Prerequisites
- Node.js
- npm
- Git

### Clone Repository

```bash
git clone https://github.com/Sanskriti-316/Vexora.git
cd Vexora
```

### Backend

```bash
cd backend
npm install
npm start
```

### Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Use the local URL displayed by Vite to open the frontend.

Configure the database connection and required environment variables according to the project configuration before starting the application.

## 14. API Endpoints

The application exposes REST API functionality for:

- Authentication
- User management
- Timber inventory
- Allocation requests
- Transactions
- Wastage
- Notifications
- Dashboard statistics

## 15. Testing

Testing includes:

- Algorithm testing
- Authentication testing
- Inventory testing
- Allocation testing
- Wastage testing
- API testing
- Concurrency testing
- Validation and error handling

## 16. Future Enhancements

- Barcode and QR code-based timber identification.
- Advanced analytics and graphical reports.
- Export inventory reports to Excel and PDF.
- Multi-warehouse support.
- Mobile application.
- Improved distributed concurrency control.
- Automated backup and recovery.

## 17. Project Summary

VEXORA integrates inventory management, database operations, searching and sorting algorithms, role-based authentication and Operating Systems synchronization concepts into a practical warehouse management application.

The project demonstrates the application of Software Engineering, Database Management Systems, Data Structures and Algorithms, Operating Systems and Web Technologies in a real-world business scenario.

## 18. Repository

GitHub: https://github.com/Sanskriti-316/Vexora
