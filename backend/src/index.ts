import express from "express";
import {ENV} from "./config/env";
import { clerkMiddleware, User } from '@clerk/express'
import cors from "cors";
 const app = express();

 const user:User = {}

 app.use(cors({origin: ENV.FRONTEND_URL})); // Omogucava CORS zahteve sa svih domena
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

 app.listen(ENV.PORT, () => {
   console.log(`Server is running on port ${ENV.PORT}`);
 });