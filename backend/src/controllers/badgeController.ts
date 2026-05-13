import type { Request,Response } from "express";
import { getAuth } from "@clerk/express";
import * as queries from "../db/queries";

export const dodjeliBadgeUseru = async (req:Request,res:Response) => {
    try {
        const { userId:admin } = getAuth(req); //401 znaci "Unauthorized" — korisnik nije prijavljen ili token nije validan.
        if (!admin) return res.status(401).json({ error: "Admin nije prijavljen na sistem" });
        const { userId,badgeId} = req.body;//403 znaci "Forbidden" — korisnik nema dozvolu za ovu akciju.
        if (!userId || !badgeId) return res.status(400).json({ error: "userId i badgeId su obavezni" });
        // const{ isAdmin} = req.body;
        // if (!isAdmin) return res.status(403).json({ error: "Samo admin moze dodjeljivati badge" });
        const adminUser = await queries.getUserById(admin);
        if (!adminUser?.admin) return res.status(403).json({ error: "Samo admin može dodjeljivati badge" });
        const userbadges = await queries.createUserBadge({userId, badgeId});
        res.status(201).json(userbadges);
        //200 znači "OK" — zahtjev je uspio.201 znači "Created" — novi resurs je kreiran.
    } catch (error) {
        console.error("Greska u dodjeljivanju badge-a useru:", error);
        res.status(500).json({ error: "Greska u dodjeljivanju"});
        //500 znači "Internal Server Error" — došlo je do greške na serveru.
    }
};
// Frontend klikne "Dodijeli" 
//     → api.post("/badges/assign", { userId, badgeId })
//         → Express prima request
//             → Controller provjeri je li admin prijavljen
//                 → Provjeri jesu li userId i badgeId prisutni
//                     → queries.createUserBadge() ubaci u bazu
//                         → res.status(201).json(userbadge) vrati nazad
//                             → Frontend dobije response