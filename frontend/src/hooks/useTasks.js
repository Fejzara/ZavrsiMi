import {useQuery} from "@tanstack/react-query";
import { getAllTasks } from "../lib/api";
import { useMutation } from "@tanstack/react-query";
import { createTask } from "../lib/api";

export const useTasks = () => {
    const result = useQuery({ queryKey: ["tasks"], queryFn: getAllTasks });
    return result;
};

export const useCreateTask = () => {
const result = useMutation({mutationFn:createTask})
return result;
}