const express = require("express");
const app = express();
const cors = require("cors");
const session = require("express-session");
const path = require("path");

const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const AuthRouter = require("./routes/AuthRouter");
const RegisterRouter = require("./routes/RegisterRouter");
const CommentRouter = require("./routes/CommentRouter");
const requireLogin = require("./middleware/requireLogin");

dbConnect();
const isProduction = process.env.NODE_ENV === "production";

// 1) tin proxy (quan trọng trên CodeSandbox / deploy)
app.set("trust proxy", 1);

// 2) CORS: phản chiếu origin + cho phép credentials + xử lý preflight
app.use(
  cors({
    origin: (origin, cb) => {
      const allowed = !origin || ['http://localhost:3000', 'http://127.0.0.1:3000'].includes(origin);
      cb(allowed ? null : new Error('Origin not allowed'), allowed ? origin || true : false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.options("*", cors());

// 3) Local HTTP uses Lax cookies; production cross-site requests require Secure.
app.use(
  session({
    secret: process.env.SESSION_SECRET || "tungdc",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: isProduction ? "none" : "lax",
      secure: isProduction,
    },
  })
);

app.use(express.json());

// 4) Serve ảnh tĩnh
app.use(
  "/images",
  express.static(path.resolve(__dirname, "..", "photo_sharing", "photo-sharing-v1", "public", "images"))
);

app.use("/admin", AuthRouter);
app.use("/api", RegisterRouter);
app.use("/user", RegisterRouter);
app.use("/api/commentsOfPhoto", requireLogin, CommentRouter);
app.use("/commentsOfPhoto", requireLogin, CommentRouter);
app.use("/api/user", requireLogin, UserRouter);
app.use("/api/photo", requireLogin, PhotoRouter);
app.use("/photos", requireLogin, PhotoRouter);

app.get("/", (req, res) => {
  res.send({ message: "Hello from photo-sharing app API!" });
});

app.listen(8081, () => {
  console.log("server listening on port 8081");
});
