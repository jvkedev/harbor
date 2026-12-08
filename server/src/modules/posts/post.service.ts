import type { Types } from "mongoose";
import { Post } from "./post.model.js";
import type { CreatePostInput } from "./post.schema.js";

// NOTE: Tells TypeScript what author looks like after populate.
type PopulatedAuthor = { _id: Types.ObjectId; username: string };

export async function createPost(authorId: string, input: CreatePostInput) {
  const post = await Post.create({
    title: input.title,
    body: input.body,
    country: input.country,
    author: authorId,
  });

  return {
    id: post.id,
    title: post.title,
    body: post.body,
    country: post.country,
    author: post.author,
    createdAt: post.createdAt,
  };
}

export async function getPost() {
  const posts = await Post.find()
    .limit(20)
    .sort({ createdAt: -1 })
    .populate<{ author: PopulatedAuthor }>("author", "username")
    .exec();

  return posts.map((post) => ({
    id: post.id,
    title: post.title,
    body: post.body,
    country: post.country,
    author: {
      id: post.author._id.toString(),
      username: post.author.username,
    },
    createdAt: post.createdAt,
  }));
}
