# TradeNest - Virtual Stock Trading Platform
TradeNest is a web-based virtual stock trading platform that allows users to explore stocks, practice buying and selling shares using virtual money, track their investment portfolio, and monitor transaction history — without risking real money.

The platform also includes an administrator dashboard for managing stocks and monitoring registered users.

## Features

### User Features
- User registration and login
- Secure password hashing
- JWT-based authentication
- Browse and search available stocks
- View individual stock details
- Buy and sell stocks using virtual funds
- Track portfolio holdings
- Monitor virtual profit and loss
- Add and remove stocks from a watchlist
- View transaction history

### Admin Features
- Dedicated admin dashboard
- View registered users
- View stock information
- Add new stocks
- Edit stock details and prices
- Activate and deactivate stocks
- Role-based access control

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Bootstrap, Bootstrap Icons |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Token (JWT), bcrypt |
| Testing | Jest, Supertest |
| Development Tools | VS Code, Git, GitHub, npm |

## Project Structure

```text
TradeNest/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   ├── tests/
│   ├── app.js
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB database (local or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Daneshwari-18/TradeNest.git
cd TradeNest
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret
```

Add your own database connection string and a strong secret. Never upload your `.env` file to GitHub.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend development server will display its local URL in the terminal.

## Testing

To run backend tests:

```bash
cd backend
npm test
```

The backend test suite currently contains **57 passing tests across 8 test suites**.

To create a frontend production build:

```bash
cd frontend
npm run build
```

## Application Details

- TradeNest is designed for educational and practice purposes.
- All transactions use virtual funds.
- Stock prices are sample prices stored in the database.
- The platform does not execute real stock market trades.
- Administrative features are protected by role-based authorization.

## Future Enhancements

- Live stock market data integration
- Interactive stock price charts
- Advanced portfolio analytics
- Improved mobile-responsive interface
- Deployment to cloud hosting

## Author

**Daneshwari Sharnagat**

MCA Student | LNCT, Bhopal

## Repository

[GitHub – TradeNest](https://github.com/Daneshwari-18/TradeNest)