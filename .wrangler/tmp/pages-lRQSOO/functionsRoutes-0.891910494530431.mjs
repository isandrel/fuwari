import { onRequest as __posts__middleware_ts_onRequest } from "/home/claude/fuwari/functions/posts/_middleware.ts"

export const routes = [
    {
      routePath: "/posts",
      mountPath: "/posts",
      method: "",
      middlewares: [__posts__middleware_ts_onRequest],
      modules: [],
    },
  ]