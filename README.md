# SHOP AI — E-Commerce Recommendation System

A smart product recommendation platform powered by SVD-based collaborative filtering with a React frontend and Flask backend.

---

## Project Structure

```
ecommerce-recommendation-system/
├── backend/          # Flask API + ML model
└── frontend/         # React + Vite app
```

---

## Frontend Setup

### 1. Prerequisites
- Node.js ≥ 18
- A [Supabase](https://supabase.com) project (free tier)

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your Supabase project credentials:

```bash
cp .env.example .env
```

Edit `.env`:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key-here
```

> ⚠️ You can find these values in your Supabase Dashboard → **Settings** → **API**.

### 3. Supabase Auth Setup

In your Supabase Dashboard:
1. Go to **Authentication → Providers** → ensure **Email** is enabled.
2. Go to **Authentication → URL Configuration**:
   - Set **Site URL** to `http://localhost:5173` (for development) or your production domain.
   - Add `http://localhost:5173/reset-password` to **Redirect URLs** (required for password reset emails).

### 4. Install Dependencies & Run

```bash
npm install
npm run dev
```

The app will be available at **http://localhost:5173**.

---

## Authentication Features

| Feature              | Route               | Description                              |
|---------------------|---------------------|------------------------------------------|
| Sign Up             | `/signup`           | Create account with name + email + password |
| Login               | `/login`            | Email & password login                   |
| Forgot Password     | `/forgot-password`  | Sends Supabase password reset email      |
| Reset Password      | `/reset-password`   | Handles deep link from email             |
| Profile             | `/profile`          | View account info & change password      |
| Protected Routes    | `/` (home)          | Requires login; redirects if unauthenticated |
| Session Persistence | Automatic           | Supabase persists session in localStorage |

---

## Backend Setup

See the `backend/` folder. The Flask API runs on port **5000**.

### Install Python Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### Run the Flask Server

```bash
python app.py
```

---

## Training the Recommendation Model

The training script is dataset-independent. Place your CSV in `backend/datasets/`.

```bash
cd backend

# Use a specific dataset:
python train_model.py datasets/amazon.csv
python train_model.py datasets/products.csv

# Auto-detect first CSV in datasets/:
python train_model.py
```

### Required CSV Columns
| Column | Description |
|---|---|
| `product_id` | Unique product identifier |
| `product_name` | Product display name |
| `category` | Product category |
| `discounted_price` | Sale price (₹) |
| `actual_price` | Original price (₹) |
| `rating` | Numeric rating (0–5) |
| `rating_count` | Number of ratings |
| `img_link` | Product image URL |
| `product_link` | Amazon product URL |
| `user_id` | User identifier (for collaborative filtering) |

### Output Files
After training, the following files are generated in `backend/`:
- `svd_model.pkl` — Correlation matrix
- `product_data.pkl` — Cleaned product metadata
- `product_ids.pkl` — Ordered product ID list

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite |
| Routing | React Router DOM |
| Auth | Supabase Auth (JWT) |
| Backend | Flask + Flask-CORS |
| ML Model | Scikit-learn TruncatedSVD |
| Styling | Vanilla CSS (dark/light theme) |
