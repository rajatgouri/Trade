require("dotenv").config();

const path = require("path");
const express = require("express");
const session = require("express-session");
const storeRoutes = require("./routes/storeRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "change-this-session-secret",
    resave: false,
    saveUninitialized: false,
  })
);

app.use((req, res, next) => {
  res.locals.siteName = process.env.SITE_NAME || "My Shopify Store";
  res.locals.currentUser = req.session.username || "";
  next();
});

app.use("/", storeRoutes);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
