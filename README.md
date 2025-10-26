# 🌎 Country & Currency Data API

A robust and dynamic backend API for fetching, processing, and serving comprehensive country and currency exchange rate information. This project leverages Node.js with Express.js to provide a clean RESTful interface, enrich data from external sources, and store it efficiently in a MySQL database. It even generates insightful summary images! 🚀

## Core Principle
This project provides a backend service designed for efficient data management and retrieval, integrating external APIs for comprehensive country and currency information.

## Overview
This Node.js backend API, built with Express.js, focuses on aggregating and serving geographical and economic data. It connects to a MySQL database for persistent storage, uses Axios for fetching data from external REST APIs (restcountries.com, open.er-api.com), and generates visual summaries with the Canvas library.

## Features
-   **Data Aggregation**: Fetches and combines country details from `restcountries.com` and currency exchange rates from `open.er-api.com`.
-   **Estimated GDP Calculation**: Dynamically computes estimated Gross Domestic Product (GDP) based on population and real-time exchange rates.
-   **Persistent Storage**: Utilizes MySQL for reliable storage and efficient retrieval of country and metadata.
-   **Scheduled Data Refresh**: Provides an endpoint to trigger a full refresh of all country and currency data, ensuring up-to-date information.
-   **Filtering & Sorting**: Supports querying countries by region, currency, and offers sorting capabilities by estimated GDP or population.
-   **Dynamic Image Generation**: Generates a real-time PNG image summarizing key statistics, such as total countries and top GDP performers.
-   **RESTful Interface**: Exposes a clear and intuitive RESTful API for seamless integration with frontend applications or other services.

## Getting Started

To get this API up and running on your local machine, follow these steps.

### Installation

1.  ### 👯 Clone the Repository
    ```bash
    git clone https://github.com/your-username/country-currency-api.git
    cd country-currency-api
    ```

2.  ### 📦 Install Dependencies
    ```bash
    npm install
    ```

3.  ### ⚙️ Database Setup
    Ensure you have a MySQL server running.
    Create a new database for this project (e.g., `country_data`).
    The application will automatically create the necessary `countries` and `meta` tables when it starts.

### Environment Variables

Create a `.env` file in the root directory of the project and populate it with the following required variables:

-   `DB_HOST`: `localhost` (e.g., your MySQL host)
-   `DB_PORT`: `3306` (e.g., your MySQL port)
-   `DB_USER`: `root` (e.g., your MySQL username)
-   `DB_PASSWORD`: `your_mysql_password` (e.g., your MySQL password)
-   `DB_NAME`: `country_data` (e.g., the name of the database you created)
-   `PORT`: `3000` (Optional, default is `3000` if not specified)

## Usage

Once installed and configured, you can run the API locally.

1.  ### ▶️ Start the Server
    To start the API in production mode:
    ```bash
    npm start
    ```
    To start the API in development mode with `nodemon` for automatic restarts:
    ```bash
    npm run dev
    ```
    The server will typically run on `http://localhost:3000` (or the `PORT` you specified).

2.  ### 🔄 Refresh Initial Data
    After starting the server for the first time, the database will be empty. You need to populate it by hitting the refresh endpoint:
    ```bash
    POST http://localhost:3000/countries/refresh
    ```
    This will fetch data from external APIs and save it to your MySQL database. This operation may take a moment.

3.  ### 🔎 Explore Countries
    You can now retrieve the stored country data:
    ```bash
    GET http://localhost:3000/countries
    ```
    To filter by region and sort by population descending:
    ```bash
    GET http://localhost:3000/countries?region=Europe&sort=population_desc
    ```
    To get a specific country by name:
    ```bash
    GET http://localhost:3000/countries/France
    ```

4.  ### 📊 Get Summary Image
    View a dynamically generated image summarizing the data:
    ```bash
    GET http://localhost:3000/countries/image
    ```
    This endpoint will return a PNG image directly.

## API Documentation

### Base URL
`http://localhost:3000`

### Endpoints

#### GET /status
**Overview**: Retrieves the current status of the API, including the total number of countries stored in the database and the timestamp of the last successful data refresh. This provides a quick health check and data currency indicator.

**Request**: No payload.

**Response**:
```json
{
  "total_countries": 250,
  "last_refreshed_at": "2023-10-27T10:30:00.000Z"
}
```

**Errors**:
- `500 Internal Server Error`: An unexpected error occurred on the server while querying the database for status information.

#### GET /
**Overview**: A basic health check endpoint that indicates if the API server is running and responsive. It returns a simple confirmation message.

**Request**: No payload.

**Response**:
```json
{
  "message": "API is running 🚀"
}
```

**Errors**:
- No specific errors expected under normal operation, as this is a basic endpoint.

#### POST /countries/refresh
**Overview**: Initiates a comprehensive data refresh process. This endpoint fetches up-to-date country information from `restcountries.com` and current exchange rates from `open.er-api.com`. It then processes this data, calculates estimated GDPs, updates or inserts records into the MySQL database, and regenerates the summary image cache. This can be an intensive operation depending on the volume of data.

**Request**: No payload.

**Response**:
```json
{
  "message": "Countries refreshed successfully",
  "total_processed": 250
}
```

**Errors**:
- `503 Service Unavailable`: An external data source (either `restcountries.com` or `open.er-api.com`) could not be reached or returned an error, preventing the data refresh.
```json
{
  "error": "External data source unavailable",
  "details": "Could not fetch data from restcountries API"
}
```

#### GET /countries/image
**Overview**: Serves a dynamically generated PNG image that provides a visual summary of the country data. This image typically includes statistics such as the total number of countries and the top 5 countries by estimated GDP, along with the timestamp of the last data refresh. The image is generated and cached, then served directly.

**Request**: No payload.

**Response**: Returns an `image/png` content (binary image data).

**Errors**:
- `404 Not Found`: The summary image file has not been generated yet, or the cached image could not be found on the server.
```json
{
  "error": "Summary image not found"
}
```

#### GET /countries
**Overview**: Retrieves a list of countries from the database. This endpoint supports powerful filtering and sorting capabilities to customize the results based on specific criteria.

**Query Parameters**:
- `region` (Optional): Filters the returned countries to only those belonging to a specified geographical region (e.g., `Europe`, `Africa`, `Americas`).
- `currency` (Optional): Filters countries by their primary currency code (e.g., `USD`, `EUR`, `JPY`).
- `sort` (Optional): Specifies the order in which the results should be returned.
    - `gdp_desc`: Sorts by `estimated_gdp` in descending order.
    - `gdp_asc`: Sorts by `estimated_gdp` in ascending order.
    - `population_desc`: Sorts by `population` in descending order.
    - `population_asc`: Sorts by `population` in ascending order.
    - Default sorting is by `name` in ascending order (`name ASC`) if `sort` is not provided or is invalid.

**Request**: No payload.

**Response**:
```json
[
  {
    "id": 1,
    "name": "United States",
    "capital": "Washington D.C.",
    "region": "Americas",
    "population": 331002651,
    "currency_code": "USD",
    "exchange_rate": 1.0000,
    "estimated_gdp": 23315000000000.00,
    "flag_url": "https://restcountries.com/data/usa.svg",
    "last_refreshed_at": "2023-10-27T10:30:00.000Z"
  },
  {
    "id": 2,
    "name": "Canada",
    "capital": "Ottawa",
    "region": "Americas",
    "population": 38005238,
    "currency_code": "CAD",
    "exchange_rate": 1.3700,
    "estimated_gdp": 2000000000000.00,
    "flag_url": "https://restcountries.com/data/can.svg",
    "last_refreshed_at": "2023-10-27T10:30:00.000Z"
  }
]
```

**Errors**:
- `404 Not Found`: No countries were found that match the specified query parameters (e.g., a region or currency with no associated countries).
```json
{
  "error": "No countries found"
}
```
- `500 Internal Server Error`: An unexpected error occurred on the server during the database query or data processing.

#### GET /countries/:name
**Overview**: Retrieves the detailed information for a single country by its exact name. The search is case-insensitive, allowing for flexible querying.

**Path Parameters**:
- `name` (Required): The full name of the country to retrieve (e.g., `France`, `United States`).

**Request**: No payload.

**Response**:
```json
{
  "id": 1,
  "name": "United States",
  "capital": "Washington D.C.",
  "region": "Americas",
  "population": 331002651,
  "currency_code": "USD",
  "exchange_rate": 1.0000,
  "estimated_gdp": 23315000000000.00,
  "flag_url": "https://restcountries.com/data/usa.svg",
  "last_refreshed_at": "2023-10-27T10:30:00.000Z"
}
```

**Errors**:
- `400 Bad Request`: The `name` path parameter was missing or empty in the request URL.
```json
{
  "error": "Validation failed",
  "details": {
    "name": "is required"
  }
}
```
- `404 Not Found`: A country with the specified `name` could not be found in the database.
```json
{
  "error": "Country not found"
}
```
- `500 Internal Server Error`: An unexpected error occurred on the server while trying to fetch the country data.

#### DELETE /countries/:name
**Overview**: Deletes a specific country record from the database using its name as the identifier. The deletion is performed case-insensitively.

**Path Parameters**:
- `name` (Required): The full name of the country to be deleted (e.g., `Germany`, `Japan`).

**Request**: No payload.

**Response**:
```json
{
  "message": "Country 'United States' deleted successfully"
}
```

**Errors**:
- `400 Bad Request`: The `name` path parameter was missing or empty in the request URL.
```json
{
  "error": "Validation failed",
  "details": {
    "name": "is required"
  }
}
```
- `404 Not Found`: No country with the specified `name` was found in the database to delete.
```json
{
  "error": "Country not found"
}
```
- `500 Internal Server Error`: An unexpected error occurred on the server while attempting to delete the country record.

## Technologies Used

| Technology         | Description                                                               |
| :----------------- | :------------------------------------------------------------------------ |
| **Node.js**        | 🚀 JavaScript runtime built on Chrome's V8 JavaScript engine.             |
| **Express.js**     | ⚡ Fast, unopinionated, minimalist web framework for Node.js.             |
| **MySQL**          | 🗄️ Open-source relational database management system.                     |
| **Axios**          | 📡 Promise-based HTTP client for the browser and node.js.                 |
| **Dotenv**         | 🔐 Loads environment variables from a `.env` file.                        |
| **Canvas**         | 🖼️ Node.js wrapper for Cairo, used for generating graphics.              |
| **Nodemon**        | 🔄 Utility that monitors for changes in your source and automatically restarts your server. |
| **mysql2/promise** | 💾 A fast MySQL client for Node.js with `async/await` support.           |

## Contributing

We welcome contributions to enhance this project! If you're looking to contribute, please follow these guidelines:

-   ### 🍴 Fork the Repository
    Start by forking the repository to your own GitHub account.

-   ### 🌳 Create a New Branch
    Create a new branch for your feature or bug fix:
    ```bash
    git checkout -b feature/your-feature-name
    ```
    or
    ```bash
    git checkout -b bugfix/issue-description
    ```

-   ### 📝 Make Your Changes
    Implement your changes, ensuring code quality and adherence to existing coding styles.

-   ### 🧪 Test Your Changes
    If applicable, add or update tests to cover your modifications. Ensure all existing tests pass.

-   ### ⬆️ Commit and Push
    Commit your changes with a clear and descriptive commit message:
    ```bash
    git commit -m "feat: Add new awesome feature"
    git push origin feature/your-feature-name
    ```

-   ### ✉️ Submit a Pull Request
    Open a pull request to the `main` branch of the original repository. Provide a detailed description of your changes.

Thank you for your contributions!

## License

This project is licensed under the ISC License. See the `package.json` file for more details.

## Author Info

**Chukwu Obed**
A passionate backend developer who enjoys building cool stuff with Node.js and Express.

- **Email**: codingwithsmart@gmail.com
- **LinkedIn**: [Chukwu Obed](https://www.linkedin.com/in/chukwu-obed)
- **X (Twitter)**: [@eberechukwuobed](https://x.com/eberechukwuobed)
---

[![Node.js](https://img.shields.io/badge/Node.js-18.x-green)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-5.x-blue)](https://expressjs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8.x-orange)](https://www.mysql.com/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)
[![Maintenance](https://img.shields.io/badge/Maintained%3F-yes-green.svg)](https://github.com/your/project/graphs/commit-activity)
[![Readme was generated by Dokugen](https://img.shields.io/badge/Readme%20was%20generated%20by-Dokugen-brightgreen)](https://www.npmjs.com/package/dokugen)