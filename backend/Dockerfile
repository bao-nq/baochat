# ==============================================================================
# Multi-stage Dockerfile cho Backend: Tối ưu dung lượng và bộ nhớ JVM
# ==============================================================================

# Stage 1: Build JAR bằng Maven
FROM maven:3.9.6-eclipse-temurin-21-alpine AS builder
WORKDIR /build

# Cache dependencies
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copy source code và đóng gói
COPY src ./src
RUN mvn clean package -DskipTests -B

# Stage 2: Runtime JRE Alpine siêu nhẹ
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Tạo user không có quyền root để bảo mật
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

# Copy file jar từ builder
COPY --from=builder /build/target/*.jar app.jar

# Biến môi trường JVM tiết kiệm tài nguyên RAM (giới hạn heap 256MB)
ENV JAVA_OPTS="-XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0 -XX:+UseSerialGC -Xss256k"

EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
