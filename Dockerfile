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

# Build the application for production
# This creates a 'dist' folder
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
