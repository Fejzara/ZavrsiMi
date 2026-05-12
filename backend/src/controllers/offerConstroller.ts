import type{Request, Response} from "express";
import * as queries from "./../db/queries";

import {getAuth} from "@clerk/express";
import { getTaskById } from "./taskController";



export const createOffer = async (req: Request, res: Response) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { taskId } = req.params as { taskId: string }; // uzmi taskId iz URL-a
    const { price, message } = req.body; // samo ovo treba iz body-a

    if (!price || !message) {
      res.status(400).json({ error: "Price and message are required" });
      return;
    }

    const offer = await queries.createOffer({
      taskId,
      workerId: userId,
      price,
      message,
    });

    res.status(201).json(offer);
  } catch (error) {
    console.error("Error creating offer:", error);
    res.status(500).json({ error: "Failed to create offer" });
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
export const acceptOffer = async (req: Request, res: Response) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { id } = req.params as { id: string };
    const offer = await queries.getOfferById(id);
    if (!offer) return res.status(404).json({ error: "Offer not found" });

    const task = await queries.getTaskById(offer.taskId);
    if (task?.posterId !== userId) return res.status(403).json({ error: "Only task owner can accept offers" });
    if (task.status !== "open") {
      return res.status(400).json({ error: "Task is not open for accepting offers" });
    }
    if (offer.status !== "pending") {
      return res.status(400).json({ error: "Offer is not pending" });
    }

    await queries.updateOffer(id, { status: "accepted" });
    await queries.updateTask(offer.taskId, {
      status: "assigned",
      assignedTo: offer.workerId,
    });

    const updated = await queries.getOfferById(id);
    res.status(200).json(updated);
  } catch (error) {
    console.error("Error accepting offer:", error);
    res.status(500).json({ error: "Failed to accept offer" });
  }
};

export const rejectOffer = async (req: Request, res: Response) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { id } = req.params as { id: string };
    const offer = await queries.getOfferById(id);
    if (!offer) return res.status(404).json({ error: "Offer not found" });

    const task = await queries.getTaskById(offer.taskId);
    if (task?.posterId !== userId) return res.status(403).json({ error: "Only task owner can reject offers" });

    const updated = await queries.updateOffer(id, { status: "rejected" });
    res.status(200).json(updated);
  } catch (error) {
    console.error("Error rejecting offer:", error);
    res.status(500).json({ error: "Failed to reject offer" });
  }
};  
