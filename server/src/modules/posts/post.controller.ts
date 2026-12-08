import type { RequestHandler } from "express";
import { AppError } from "../../shared/errors/AppError.js";
import type { CreatePostInput } from "./post.schema.js";
import { createPost, getPost } from "./post.service.js";

export const create: RequestHandler = async (req, res) => {
  if (!req.user) {
    throw AppError.unauthorized("Not logged in");
  }

  const post = await createPost(req.user.sub, req.body as CreatePostInput);

  res.status(201).json({
    status: "success",
    data: { post },
  });
};

export const get: RequestHandler = async (_req, res) => {
  const posts = await getPost();

  res.status(200).json({
    status: "success",
    data: { posts },
  });
};
