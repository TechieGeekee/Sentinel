# Stage 1: Build the Vite application
FROM node:20-alpine AS builder

# Set the working directory
WORKDIR /app

# Copy dependency definition files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci

# Copy the rest of the application source code
COPY . .

# INJECT ENVIRONMENT VARIABLES DIRECTLY INTO THE CLOUD BUILD
ENV VITE_SUPABASE_PROJECT_ID="psaliavhkjadkgvzycss"
ENV VITE_SUPABASE_PUBLISHABLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBzYWxpYXZoa2phZGtndnp5Y3NzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI5ODY5NTUsImV4cCI6MjA4ODU2Mjk1NX0.gNSaV6orkqRxyhFVMoAQ_1RXCWXDNjeMGFQQzE1fiKU"
ENV VITE_SUPABASE_URL="https://psaliavhkjadkgvzycss.supabase.co"

ENV GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
ENV VITE_GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
ENV SAFE_BROWSING_API_KEY="YOUR_SAFE_BROWSING_API_KEY"

# Build the application for production (Vite will now see the hardcoded ENV keys above!)
RUN npm run build

# Stage 2: Serve the built application
FROM node:20-alpine

# Set the working directory
WORKDIR /app

# Install 'serve', a simple static HTTP server
RUN npm install -g serve

# Copy the built 'dist' folder from the builder stage
COPY --from=builder /app/dist ./dist

# Cloud Run injects the PORT environment variable dynamically (defaults to 8080)
# Command to run the server on that port
CMD serve -s dist -l tcp://0.0.0.0:$PORT
