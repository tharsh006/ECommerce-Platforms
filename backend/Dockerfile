FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn clean package -DskipTests -B

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "CLEAN_URL=$(echo $SPRING_DATASOURCE_URL | sed -E 's|^postgres(ql)?://[^@]+@|jdbc:postgresql://|'); export SPRING_DATASOURCE_URL=$CLEAN_URL; exec java -Dserver.port=${PORT:-8080} -jar app.jar"]
