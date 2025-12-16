# Build stage
FROM golang:1.25-alpine AS builder

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN go build -o main .

# Run stage
FROM alpine:latest

RUN apk add --no-cache tzdata
ENV TZ=Asia/Bangkok

WORKDIR /root/

COPY --from=builder /app/main .
COPY --from=builder /app/.env . 

# Expose port
EXPOSE 8080

CMD ["./main"]
