import express from "express";
import {ENV} from "./config/env";
import { clerkMiddleware, User } from '@clerk/express'
import cors from "cors";

import userRoutes from "./routes/userRoutes";
import taskRoutes from "./routes/taskRoutes";
import recenzijaRoutes from "./routes/recenzijaRoutes";
import ponudaRoutes from "./routes/ponudaRoutes";
import paymentRoutes from "./routes/paymentRoutes";
import userbadgesRoutes from "./routes/userbadgesRoutes";

const app = express();

app.use(cors({origin: ENV.FRONTEND_URL, credentials: true}));
app.use(clerkMiddleware());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// LOG MIDDLEWARE
app.use((req, res, next) => {
  console.log(`>>> ${req.method} ${req.url}`);
  next();
});

app.get("/", (req, res) => {
    res.json({ message: "Dobrodosao na backend aplikacije ZavrsiMi",
       endpoints: {
           users: "/api/users",
           tasks: "/api/tasks",
           recenzije: "/api/recenzije",
           ponude: "/api/ponude",
           payments: "/api/payments",
           userbadges: "/api/userbadges",
       }
   });
});

app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/recenzije", recenzijaRoutes);
app.use("/api/ponude", ponudaRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/userbadges", userbadgesRoutes);

app.listen(ENV.PORT, () => {
  console.log(`Server is running on port ${ENV.PORT}`);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});

process.stdin.resume();