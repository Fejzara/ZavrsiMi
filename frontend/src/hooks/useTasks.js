import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/clerk-react";
import { getAllTasks, getTaskById, createTask, deleteTask, getMyTasks,completeTask } from "../lib/api";

export const useMyTasks = () => {
  const { userId } = useAuth();
  
  return useQuery({
    queryKey: ["myTasks", userId],
    queryFn: () => getMyTasks(userId),
    enabled: !!userId,  // ne poziva se dok userId nije dostupan
  });
};
export const useTasks = () => {
  return useQuery({ queryKey: ["tasks"], queryFn: getAllTasks });
};

export const useTask = (id) => {
  return useQuery({
    queryKey: ["task", id],
    queryFn: () => getTaskById(id),
    enabled: !!id,  // ← dodaj ovo
  });
};

export const useCreateTask = () => {
  return useMutation({ mutationFn: createTask });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
       queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["myTasks"] });
    },
  });
};
// useTasks.js

export const useCompleteTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    // OVDE JE PROMENA: Uzimamo id i token iz objekta i šaljemo ih odvojeno
    mutationFn: ({id}) => completeTask(id), 
    
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["myTasks"] });
      // Opciono: ako imaš otvoren pojedinačni task, osveži i njega
      queryClient.invalidateQueries({ queryKey: ["task"] });
    },
  });
};