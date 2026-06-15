# Stage 1: Build the application
# Use the official Bun image for building
FROM oven/bun:1.0 as builder

# Set the working directory
WORKDIR /app

# Copy package.json and bun.lockb to leverage Docker cache
COPY package.json bun.lockb ./

# Install dependencies
RUN bun install --frozen-lockfile

# Copy the rest of the application source code
COPY . .

# Build the React application for production
RUN bun run build

# Stage 2: Serve the application with Nginx
# Use a lightweight Nginx image
FROM nginx:stable-alpine

# Copy the custom Nginx configuration
COPY nginx/default.conf /etc/nginx/conf.d/default.conf

# Copy the static build output from the builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose port 80
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]