## Enhanced Sentiment Analysis App

This repository contains a full‑stack sentiment analysis application built with a Django/DRF backend and a React/Material UI frontend.  The goal of the project is to provide a simple yet powerful tool for analysing the sentiment of news articles and free‑form text.  It includes live Google News fetching through the Serper API (with a BeautifulSoup RSS fallback), a rich dashboard with charts and trending topics, and basic location grouping based on keyword detection.

### 📁 Project structure

```
sentiment_app/
│
├── backend/             # Django project and API implementation
│   ├── manage.py        # Django entry point
│   ├── sentiment_project/
│   │   ├── __init__.py
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── sentimentapp/
│   │   ├── __init__.py
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── tests.py
│   │   ├── views.py
│   │   └── urls.py
│   ├── db.sqlite3        # SQLite database pre‑loaded with dummy news data
│   ├── requirements.txt  # Python dependencies
│   └── .env              # Placeholder for your Serper API key
│
├── frontend/            # React application with Material UI dashboard
│   ├── package.json
│   ├── .env             # Base URL for the backend API
│   └── src/
│       ├── index.js
│       ├── App.js
│       ├── api.js
│       ├── pages/
│       │   ├── HomePage.js
│       │   ├── NewsSentimentPage.js
│       │   └── TextAnalysisPage.js
│       └── components/
│           ├── SentimentChart.js
│           ├── TrendingNews.js
│           └── LocationChart.js
│
├── screenshots/         # Sample screenshots used in this README
│   ├── home_dashboard.png
│   ├── news_sentiment_page.png
│   └── text_analysis_page.png
└── README.md           # This file
```

### 🌍 Features

- **Google News keyword search** – query the `/api/news-sentiment/` endpoint with a search term and receive a list of recent news articles along with their sentiment scores.  Articles are fetched through the Serper API; if the API key is missing or the call fails the code gracefully falls back to parsing Google News RSS feeds via BeautifulSoup.
- **Free‑text sentiment analysis** – the `/api/analyze-text/` endpoint accepts arbitrary text and returns the polarity and subjectivity as calculated by TextBlob.
- **Dashboard summary** – the `/api/dashboard/` endpoint aggregates the preloaded news records to produce a sentiment distribution (positive/neutral/negative), trending keywords, dynamic suggested topics, and a simple grouping by detected location keywords.
- **Material UI Dashboard** – the front‑end uses the AdminLTE 3 design language implemented with Material UI.  A responsive layout with charts, cards and tables makes it easy to explore sentiment data.
- **Dummy data preloaded** – a small set of synthetic news articles covering technology, politics, sports and entertainment is stored in the `db.sqlite3` file.  This means that the dashboard shows meaningful charts immediately after you start the backend.

### ⚙️ Setup and running

#### Backend (Django + DRF + TextBlob)

1. Change into the backend directory and install the Python dependencies:

   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. Copy `.env.example` to `.env` and add your Serper API key:

   ```bash
   cp .env .env.local  # .env file is already provided with a placeholder key
   # Edit .env.local and set SERPER_API_KEY=YOUR_KEY
   ```

3. Start the development server:

   ```bash
   python manage.py migrate  # apply migrations (not required if using the prebuilt db.sqlite3)
   python manage.py runserver
   ```

#### Frontend (React + Material UI)

1. Change into the frontend directory and install the Node dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. Ensure the backend is running at the URL specified in `frontend/.env` (by default `http://localhost:8000`).  If you run the backend on a different port update the `.env` accordingly.

3. Start the development server:

   ```bash
   npm start
   ```

   The React application will open in your default browser at `http://localhost:3000`.

### 🧪 API endpoints

The Django REST Framework API exposes the following endpoints under the `/api/` prefix:

| Endpoint                      | Method | Description |
| ----------------------------- | ------ | ----------- |
| `/api/news-sentiment/?q=<k>`  | GET    | Search Google News for the given keyword `q` and return a list of articles with sentiment scores |
| `/api/analyze-text/`          | POST   | Analyse the sentiment of arbitrary text.  Accepts JSON `{ "text": "..." }` |
| `/api/dashboard/`             | GET    | Return sentiment distribution, trending keywords, dynamic suggestions and location group counts |


### 🖼️ Sample screenshots

Below are conceptual mock‑ups of what the UI looks like.  These images illustrate how the pages are laid out with charts, tables and cards.  They are provided as a visual aid and are generated programmatically for demonstration purposes.

#### Home dashboard

![Home dashboard](screenshots/home_dashboard.png)

#### News sentiment search

![News sentiment page](screenshots/news_sentiment_page.png)

#### Text analysis

![Text analysis page](screenshots/text_analysis_page.png)

### 📌 Notes

- The preloaded SQLite database already contains the `sentimentapp_newsitem` table with dummy news items.  If you choose to reset the database, simply run `python manage.py migrate` and optionally write a fixture loader to repopulate it.
- To use the Serper API, sign up at [serper.dev](https://serper.dev) and obtain an API key.  Paste it into the `.env` file in the backend directory.
- This project uses CORS middleware so that the React application can call the Django API from another port during development.
