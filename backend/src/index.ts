import express from "express";
import {ENV} from "./config/env";
import { clerkMiddleware, User } from '@clerk/express'
import cors from "cors";

import userRoutes from "./routes/userRoutes";
import taskRoutes from "./routes/taskRoutes";
import recenzijaRoutes from "./routes/recenzijaRoutes";
import ponudaRoutes from "./routes/ponudaRoutes";
import paymentRoutes from "./routes/paymentRoutes";


 const app = express();

 app.use(cors({origin: ENV.FRONTEND_URL,credentials: true})); // Omogucava CORS zahteve sa svih domena,credentials omogucava slanje kolačića sa frontenda na backend kako bi se mogao auth user
 app.use(clerkMiddleware()); // auth objekat ce biti prikacen req objekt
 app.use(express.json()); // parse incoming JSON requests
 app.use(express.urlencoded({ extended: true })); // parse URL-encoded data
 app.get("/", (req, res) => {
     res.json({ message: "Dobrodosao na backend aplikacije ZavrsiMi",
        endpoints: {
            users: "/api/users",
            tasks: "/api/tasks",
            recenzije: "/api/recenzije",
            ponude: "/api/ponude",
            payments: "/api/payments",
            
            
            
        }
    });
});
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/recenzije", recenzijaRoutes);
app.use("/api/ponude", ponudaRoutes);
app.use("/api/payments", paymentRoutes);
 app.listen(ENV.PORT, () => {
   console.log(`Server is running on port ${ENV.PORT}`);
 });

