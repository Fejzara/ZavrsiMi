import {useQuery} from "@tanstack/react-query";
import { getAllTasks } from "../lib/api";
import { create } from "axios";

export const useTasks = () => {
    const result = useQuery({ queryKey: ["tasks"], queryFn: getAllTasks });
    return result;
};

export const useCreateTask = () => {
const result = useMutation({mutationFn:createTask})
return result;
}