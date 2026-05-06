import type{Request, Response} from "express";
import * as queries from "./../db/queries";

import {getAuth} from "@clerk/express";
export async function syncUser(req:Request,res:Response)
{

    try {
        const {userId} = getAuth(req);
        if(!userId) return res.status(401).json({message:"Unauthorized"});

        const {email, ime,prezime, imageUrl} = req.body; 
        if(!email || !ime || !prezime || !imageUrl){
            return res.status(400).json({error:"All fields are required"});   
        }     
        await queries.upsertUser({id:userId,email, ime,prezime, imageUrl});
    }catch(err)
    {
        console.error("Error syncing user:", err);
        return res.status(500).json({message:"Internal server error"});
    }
}