FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace
COPY backend/ backend/
ARG SERVICE
RUN mvn -B -f backend/pom.xml -pl "$SERVICE" -am install -DskipTests \
    && mvn -B -f "backend/$SERVICE/pom.xml" package spring-boot:repackage -DskipTests \
    && cp "backend/$SERVICE/target/$SERVICE-1.0.0.jar" /app.jar

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app.jar app.jar
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
