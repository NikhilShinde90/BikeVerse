# ============================================================
# BUILD STAGE
# ============================================================

FROM maven:3.9.9-eclipse-temurin-17 AS build

WORKDIR /app

# Reduce Maven memory usage for Render
ENV MAVEN_OPTS="-Xmx384m -XX:+UseSerialGC"

# Copy Maven configuration first
COPY pom.xml .

# Download dependencies
RUN mvn dependency:go-offline -B

# Copy source code
COPY src ./src

# Build Spring Boot application
RUN mvn clean package -DskipTests


# ============================================================
# RUNTIME STAGE
# ============================================================

FROM eclipse-temurin:17-jre

WORKDIR /app

# Copy built JAR
COPY --from=build /app/target/*.jar app.jar

# Render normally assigns port 10000
EXPOSE 10000

# Start Spring Boot with memory settings suitable for Render
ENTRYPOINT ["java", "-Xms64m", "-Xmx320m", "-XX:+UseSerialGC", "-jar", "app.jar"]