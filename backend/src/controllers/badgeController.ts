import type { Request,Response } from "express";
import { getAuth } from "@clerk/express";
import * as queries from "../db/queries";

export const dodjeliBadgeUseru = async (req:Request,res:Response) => {
    try {
        const { userId:admin } = getAuth(req);
        if (!admin) return res.status(401).json({ error: "Admin nije prijavljen na sistem" });
        const { userId, badgeId } = req.body;
        if (!userId || !badgeId) return res.status(400).json({ error: "userId i badgeId su obavezni" });

        const adminUser = await queries.getUserById(admin);
        if (!adminUser?.admin) return res.status(403).json({ error: "Samo admin može dodjeljivati badge" });

        const userbadges = await queries.createUserBadge({ userId, badgeId });
        res.status(201).json(userbadges);
    } catch (error) {
        console.error("Greska u dodjeljivanju badge-a useru:", error);
        res.status(500).json({ error: "Greska u dodjeljivanju"});
    }
};

export const obrisiUserBadge = async (req: Request, res: Response) => {
    try {
        const { userId: admin } = getAuth(req);
        if (!admin) return res.status(401).json({ error: "Admin nije prijavljen" });

        const adminUser = await queries.getUserById(admin);
        if (!adminUser?.admin) return res.status(403).json({ error: "Samo admin može obrisati badge" });

        const id = String(req.params.id);
        if (!id) return res.status(400).json({ error: "ID je obavezan" });

        const deletedBadge = await queries.deleteUserBadge(id);
        res.status(200).json({ message: "Badge obrisan", data: deletedBadge });
    } catch (error) {
        console.error("Greska u brisanju badge-a:", error);
        res.status(500).json({ error: "Greska u brisanju" });
    }
};

export const getUserBadges = async (req: Request, res: Response) => {
    try {
        const userId = String(req.params.userId);
        if (!userId) return res.status(400).json({ error: "userId je obavezan" });

        const userBadges = await queries.getUserBadgesByUserId(userId);
        res.status(200).json(userBadges);
    } catch (error) {
        console.error("Greska u dohvacanju badge-a korisnika:", error);
        res.status(500).json({ error: "Greska u dohvacanju" });
    }
};

export const getAllBadges = async (req: Request, res: Response) => {
    try {
        const badges = await queries.getAllBadges();
        res.status(200).json(badges);
    } catch (error) {
        console.error("Greska u dohvacanju svih badge-a:", error);
        res.status(500).json({ error: "Greska u dohvacanju" });
    }
};
