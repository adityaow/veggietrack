import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  scans: defineTable({
    userId: v.id("users"),
    imageId: v.id("_storage"),
    vegetableName: v.string(),
    confidence: v.number(),
    estimatedWeight: v.number(),
    weightUnit: v.string(),
    boundingBox: v.object({
      x: v.number(),
      y: v.number(),
      width: v.number(),
      height: v.number(),
    }),
    analysisData: v.object({
      density: v.number(),
      volume: v.number(),
      dimensions: v.object({
        length: v.number(),
        width: v.number(),
        height: v.number(),
      }),
    }),
    count: v.optional(v.number()),
    individualWeight: v.optional(v.number()),
  }).index("by_user", ["userId"]),
  
  vegetableData: defineTable({
    name: v.string(),
    type: v.optional(v.string()), // "fruit" or "vegetable"
    averageDensity: v.number(), // g/cm³
    shape: v.string(), // sphere, cylinder, irregular
    averageSize: v.object({
      length: v.number(),
      width: v.number(),
      height: v.number(),
    }),
    aliases: v.optional(v.array(v.string())),
  }).index("by_name", ["name"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
