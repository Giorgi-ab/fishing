import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must contain at least 2 characters"),
  email: z.string().trim().email("Valid email is required").transform((value) => value.toLowerCase()),
  password: z.string().min(8, "Password must contain at least 8 characters")
});

const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required").transform((value) => value.toLowerCase()),
  password: z.string().min(1, "Password is required")
});

function signToken(user: { id: string; email: string }) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign({ userId: user.id, email: user.email }, secret, { expiresIn: "30d" });
}

function toAuthResponse(user: { id: string; name: string; email: string }) {
  return {
    token: signToken(user),
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  };
}

export async function register(req: Request, res: Response) {
  const parsed = registerSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Invalid registration data" });
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: parsed.data.email }
  });

  if (existingUser) {
    return res.status(409).json({ message: "A user with this email already exists" });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash
    },
    select: { id: true, name: true, email: true }
  });

  return res.status(201).json(toAuthResponse(user));
}

export async function login(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Invalid login data" });
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email }
  });

  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const passwordMatches = await bcrypt.compare(parsed.data.password, user.passwordHash);

  if (!passwordMatches) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  return res.json(toAuthResponse(user));
}
