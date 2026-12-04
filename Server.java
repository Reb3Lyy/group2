import com.sun.net.httpserver.HttpServer;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.sql.*;
import java.util.*;

public class Server {
    static final String DB_PATH = "users.db";

    public static void main(String[] args) throws Exception {
        initDatabase();
        HttpServer server = HttpServer.create(new InetSocketAddress(8081), 0);

        server.createContext("/", ex -> {
            try {
                String path = ex.getRequestURI().getPath();
                if (path.equals("/")) path = "/index.html";
                String fileName = path.substring(1);
                Path filePath = Paths.get(fileName);
                if (!Files.exists(filePath)) {
                    ex.sendResponseHeaders(404, -1);
                    return;
                }
                byte[] bytes = Files.readAllBytes(filePath);
                String type = "text/html; charset=utf-8";
                if (fileName.endsWith(".css")) type = "text/css; charset=utf-8";
                if (fileName.endsWith(".js")) type = "application/javascript; charset=utf-8";
                ex.getResponseHeaders().set("Content-Type", type);
                ex.sendResponseHeaders(200, bytes.length);
                ex.getResponseBody().write(bytes);
                ex.getResponseBody().close();
            } catch (Exception e) {
                e.printStackTrace();
            }
        });

        server.createContext("/api/register", ex -> {
            try {
                String body = new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                String lastName = getValue(body, "lastName");
                String firstName = getValue(body, "firstName");
                String middleName = getValue(body, "middleName");
                String password = getValue(body, "password");

                if (lastName.isEmpty() || firstName.isEmpty()) {
                    String resp = "{\"error\":\"Фамилия и имя обязательны\"}";
                    byte[] respBytes = resp.getBytes(StandardCharsets.UTF_8);
                    ex.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
                    ex.sendResponseHeaders(400, respBytes.length);
                    ex.getResponseBody().write(respBytes);
                    ex.getResponseBody().close();
                    return;
                }

                String sql = "INSERT INTO users (last_name, first_name, middle_name, password) VALUES (?, ?, ?, ?)";
                try (Connection conn = getConnection();
                     PreparedStatement pstmt = conn.prepareStatement(sql)) {
                    pstmt.setString(1, lastName);
                    pstmt.setString(2, firstName);
                    pstmt.setString(3, middleName);
                    pstmt.setString(4, password);
                    pstmt.executeUpdate();
                }
                System.out.println("Записано в БД: " + lastName + " " + firstName);

                String resp = "{\"status\":\"ok\"}";
                byte[] respBytes = resp.getBytes(StandardCharsets.UTF_8);
                ex.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
                ex.sendResponseHeaders(200, respBytes.length);
                ex.getResponseBody().write(respBytes);
                ex.getResponseBody().close();

            } catch (Exception e) {
                e.printStackTrace();
                try {
                    String resp = "{\"error\":\"ошибка сервера\"}";
                    byte[] respBytes = resp.getBytes(StandardCharsets.UTF_8);
                    ex.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
                    ex.sendResponseHeaders(500, respBytes.length);
                    ex.getResponseBody().write(respBytes);
                    ex.getResponseBody().close();
                } catch (IOException ignored) {}
            }
        });

        server.start();
        System.out.println("Сервер запущен! http://localhost:8081");
    }

    static Connection getConnection() throws SQLException {
        return DriverManager.getConnection("jdbc:sqlite:" + DB_PATH);
    }

    static void initDatabase() {
        String sql = """
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    last_name TEXT NOT NULL,
                    first_name TEXT NOT NULL,
                    middle_name TEXT,
                    password TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """;
        try (Connection conn = getConnection();
             Statement stmt = conn.createStatement()) {
            stmt.execute(sql);
            System.out.println("База данных инициализирована: " + DB_PATH);
        } catch (SQLException e) {
            throw new RuntimeException("Ошибка инициализации БД", e);
        }
    }

    static String getValue(String body, String key) {
        String marker = key + "=";
        int start = body.indexOf(marker);
        if (start == -1) return "";
        start += marker.length();
        int end = body.indexOf("&", start);
        if (end == -1) end = body.length();
        return URLDecoder.decode(body.substring(start, end), StandardCharsets.UTF_8);
    }
}
