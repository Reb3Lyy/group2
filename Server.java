import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpExchange;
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
                
                Path filePath = Paths.get(path.substring(1));
                if (!Files.exists(filePath)) {
                    ex.sendResponseHeaders(404, -1);
                    return;
                }

                byte[] bytes = Files.readAllBytes(filePath);
                String type = "text/html; charset=utf-8";
                if (path.endsWith(".css")) type = "text/css; charset=utf-8";
                if (path.endsWith(".js")) type = "application/javascript; charset=utf-8";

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
                handleRegister(ex);
            } catch (IOException e) {
                e.printStackTrace();
            }
        });

        server.createContext("/api/login", ex -> {
            try {
                handleLogin(ex);
            } catch (IOException e) {
                e.printStackTrace();
            }
        });

        server.start();
        System.out.println("=== NEO SERVER STARTED ===");
        System.out.println("http://localhost:8081");
    }

    static void handleRegister(HttpExchange ex) throws IOException {
        try {
            String body = new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
            String ln = getValue(body, "lastName");
            String fn = getValue(body, "firstName");
            String mn = getValue(body, "middleName");
            String pass = getValue(body, "password");

            if (ln.isEmpty() || fn.isEmpty() || pass.isEmpty()) {
                sendJson(ex, 400, "{\"error\":\"Заполните все обязательные поля\"}");
                return;
            }

            String sql = "INSERT INTO users (last_name, first_name, middle_name, password) VALUES (?, ?, ?, ?)";
            try (Connection conn = getConnection(); PreparedStatement ps = conn.prepareStatement(sql)) {
                ps.setString(1, ln); ps.setString(2, fn); ps.setString(3, mn); ps.setString(4, pass);
                ps.executeUpdate();
            }
            sendJson(ex, 200, "{\"status\":\"ok\"}");
        } catch (Exception e) {
            e.printStackTrace();
            sendJson(ex, 500, "{\"error\":\"Ошибка сервера при регистрации\"}");
        }
    }

    static void handleLogin(HttpExchange ex) throws IOException {
        try {
            String body = new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
            String ln = getValue(body, "lastName");
            String fn = getValue(body, "firstName");
            String pass = getValue(body, "password");

            if (ln.isEmpty() || fn.isEmpty() || pass.isEmpty()) {
                sendJson(ex, 400, "{\"error\":\"Заполните все поля\"}");
                return;
            }

            String sql = "SELECT first_name, last_name FROM users WHERE last_name=? AND first_name=? AND password=?";
            try (Connection conn = getConnection(); PreparedStatement ps = conn.prepareStatement(sql)) {
                ps.setString(1, ln);
                ps.setString(2, fn);
                ps.setString(3, pass);
                ResultSet rs = ps.executeQuery();
                
                if (rs.next()) {
                    String name = rs.getString("first_name") + " " + rs.getString("last_name");
                    sendJson(ex, 200, "{\"status\":\"ok\", \"userName\":\"" + name + "\"}");
                } else {
                    sendJson(ex, 401, "{\"error\":\"Неверные данные для входа\"}");
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
            sendJson(ex, 500, "{\"error\":\"Ошибка сервера при входе\"}");
        }
    }

    static void sendJson(HttpExchange ex, int code, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        ex.sendResponseHeaders(code, bytes.length);
        ex.getResponseBody().write(bytes);
        ex.getResponseBody().close();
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
                password TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """;
        try (Connection conn = getConnection(); Statement stmt = conn.createStatement()) {
            stmt.execute(sql);
        } catch (SQLException e) { throw new RuntimeException(e); }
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