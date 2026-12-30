import type{Request, Response} from "express";
import * as queries from "./../db/queries";

import {getAuth} from "@clerk/express";

export const getAllTasks = async (req:Request,res:Response) => {
    try {
        const tasks = await queries.getAllTasks();
        res.status(200).json(tasks);
    } catch (error) {
        console.error("Error getting tasks:", error);
        res.status(500).json({ error: "Failed to get task"});
    }
};

export const getMyTasks = async (req: Request, res: Response) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const tasks = await queries.getTasksByPosterId(userId); 
    res.status(200).json(tasks);
  } catch (error) {
    console.error("Error getting tasks:", error);
    res.status(500).json({ error: "Failed to get task" });
  }
};
export const getTaskById = async (req:Request,res:Response) => {
    try {
        const { id } = req.params;
        const task = await queries.getTaskById(id as string);
        if(!task) return res.status(404).json({error:"Task not found"});
        res.status(200).json(task);
    } catch (error) {
        console.error("Error getting task:", error);
        res.status(500).json({ error: "Failed to get task"});
    }
};
export const createTask = async (req:Request,res:Response) => {
    try {
        const {userId} = getAuth(req); 
        if(!userId) return res.status(401).json({error:"Unauthorized"});

        const {title, description, category, location, latitude, longitude, budget, status, dueDate, assignedTo} = req.body;
        
        console.log("REQ BODY:", req.body); // dodaj ovo
        console.log("dueDate type:", typeof dueDate, "value:", dueDate); // i ovo
        

        const task = await queries.createTask({
            title,
            description,
            category,
            location,
            latitude,
            longitude,
            budget,
            status,
            dueDate: dueDate ? new Date(dueDate) : null,
            posterId: userId,
            assignedTo,
            });
        res.status(201).json(task);
    } catch (error) {
        console.error("Error creating task:", error);
        res.status(500).json({ error: "Failed to create task"});
    }
};
export const updateTask = async (req:Request,res:Response) => {
    try {
        const {userId} = getAuth(req); 
        if(!userId) return res.status(401).json({error:"Unauthorized"});

        const { id } = req.params;
        const { title, description, category, location, budget, status, dueDate,assignedTo} = req.body ;
        const existingTask = await queries.getTaskById(id as string);
        if(!existingTask) return res.status(404).json({error:"Task not found"});
        if(existingTask.posterId !== userId) { res.status(403).json({error:"You can only update your own tasks"});  return;} 
        const task = await queries.updateTask(id as string, {
            title,
            description,
            category,
            location,
            budget,
            status,
            dueDate,
            assignedTo
        });
        if(!task) return res.status(404).json({error:"Task not found"});
        res.status(200).json(task);
    } catch (error) {
        console.error("Error updating task:", error);
        res.status(500).json({ error: "Failed to update task"});
    }
};
export const deleteTask = async (req:Request,res:Response) => {
    try {
        const {userId} = getAuth(req); 
        if(!userId) return res.status(401).json({error:"Unauthorized"});

        const { id } = req.params;

        const existingTask = await queries.getTaskById(id as string);
        if(!existingTask) { res.status(404).json({error:"Task not found"});return;}
        if(existingTask.posterId !== userId) { res.status(403).json({error:"You can only delete your own tasks"});  return;}

        await queries.deleteTask(id as string);
        res.status(200).json({message:"Task deleted successfully"});
    } catch (error) {
        console.error("Error deleting task:", error);
        res.status(500).json({ error: "Failed to delete task"});
    }
};
export const completeTask = async (req:Request,res:Response) => {
    try {
        const {userId} = getAuth(req); 
        if(!userId) return res.status(401).json({error:"Unauthorized"});

        const { id } = req.params;

        const existingTask = await queries.getTaskById(id as string);
        if(!existingTask) { res.status(404).json({error:"Task nije pronadjen"});return;}
        if(existingTask.posterId !== userId) { res.status(403).json({error:"Mozes samo svoj task zavrsit!"});  return;}

        const task = await queries.updateTask(id as string, {
            status: "completed",
        });
        if(!task) return res.status(404).json({error:"Task nije pronadjen"});
        res.status(200).json(task);
    } catch (error) {
        console.error("Error zavrsavanja taska:", error);
        res.status(500).json({ error: "Greska u zavrsavanju taska"});
    }
};  
