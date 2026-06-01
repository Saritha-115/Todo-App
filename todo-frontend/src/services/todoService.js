import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8080/api",
});

export const getTodos = () => API.get("/todos");
export const addTodo = (todo) => API.post("/todos", todo);
export const updateTodo = (id, todo) => API.put(`/todos/${id}`, todo);
export const deleteTodo = (id) => API.delete(`/todos/${id}`);
