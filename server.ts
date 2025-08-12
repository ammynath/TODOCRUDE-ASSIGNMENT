import express, { Express, Request, Response } from "express";
import mongoose, { model, Schema } from "mongoose";


const app: Express = express();
const port = 4003;

app.use(express.json())

mongoose
  .connect("mongodb://localhost:27017/TodoDB")
  .then(() => {
    console.log("Working DB");
  })
  .catch((err: any) => {
    console.log("An error occured", err.message);
  });


interface Todo{
  id: number,
  title: string,
  data: string,
  startDate: string,
  endDate: string,
}

const todoSchema = new mongoose.Schema<Todo>({
  title: { type: String, required: true },
  data: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true }
});


const todos = model<Todo>("todoList", todoSchema);

app.get("/", (req:Request, res: Response) => {
  res.status(200).json({message: "API is working successfully", todos})
})


app.get("/todo", async (req: Request, res: Response) => {
  try {
    const getAllTodo = await todos.find();
    res
      .status(200)
      .json({ message: "All todoss gotten successfully", data: getAllTodo });
  } catch (err: any) {
    res.status(500).json({ message: "An error occured", err: err.message });
  }
});

app.get("/get-one/:id", async (req: Request, res: Response) => {
  try {
    const getATodo = await todos.findById(req.params.id);
    if (!getATodo) {
      return res.status(404).json({ message: "todos not found" });
    }
    res.status(200).json({ message: "todos gotten", data: getATodo });
  } catch (err: any) {
    res.status(500).json({ message: "An error occured", err: err.message });
  }
});


app.post("/create-todo", async (req: Request, res: Response) => {
    try {
        const {title, data, startDate, endDate} = req.body
        
        const checkIfTodoExist = await todos.find({
          title,
          data,
          startDate,
          endDate,
        });

        if(checkIfTodoExist) {
          return res.status(400).json({ message: "Todo already exists" });
        }

        

    const createTodo = await todos.create({ title, data, startDate, endDate });
    res
      .status(201)
      .json({ message: "User created successfully", data: createTodo });

  } catch(err: any) {
    res.status(500).json({message: "Fill in all inputs", err: err.message})
  }
})


app.patch("/update-todo/:id", async (req: Request, res: Response) => {
try {
    const { title, data, startDate, endDate} = req.body as Partial<Todo> 
    const updateTodo = await todos.findByIdAndUpdate(req.params.id, { title, data, startDate, endDate}, {new: true})

    if (!updateTodo) {
      return res.status(404).json({message: "Todo Not Found"})
    }
    res.status(200).json({message: "Todo Updated Successfully", updateTodo})
}  catch(err: any) {
    res.status(500).json({message: "Fill in all inputs", err: err.message})
}
})


app.delete("/:id", async (req: Request, res: Response) => {
  try {
    const deleteTodo = await todos.findByIdAndDelete(req.params.id);

    if (!deleteTodo) {
      return res.status(404).json({ message: "Todo Not Found" });
    }
    res.status(200).json({ message: "Todo Deleted Successfully", deleteTodo });
  } catch (err: any) {
    res.status(500).json({ message: "Fill in all inputs", err: err.message });
  }
})

app.delete("/delete-every", async (req: Request, res: Response) => {
  try {
    await todos.deleteMany()
    res.status(200).json({ message: "All Todos Deleted Successfully" });
  } catch (err: any) {
    res.status(500).json({ message: "Fill in all inputs", err: err.message });
  }
});


app.listen(port, () => {
  console.log(`Server is listening to http://localhost:${port}`);
});