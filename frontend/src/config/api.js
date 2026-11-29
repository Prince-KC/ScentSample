// Centralized API configuration for ScentSampleNepal
// - In production on Vercel: uses relative "/api" so requests route to the Vercel serverless function
// - In local development: defaults to "http://localhost:8000"
// - Can be overridden anytime via VITE_API_URL environment variable

const envUrl = import.meta.env.VITE_API_URL;
const isProd = import.meta.env.PROD;

export const API = envUrl || (isProd ? "/api" : "http://localhost:8000");

export default API;
