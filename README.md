# SigPad Admin Dashboard 🛡️

A powerful and modern admin dashboard for the SigPad platform, built to manage blockchain assets and configure dynamic payment strategies. This application leverages the latest web technologies including React 19, Vite, and Thirdweb for a seamless and secure user experience.

## 🚀 Features

### 🔐 Secure Authentication
- **Multi-method Login**: Sign in using Email, Google, Apple, Discord, X (Twitter), GitHub, or Passkeys.
- **Web3 Wallet Support**: Connect with MetaMask, Coinbase Wallet, Rainbow, Rabby, and more.
- **Smart Accounts**: Built-in support for Account Abstraction with gasless transactions via Thirdweb.

### 💰 Asset Management
- **Dashboard**: Real-time overview of your digital assets.
- **Transfer & Withdraw**: Securely transfer ERC20 tokens and ERC721 NFTs.
- **Custom Tokens**: Add and manage custom token contracts directly from the UI.

### 🛠️ Strategy Builder
- **Dynamic Rules Engine**: Create complex payment strategies with custom triggers and conditions.
- **Visual Editor**: Intuitive "Strategy Canvas" for building and visualizing rule flows.
- **Action Management**: Define specific actions like Minting, Transfers, or API calls based on rule outcomes.
- **Strategy Lifecycle**: Create, edit, and manage multiple payment strategies.

## 🛠️ Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Web3 SDK**: [Thirdweb](https://thirdweb.com/) & [Viem](https://viem.sh/)
- **Routing**: [React Router v7](https://reactrouter.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Notifications**: [Sonner](https://sonner.emilkowal.ski/)

## 🏁 Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd sigpad-admin
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory and add your Thirdweb Client ID:
   ```env
   VITE_THIRDWEB_CLIENT_ID=your_client_id_here
   ```
   *Note: You can get a Client ID from the [Thirdweb Dashboard](https://thirdweb.com/dashboard).*

### Running Locally

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

## 📜 Available Scripts

- `npm run dev`: Starts the development server.
- `npm run build`: Type-checks and builds the application for production.
- `npm run lint`: Runs ESLint to check for code quality issues.
- `npm run preview`: Previews the production build locally.

## 📂 Project Structure

```
src/
├── components/      # Reusable UI components
├── pages/           # Application pages (Strategies, Assets, etc.)
├── context/         # React Context providers
├── lib/             # Utility libraries (Thirdweb config)
├── provider/        # Global providers
├── types/           # TypeScript definitions
├── App.tsx          # Main entry route (Login)
└── main.tsx         # Route definitions and app rendering
```

## 🔒 Security

This dashboard is intended for administrative use. Ensure that you have the necessary permissions and that your wallet is whitelisted (if applicable) for performing sensitive operations like asset withdrawals.

## 📄 License

This project is private property of SigPad.
