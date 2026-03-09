import http from "node:http";
import mongoose from "mongoose";
import { WebSocketServer } from "ws";

import {
  WsServerNetworkAdapter,
  wrapWsSocket,
} from "@loro-extended/adapter-websocket/server";

import { Repo } from "@loro-extended/repo";

import { TodoSchema }
  from "./schema/TodoSchema";

import { TodoModel }
  from "./models/TodoModel";

/* =========================
   MAIN START
========================= */

async function main() {
  console.log("🚀 Todo Backend starting...");

  /* =========================
     MONGO CONNECT
  ========================= */

  try {
    await mongoose.connect(
      "mongodb://127.0.0.1:27017/loro_todo",
    );

    console.log("🟢 Mongo Connected");
  } catch (e) {
    console.error(
      "❌ Mongo Error:",
      e,
    );
    return;
  }

  /* =========================
     REPO SETUP
  ========================= */

  const wsAdapter =
    new WsServerNetworkAdapter();

  const repo = new Repo({
    adapters: [wsAdapter],
    identity: { name: "server" },
  });

  console.log("🟢 Repo initialized");

  /* =========================
     TODO HANDLE
  ========================= */

  const todoHandle =
    repo.get(
      "todoList:global",
      TodoSchema,
    );

  /* =========================
     SUBSCRIBE TO CHANGES
  ========================= */

  todoHandle.subscribe(
    async () => {
      console.log(
        "📝 Todo updated",
      );

      /* Get JSON state */
      const data =
        todoHandle.doc.toJSON();

      /* Save to Mongo */
      await TodoModel.updateOne(
        {
          docId:
            "todoList:global",
        },
        {
          data,
          updatedAt:
            new Date(),
        },
        { upsert: true },
      );

      console.log(
        "💾 JSON saved to Mongo",
      );
    },
  );

  /* =========================
     HTTP SERVER
  ========================= */

  const server =
    http.createServer(
      (_, res) => {
        res.writeHead(200);
        res.end(
          "Todo Repo Server Running",
        );
      },
    );

  /* =========================
     WEBSOCKET SERVER
  ========================= */

  new WebSocketServer({
    server,
    path: "/ws",
  }).on(
    "connection",
    (ws, req) => {
      console.log(
        "🟢 Client Connected",
      );

      const { start } =
        wsAdapter.handleConnection(
          {
            socket:
              wrapWsSocket(
                ws,
              ),
          },
        );

      start();

      ws.on(
        "close",
        () =>
          console.log(
            "🔴 Client Disconnected",
          ),
      );
    },
  );

  /* =========================
     START SERVER
  ========================= */

  server.listen(
    3030,
    "0.0.0.0",
    () => {
      console.log(
        "🚀 WebSocket running at ws://localhost:3030/ws",
      );
    },
  );
}

/* RUN */
main();
