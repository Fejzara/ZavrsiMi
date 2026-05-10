import {useQuery} from "@tanstack/react-query";
import { getAllTasks } from "../lib/api";

export const useTasks = () => {
    const result = useQuery({ queryKey: ["tasks"], queryFn: getAllTasks });
    return result;
};