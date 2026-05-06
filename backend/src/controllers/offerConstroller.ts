import type{Request, Response} from "express";
import * as queries from "./../db/queries";

import {getAuth} from "@clerk/express";
import { getTaskById } from "./taskController";



export const createOffer = async (req:Request,res:Response) => {
    try {
        const {userId} = getAuth(req); 
        if(!userId) return res.status(401).json({error:"Unauthorized"});

        const {id,taskId,workerId,price,message,status,createdAt} = req.body;

        if(!id || !taskId || !workerId || !price || !message || !status || !createdAt){
             res.status(400).json({error:"All fields are required"});
             return;
        }

        const offer = await queries.createOffer({
            id,
          taskId: id,       // task na koji se applies
            workerId: userId,
            price,
            message,
            status,
            createdAt,
        });
        
        res.status(201).json(offer);
    } catch (error) {
        console.error("Error creating offer:", error);
        res.status(500).json({ error: "Failed to create offer"});
    }
};

export const deleteOffer = async (req:Request,res:Response) => {
    try {
        const {userId} = getAuth(req); 
        if(!userId) return res.status(401).json({error:"Unauthorized"});

        const { id } = req.params;

        const existingOffer = await queries.getOfferById(id as string);
        if(!existingOffer) { res.status(404).json({error:"Offer not found"});return;}
        if(existingOffer.workerId !== userId) { res.status(403).json({error:"You can only delete your own offers"});  return;}

        await queries.deleteOffer(id as string);
        res.status(200).json({message:"Offer deleted successfully"});
    } catch (error) {
        console.error("Error deleting offer:", error);
        res.status(500).json({ error: "Failed to delete offer"});
    }
};    
