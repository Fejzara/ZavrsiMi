import type{Request, Response} from "express";
import * as queries from "./../db/queries";
import {getAuth} from "@clerk/express";

export async function syncUser(req:Request,res:Response)
{
    try {
        const {userId} = getAuth(req);
        if(!userId) return res.status(401).json({message:"Unauthorized"});

        console.log("BODY:", req.body);
        console.log("USER ID:", userId);

        const {email, ime, prezime, imageUrl} = req.body;
        if(!email){ //|| !imageUrl){
            return res.status(400).json({error:"All fields are required"});
        }
await queries.upsertUser({
    id: userId,
    email,
    ime: ime || null,
    prezime: prezime || null,
    imageUrl: imageUrl || null  // dodaj null fallback
});        return res.status(200).json({message:"User synced successfully"});

    }catch(err){
        console.error("Error syncing user:", err);
        return res.status(500).json({message:"Internal server error"});
    }
}

export async function getCurrentUser(req: Request, res: Response) {
    try {
        const { userId } = getAuth(req);
        if (!userId) return res.status(401).json({ error: "Unauthorized" });

        const user = await queries.getUserById(userId);
        if (!user) return res.status(404).json({ error: "User not found" });

        res.status(200).json(user);
    } catch (err) {
        console.error("Error getting current user:", err);
        res.status(500).json({ error: "Internal server error" });
    }
}