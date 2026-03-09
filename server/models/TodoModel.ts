import mongoose from "mongoose";

const TodoSchemaMongo =
  new mongoose.Schema({
    docId: String,
    data: Object,
    updatedAt: Date,
  });

export const TodoModel =
  mongoose.model(
    "Todo",
    TodoSchemaMongo,
  );
