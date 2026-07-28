/**
 * MySQL connection for the CRM/ERP application.
 *
 * Keep credentials in Apps Script Settings > Script properties:
 *   MYSQL_HOST     kuga.cityhost.com.ua
 *   MYSQL_PORT     3306
 *   MYSQL_DATABASE ch5e4ff3dd_KAPELOU_TEST
 *   MYSQL_USER     database user created in the hosting panel
 *   MYSQL_PASSWORD database user's password
 *
 * Do not put the password in this source file.
 */
const MYSQL_PROPERTY_NAMES = Object.freeze({
  host: "MYSQL_HOST",
  port: "MYSQL_PORT",
  database: "MYSQL_DATABASE",
  user: "MYSQL_USER",
  password: "MYSQL_PASSWORD",
});

/**
 * Runs a read-only connection check.
 *
 * Run this function manually from the Apps Script editor after adding all five
 * Script properties. The returned object is also written to the execution log.
 */
function checkMySqlConnection() {
  const connection = openMySqlConnection_();
  try {
    const statement = connection.createStatement();
    try {
      statement.setMaxRows(1);
      const result = statement.executeQuery(
        "SELECT VERSION() AS server_version, DATABASE() AS database_name",
      );
      try {
        if (!result.next()) {
          throw new Error("MySQL returned no data during the connection check.");
        }

        const details = {
          ok: true,
          serverVersion: result.getString("server_version"),
          database: result.getString("database_name"),
        };
        console.log(JSON.stringify(details));
        return details;
      } finally {
        result.close();
      }
    } finally {
      statement.close();
    }
  } finally {
    connection.close();
  }
}

function openMySqlConnection_() {
  const config = getMySqlConfig_();
  const url =
    "jdbc:mysql://" +
    config.host +
    ":" +
    config.port +
    "/" +
    encodeURIComponent(config.database) +
    "?useUnicode=true&characterEncoding=UTF-8";

  return Jdbc.getConnection(url, config.user, config.password);
}

function getMySqlConfig_() {
  const properties = PropertiesService.getScriptProperties();
  const config = {};
  const missing = [];

  Object.keys(MYSQL_PROPERTY_NAMES).forEach((key) => {
    const propertyName = MYSQL_PROPERTY_NAMES[key];
    const value = String(properties.getProperty(propertyName) || "").trim();
    if (!value) {
      missing.push(propertyName);
    }
    config[key] = value;
  });

  if (missing.length) {
    throw new Error(
      "Missing MySQL Script Properties: " +
        missing.join(", ") +
        ". Add them in Project Settings > Script properties.",
    );
  }

  if (!/^\d+$/.test(config.port)) {
    throw new Error("MYSQL_PORT must contain only digits.");
  }

  return config;
}
