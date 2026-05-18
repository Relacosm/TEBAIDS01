/**
 * auth.js — Handles token acquisition and caching.
 * Fetches a new Bearer token from the evaluation service and
 * caches it in memory until it expires.
 */

require("dotenv").config();
const axios = require("axios");

let cachedToken = null;
let tokenExpiry = 0;

const BASE_URL = process.env.EVAL_BASE_URL;

async function getAuthToken() {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && now < tokenExpiry - 60) {
    return cachedToken;
  }

  const payload = {
    email: process.env.EMAIL,
    name: process.env.NAME,
    rollNo: process.env.ROLL_NO,
    accessCode: process.env.ACCESS_CODE,
    clientID: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
  };

  try {
    const response = await axios.post(`${BASE_URL}/auth`, payload);
    cachedToken = response.data.access_token;
    tokenExpiry = response.data.expires_in;
    return cachedToken;
  } catch (error) {
    console.error("[Auth] Failed to get token:", error.response?.data || error.message);
    throw error;
  }
}

module.exports = { getAuthToken };
