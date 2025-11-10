// src/config/env.js
import "dotenv/config";
export const CFG = {
    GCP_PROJECT_ID: process.env.GCP_PROJECT_ID,
    GCS_BUCKET: process.env.GCS_BUCKET,
    GCP_SA_JSON_BASE64: process.env.GCP_SA_JSON_BASE64,
    GOOGLE_APPLICATION_CREDENTIALS: process.env.GOOGLE_APPLICATION_CREDENTIALS
};
