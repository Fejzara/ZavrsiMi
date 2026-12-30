import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createOffer, deleteOffer, acceptOffer, rejectOffer } from "../lib/api";

export const useCreateOffer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createOffer,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["task", variables.taskId] });
    },
  });
};

export const useDeleteOffer = (taskId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteOffer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["task", taskId] });
    },
  });
};

export const useAcceptOffer = (taskId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ offerId }) => {
      return acceptOffer({ offerId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["task", taskId] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["myTasks"] });
    },
  });
};

export const useRejectOffer = (taskId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: rejectOffer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["task", taskId] });
    },
  });
};