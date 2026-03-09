import { Shape } from "@loro-extended/react";

export const TodoSchema = Shape.doc({
  todos: Shape.list(
    Shape.plain.struct({
      id: Shape.plain.string(),
      text: Shape.plain.string(),
      done: Shape.plain.boolean(),
      createdAt: Shape.plain.number(),
    }),
  ),
});
